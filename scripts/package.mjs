// ひな形（レシピ）から「横長動画＋ショート＋サムネ3種＋投稿文」の一式を作って納品フォルダへ置く
//
// 使い方:
//   node scripts/package.mjs <作業フォルダ> [--recipe ouendan] [--label にこる版] [--presenter suit-woman]
//                            [--out <納品フォルダ>] [--prepare] [--draft]
//   --prepare   台本などのひな形を作業フォルダにコピーするだけ（中身を書き換えてから本番を流すとき）
//   --label     納品フォルダ名の頭に付ける（既定の納品先: ダウンロード\<label><folderSuffix>）
//   --presenter assets/presenters/<名前> の案内役キャラに差し替える（口を閉じた絵が無ければ口パクなし）
//   --draft     半分の解像度で試すだけ（納品はしない）
//
// 作業フォルダの中身: wide/（横長案件） short/（ショート案件） youtube.template.md
// すでに wide/shot-script.json などがあれば上書きしない（書き換えた台本を守る）
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {SKILL_DIR, FFMPEG, args, die, readJson, writeJson} from './lib.mjs';

const {pos, flags} = args();
if (!pos[0]) die('作業フォルダを指定してください（例: node scripts/package.mjs C:\\work\\nicoru --label にこる版）');
const work = path.resolve(pos[0]);
const recipeName = flags.recipe || 'ouendan';
const RD = path.join(SKILL_DIR, 'templates', 'recipes', recipeName);
if (!fs.existsSync(path.join(RD, 'recipe.json'))) die(`レシピ ${recipeName} がありません（templates/recipes/ を確認）`);
const recipe = readJson(path.join(RD, 'recipe.json'));
const presenterName = flags.presenter || recipe.presenter;
const PD = path.join(SKILL_DIR, 'assets', 'presenters', presenterName);
if (!fs.existsSync(path.join(PD, 'pose1.png'))) {
  die(`案内役「${presenterName}」が assets/presenters/ にありません。
  立ち絵シート（白背景・5ポーズ横並び: 1手を組む/2手で案内/3資料/4グッド/5マイク）から
  python -I scripts/cut-poses.py <シート画像> assets/presenters/${presenterName}
  python -I scripts/close-mouth.py assets/presenters/${presenterName}   ← 口パク用（Gemini キーが必要）
  で登録してから、もう一度実行してください。`);
}
const job = {wide: path.join(work, 'wide'), short: path.join(work, 'short')};

// 1) ひな形を置く
for (const k of ['wide', 'short']) {
  const dir = job[k];
  for (const d of ['public/assets', 'public/audio', 'out', 'review']) fs.mkdirSync(path.join(dir, d), {recursive: true});
  const sp = path.join(dir, 'shot-script.json');
  if (!fs.existsSync(sp)) fs.copyFileSync(path.join(RD, recipe[k]), sp);
  // 録音済みの声・効果音・BGM（レシピの audio/<wide|short>/）を置く。台本が同じなら作り直さないので、
  // Edge TTS に送らず・ネットなしで元と同じ音になる。台本を書き換えたカットだけ voice.mjs が作り直す
  const ac = path.join(RD, 'audio', k);
  if (fs.existsSync(ac) && !fs.existsSync(path.join(dir, 'public', 'audio', 'manifest.json'))) fs.cpSync(ac, path.join(dir, 'public', 'audio'), {recursive: true});
  if (k === 'wide' && fs.existsSync(path.join(RD, 'research.md')) && !fs.existsSync(path.join(dir, 'research.md'))) fs.copyFileSync(path.join(RD, 'research.md'), path.join(dir, 'research.md'));
  // 案内役の絵を差し替え（毎回コピーし直す。--presenter を変えたらその絵になる）
  const dst = path.join(dir, 'public', 'assets', 'presenter');
  fs.rmSync(dst, {recursive: true, force: true});
  fs.mkdirSync(dst, {recursive: true});
  for (const f of fs.readdirSync(PD)) if (/^pose\d(-closed)?\.png$/.test(f)) fs.copyFileSync(path.join(PD, f), path.join(dst, f));
  const s = readJson(sp);
  if (s.presenter) {
    const hasClosed = Object.values(s.presenter.closed || {}).every((p) => fs.existsSync(path.join(dir, 'public', p)));
    if (!hasClosed) { delete s.presenter.closed; console.log(`  ${k}: 口を閉じた絵が無いので口パクなしで作ります`); }
    writeJson(sp, s);
  }
}
const yt = path.join(work, 'youtube.template.md');
if (!fs.existsSync(yt)) fs.copyFileSync(path.join(RD, recipe.youtube), yt);
console.log(`✔ ひな形を置きました: ${work}（案内役: ${presenterName}）`);
if (flags.prepare) {
  console.log('  台本（wide/shot-script.json, short/shot-script.json）と youtube.template.md を書き換えてから、--prepare なしで流してください。');
  process.exit(0);
}

// 2) 書き出し
const node = (script, ...a) => {
  let r = spawnSync(process.execPath, [path.join(SKILL_DIR, 'scripts', script), ...a], {stdio: 'inherit'});
  // 描画用ブラウザの起動待ちで止まるなど一時的な失敗に備え、1回だけ自動でやり直す（声は再利用されるので速い）
  if (r.status !== 0) { console.log(`\n△ ${script} が止まったので、もう一度だけ試します`); r = spawnSync(process.execPath, [path.join(SKILL_DIR, 'scripts', script), ...a], {stdio: 'inherit'}); }
  if (r.status !== 0) die(`${script} ${a.join(' ')} が止まりました（終了コード ${r.status}）`);
};
const draft = flags.draft ? ['--draft'] : [];
console.log('\n■ 横長動画'); node('make.mjs', job.wide, ...draft);
console.log('\n■ ショート'); node('make.mjs', job.short, ...draft);
if (flags.draft) { console.log('\n下書きのみ作りました。各 review/contact.png を目で確認してください。'); process.exit(0); }
console.log('\n■ サムネイル（横）'); node('thumb.mjs', job.wide);
const vt = recipe.verticalThumb;
if (vt) {
  console.log('\n■ 縦サムネイル');
  const a = [job.short, '--shot', vt.shot, '--out', 'out/thumbnail-vertical.png'];
  if (vt.visualFrom) a.push('--visual-from', `../wide/shot-script.json:${vt.visualFrom}`);
  if (vt.sameColor) a.push('--same-color');
  node('still-shot.mjs', ...a);
  spawnSync(FFMPEG, ['-y', '-loglevel', 'error', '-i', path.join(job.short, 'out', 'thumbnail-vertical.png'), '-q:v', '3', path.join(job.short, 'out', 'thumbnail-vertical.jpg')]);
}

// 3) YouTube 投稿文（チャプターは実際の長さから作る）
const tl = readJson(path.join(job.wide, 'timeline.json'));
const fps = 30;
const mmss = (f) => { const t = Math.round(f / fps); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
const at = (id) => (tl.shots.find((s) => s.id === id) || {}).from;
const chapters = (recipe.chapters || []).filter((c) => at(c.shot) != null).map((c) => `${mmss(at(c.shot))} ${c.label}`);
if (chapters.length) chapters[0] = chapters[0].replace(/^\S+/, '0:00');
const last = tl.shots[tl.shots.length - 1];
const ytText = fs.readFileSync(yt, 'utf8')
  .replace('{{CHAPTERS}}', chapters.join('\n'))
  .replace('{{ENDING_SEC}}', String(Math.round(last.durationInFrames / fps)))
  .replace('{{ENDING_AT}}', mmss(last.from));
fs.writeFileSync(path.join(job.wide, 'out', 'youtube.md'), ytText, 'utf8');

// 4) 納品
const outDir = flags.out ? path.resolve(flags.out) : path.join(os.homedir(), 'Downloads', `${flags.label || ''}${recipe.folderSuffix || recipeName}`);
fs.mkdirSync(outDir, {recursive: true});
console.log(`\n■ 納品 → ${outDir}`);
for (const [src, name] of Object.entries(recipe.deliver || {})) {
  const p = path.join(work, src);
  if (!fs.existsSync(p)) { console.log(`  （なし）${src}`); continue; }
  fs.copyFileSync(p, path.join(outDir, name));
  console.log(`  ${name}`);
}
console.log(`\n完了。納品前に必ず目で確認すること:
  ${path.join(job.wide, 'review', 'contact.png')}
  ${path.join(job.short, 'review', 'contact.png')}
  ${path.join(outDir, '縦サムネイル_1080x1920.png')} と サムネイル_1280x720.png`);
