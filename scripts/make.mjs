// 一括実行: node scripts/make.mjs <案件フォルダ> [--draft] [--provider edge|sapi|gemini] [--force-voice]
//  台本チェック → 音声 → 書き出し → 確認画像・数値チェック →（本番のみ）納品物
import path from 'node:path';
import {args, jobPaths} from './lib.mjs';
import {audit} from './audit.mjs';
import {makeVoices} from './voice.mjs';
import {makeSounds} from './sound.mjs';
import {renderVideo} from './render.mjs';
import {review} from './review.mjs';
import {deliver} from './deliver.mjs';

const {pos, flags} = args();
const P = jobPaths(pos[0]);

console.log('▶ 1/5 台本チェック');
const a = audit(P);
a.errors.forEach((e) => console.log('✖ ' + e));
a.warns.forEach((w) => console.log('△ ' + w));
if (a.errors.length) {
  console.log('\n台本にエラーがあるため止めました。shot-script.json を直してください。');
  process.exit(1);
}
console.log(`  推定 ${a.estSec} 秒`);

console.log('▶ 2/5 ナレーション音声');
await makeVoices(P, {provider: flags.provider, force: flags['force-voice']});
makeSounds(P).forEach((f) => console.log('  効果音・BGM → ' + path.basename(f)));

console.log(`▶ 3/5 書き出し${flags.draft ? '（下書き）' : ''}`);
const {out} = await renderVideo(P, {draft: flags.draft});

console.log('▶ 4/5 確認画像と数値チェック');
const r = await review(P, {video: path.relative(P.job, out)});
r.checks.forEach((c) => console.log(`${c.ok ? '✔' : '✖'} ${c.name}: ${c.detail}`));

if (!flags.draft) {
  console.log('▶ 5/5 納品物');
  deliver(P).forEach((f) => console.log('  → ' + f));
} else console.log('▶ 5/5 下書きのため納品物は省略');

console.log(`\n${r.pass ? '数値チェックOK' : '数値チェックに要修正あり'}。review/contact.png と各静止画を目で確認してください。`);
process.exit(r.pass ? 0 : 2);
