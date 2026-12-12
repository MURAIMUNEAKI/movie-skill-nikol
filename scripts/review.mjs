// 仕上がり確認: node scripts/review.mjs <案件フォルダ> [--video out/draft.mp4]
// 出力: review/NN-<id>.png（各カットの静止画）, review/contact.png（一覧）, review/final-check.json
// ※ 数値チェックが通っても、Claude が contact.png と各静止画を必ず目で確認すること
import fs from 'node:fs';
import path from 'node:path';
import {args, jobPaths, loudness, plain, probe, readJson, writeJson} from './lib.mjs';
import {getBundle} from './render.mjs';

export async function review(P, flags = {}) {
  const tl = readJson(P.timeline);
  const {selectComposition, renderStill} = await import('@remotion/renderer');
  const serveUrl = await getBundle(P);
  const comp = await selectComposition({serveUrl, timeoutInMilliseconds: 120000, id: 'ShortVideo', inputProps: tl});
  // 横画面（wide）は YouTube 通常動画向け: 1920×1080・長さ15秒〜15分・字幕は1行24字まで
  const wide = tl.format === 'wide';
  const [FW, FH] = wide ? [1920, 1080] : [1080, 1920];
  const MAX_SEC = wide ? 900 : 90;
  const CAP_MAX = wide ? 24 : 14; // 縦は字幕枠（x80〜880・左右余白込み）に52pxで収まる14字まで
  fs.rmSync(P.review, {recursive: true, force: true});
  fs.mkdirSync(P.review, {recursive: true});
  const stills = [];
  const frames = [];
  for (const [i, s] of tl.shots.entries()) {
    // すべての要素が出そろった頃（カットの85%地点）を撮る
    const frame = s.from + Math.floor(s.durationInFrames * 0.85);
    frames.push(frame);
    const file = path.join(P.review, `${String(i + 1).padStart(2, '0')}-${s.id}.png`);
    await renderStill({serveUrl, timeoutInMilliseconds: 120000, composition: comp, inputProps: tl, frame, output: file, scale: 0.5});
    stills.push(file);
  }
  // 一覧画像（同梱FFmpegに tile フィルターが無いため Remotion で描く）
  const sheetProps = {tl, frames, cols: wide ? 4 : 5};
  const sheet = await selectComposition({serveUrl, timeoutInMilliseconds: 120000, id: 'ContactSheet', inputProps: sheetProps});
  await renderStill({serveUrl, timeoutInMilliseconds: 120000, composition: sheet, inputProps: sheetProps, frame: 0, output: path.join(P.review, 'contact.png')});

  const video = path.resolve(P.job, flags.video || 'out/video.mp4');
  const checks = [];
  const add = (name, ok, detail) => checks.push({name, ok, detail});
  if (fs.existsSync(video)) {
    const m = probe(video);
    const draft = /draft/.test(video);
    add('解像度', draft ? m.width === FW / 2 && m.height === FH / 2 : m.width === FW && m.height === FH, `${m.width}x${m.height}`);
    add('フレームレート', Math.abs(m.fps - 30) < 0.01, `${m.fps}fps`);
    add(`長さ（15〜${MAX_SEC}秒）`, m.duration >= 15 && m.duration <= MAX_SEC, `${m.duration.toFixed(1)}秒`);
    add('音声トラック', m.hasAudio, m.hasAudio ? 'あり' : 'なし');
    const lufs = loudness(video);
    add('音量（-18〜-12 LUFS）', lufs !== null && lufs >= -18 && lufs <= -12, `${lufs} LUFS`);
  } else add('動画ファイル', false, `${video} がありません`);
  const longCap = tl.shots.flatMap((s) => s.captions).filter((c) => plain(c.text).length > CAP_MAX);
  add(`字幕の長さ（${CAP_MAX}字以内＝1行）`, longCap.length === 0, longCap.map((c) => c.text).join(' / ') || 'OK');
  const shortCap = tl.shots.flatMap((s) => s.captions).filter((c) => (c.end - c.start) / tl.fps < 0.6);
  add('字幕の表示時間（0.6秒以上）', shortCap.length === 0, shortCap.map((c) => c.text).join(' / ') || 'OK');

  const result = {video, checkedAt: new Date().toISOString(), pass: checks.every((c) => c.ok), checks, stills: stills.map((f) => path.relative(P.job, f)), contact: 'review/contact.png', visualReview: 'pending'};
  writeJson(path.join(P.review, 'final-check.json'), result);
  return result;
}

if (process.argv[1].endsWith('review.mjs')) {
  const {pos, flags} = args();
  const P = jobPaths(pos[0]);
  console.log('▶ 仕上がり確認');
  const r = await review(P, flags);
  r.checks.forEach((c) => console.log(`${c.ok ? '✔' : '✖'} ${c.name}: ${c.detail}`));
  console.log(`\n静止画: review/ ／ 一覧: review/contact.png ／ 判定: ${r.pass ? '数値チェックOK（目視確認へ）' : '要修正'}`);
  process.exit(r.pass ? 0 : 1);
}
