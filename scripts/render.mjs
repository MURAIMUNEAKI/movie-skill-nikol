// タイミング計算と書き出し: node scripts/render.mjs <案件フォルダ> [--draft]
//  --draft : 半分の解像度で速く書き出す（確認用 out/draft.mp4）
// 出力: timeline.json / out/video.mp4 / out/cover.png
import fs from 'node:fs';
import path from 'node:path';
import {FPS, SKILL_DIR, args, die, jobPaths, readJson, splitCaptions, writeJson} from './lib.mjs';

const AUDIO_OFFSET = 0.2; // カット頭から声が始まるまで（秒）
const TAIL = 0.45; // 声が終わってから次のカットまで（秒）

// 口パク用：ナレーション音声の大きさを1コマごとに測り、口を開ける(1)/閉じる(0)の列にする
// （16bit PCM の WAV を直接読む。声の大きい上位の音量を基準に、35%を超えたら開く。1コマだけのちらつきは消す）
function mouthTrack(wavPath) {
  if (!fs.existsSync(wavPath)) return '';
  const b = fs.readFileSync(wavPath);
  let p = 12, rate = 48000, ch = 1, data = null;
  while (p + 8 <= b.length) {
    const id = b.toString('ascii', p, p + 4);
    const size = b.readUInt32LE(p + 4);
    if (id === 'fmt ') { ch = b.readUInt16LE(p + 10); rate = b.readUInt32LE(p + 12); }
    if (id === 'data') { data = b.subarray(p + 8, Math.min(b.length, p + 8 + size)); break; }
    p += 8 + size + (size % 2);
  }
  if (!data) return '';
  const per = Math.round(rate / FPS) * ch * 2;
  const rms = [];
  for (let o = 0; o + per <= data.length; o += per) {
    let s = 0;
    for (let i = o; i < o + per; i += 2 * ch) { const v = data.readInt16LE(i) / 32768; s += v * v; }
    rms.push(Math.sqrt(s / (per / (2 * ch))));
  }
  const ref = [...rms].sort((x, y) => x - y)[Math.floor(rms.length * 0.9)] || 1;
  // 日本語の音声は途切れが少なく、音量だけで判定すると口が開きっぱなしになる。
  // 前後3コマの平均より大きいコマ（音の山＝ほぼ1拍ずつ）で開き、谷で閉じる。開きっぱなしは最長4コマ
  const avg = rms.map((_, i) => { let s = 0, n = 0; for (let j = i - 3; j <= i + 3; j++) if (rms[j] !== undefined) { s += rms[j]; n++; } return s / n; });
  const on = rms.map((r, i) => (r / ref > 0.3 && r >= avg[i] * 0.97 ? 1 : 0));
  for (let i = 0, run = 0; i < on.length; i++) { run = on[i] ? run + 1 : 0; if (run > 4) { on[i] = 0; run = 0; } }
  for (let i = 1; i < on.length - 1; i++) if (on[i - 1] === on[i + 1] && on[i] !== on[i - 1]) on[i] = on[i - 1];
  return on.join('');
}

// 字幕の塊の境目で強調 [ ] が分かれたとき、塊ごとに閉じ・開き直す
function fixBrackets(chunks) {
  let open = false;
  return chunks.map((c) => {
    let t = (open ? '[' : '') + c;
    const o = (t.match(/\[/g) || []).length;
    const cl = (t.match(/\]/g) || []).length;
    open = o > cl;
    if (open) t += ']';
    return t.replace(/\[\]/g, '');
  });
}

export function buildTimeline(P) {
  const s = readJson(P.script);
  const manPath = path.join(P.audio, 'manifest.json');
  if (!fs.existsSync(manPath)) die('音声がありません。先に voice.mjs を実行してください');
  const man = readJson(manPath);
  // BGM を合成する場合は1拍のコマ数（beatSnap でカットの切れ目を拍にそろえる）
  const gen = s.bgm && s.bgm.generate ? {mood: s.bgm.generate === true ? 'bright' : s.bgm.generate, bpm: s.bgm.bpm || 110} : null;
  const beatF = gen ? (FPS * 60) / gen.bpm : 0;
  const snap = gen && s.beatSnap !== false;
  let from = 0;
  const shots = s.shots.map((sh, idx) => {
    const a = man[sh.id];
    if (!a) die(`${sh.id} の音声がありません。voice.mjs を実行してください`);
    const off = Math.round(AUDIO_OFFSET * FPS);
    const voiceF = Math.ceil(a.duration * FPS);
    let dur = Math.max(Math.ceil((sh.minSec || 0) * FPS), off + voiceF + Math.round(TAIL * FPS));
    if (snap) dur = Math.round(Math.ceil((from + dur) / beatF) * beatF) - from; // 次のカットの頭を拍の位置へ
    const chunks = fixBrackets(sh.captions || splitCaptions(sh.narration));
    const weights = chunks.map((c) => c.length + 1.5);
    const total = weights.reduce((x, y) => x + y, 0);
    let acc = 0;
    const captions = chunks.map((text, i) => {
      const start = off + Math.round((acc / total) * voiceF);
      acc += weights[i];
      const end = i === chunks.length - 1 ? off + voiceF + 4 : off + Math.round((acc / total) * voiceF);
      return {text, start, end};
    });
    const shot = {id: sh.id, type: sh.type, visual: sh.visual || {}, from, durationInFrames: dur, audio: `audio/${sh.id}.wav`, audioOffset: off, voiceFrames: voiceF, captions, narration: sh.narration, idx, pose: sh.pose || null, mouth: s.presenter && s.presenter.closed ? mouthTrack(path.join(P.audio, `${sh.id}.wav`)) : ''};
    from += dur;
    return shot;
  });
  const bgm = gen ? {file: `audio/bgm-${gen.mood}-${gen.bpm}.wav`, volume: s.bgm.volume ?? 0.35, duck: s.bgm.duck ?? 0.5, bpm: gen.bpm} : s.bgm || null;
  const tl = {fps: FPS, format: s.format === 'wide' ? 'wide' : 'vertical', theme: s.theme || 'navy', series: s.series || '', style: s.style || 'normal', presenter: s.presenter || null, bgm, sfx: s.sfx ? sfxCues(shots, s.sfx) : [], shots, totalFrames: from, seconds: +(from / FPS).toFixed(2)};
  writeJson(P.timeline, tl);
  return tl;
}

// 効果音の置き場所（画面の動きと同じ計算式で、項目が出るコマ・数字が止まるコマに合わせる）
// 同じ音を続けて鳴らすと機械的になるので、pop は2種類を交互に使う
const stagger = (i, n, dur) => Math.round(6 + (i * Math.max(dur - 30, 30)) / Math.max(n, 1) * 0.75);
function sfxCues(shots, opt) {
  const vol = typeof opt === 'object' ? opt.volume ?? 1 : 1;
  const cues = [];
  const add = (from, name, v) => cues.push({from: Math.max(0, Math.round(from)), src: `audio/sfx/${name}.wav`, volume: +(v * vol).toFixed(3)});
  shots.forEach((sh, k) => {
    if (k > 0) add(sh.from - 4, 'whoosh', 0.35);
    const v = sh.visual || {};
    if (sh.type === 'title') add(sh.from + 4, 'impact', 0.45);
    if (sh.type === 'points' || sh.type === 'steps') (v.items || []).forEach((_, i) => add(sh.from + stagger(i, v.items.length, sh.durationInFrames), i % 2 ? 'pop2' : 'pop', 0.45));
    if (sh.type === 'number') add(sh.from + Math.min(40, sh.durationInFrames * 0.5), 'impact', 0.55);
    if (sh.type === 'compare') { add(sh.from + 6, 'pop', 0.45); add(sh.from + Math.round(sh.durationInFrames * 0.3), 'pop2', 0.45); }
    if (sh.type === 'ending') { add(sh.from - 30, 'riser', 0.25); add(sh.from + 16, 'sparkle', 0.4); }
  });
  return cues;
}

let bundled = null;
export async function getBundle(P) {
  if (bundled) return bundled;
  const {bundle} = await import('@remotion/bundler');
  bundled = await bundle({entryPoint: path.join(SKILL_DIR, 'remotion', 'index.jsx'), publicDir: P.pub});
  return bundled;
}

export async function renderVideo(P, flags = {}) {
  const tl = buildTimeline(P);
  console.log(`  長さ ${tl.seconds} 秒 / ${tl.shots.length} カット`);
  const {selectComposition, renderMedia, renderStill} = await import('@remotion/renderer');
  const serveUrl = await getBundle(P);
  const comp = await selectComposition({serveUrl, timeoutInMilliseconds: 120000, id: 'ShortVideo', inputProps: tl});
  fs.mkdirSync(P.out, {recursive: true});
  const out = path.join(P.out, flags.draft ? 'draft.mp4' : 'video.mp4');
  let last = -1;
  await renderMedia({timeoutInMilliseconds: 120000,
    serveUrl, composition: comp, inputProps: tl, codec: 'h264', outputLocation: out,
    scale: flags.draft ? 0.5 : 1, crf: flags.draft ? 28 : 18, audioBitrate: '192k',
    onProgress: ({progress}) => {
      const pct = Math.floor(progress * 10) * 10;
      if (pct !== last) { last = pct; process.stdout.write(`  書き出し ${pct}%\r`); }
    },
  });
  console.log(`\n  → ${out}`);
  if (!flags.draft) {
    const s = readJson(P.script);
    const coverShot = tl.shots.find((x) => s.shots.find((y) => y.id === x.id)?.cover) || tl.shots[0];
    // renderStill は selectComposition 時の props を使うので、表紙用（字幕なし）に選び直す
    const coverProps = {...tl, hideCaptions: true};
    const coverComp = await selectComposition({serveUrl, timeoutInMilliseconds: 120000, id: 'ShortVideo', inputProps: coverProps});
    await renderStill({serveUrl, timeoutInMilliseconds: 120000, composition: coverComp, inputProps: coverProps, frame: coverShot.from + Math.min(40, coverShot.durationInFrames - 1), output: path.join(P.out, 'cover.png')});
    console.log(`  → ${path.join(P.out, 'cover.png')}`);
  }
  return {out, tl};
}

if (process.argv[1].endsWith('render.mjs')) {
  const {pos, flags} = args();
  const P = jobPaths(pos[0]);
  console.log('▶ 書き出し');
  await renderVideo(P, flags);
}
