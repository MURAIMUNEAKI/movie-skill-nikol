// 案件フォルダを作る: node scripts/init.mjs <案件フォルダ> [--title "題名"] [--theme navy]
import fs from 'node:fs';
import path from 'node:path';
import {SKILL_DIR, args, jobPaths, readJson, writeJson} from './lib.mjs';

const {pos, flags} = args();
const P = jobPaths(pos[0]);
if (fs.existsSync(P.script) && !flags.force) {
  console.log(`すでに ${P.script} があります（上書きするなら --force）`);
  process.exit(0);
}
for (const d of [P.assets, P.audio, P.out, P.review]) fs.mkdirSync(d, {recursive: true});

const tpl = readJson(path.join(SKILL_DIR, 'templates', 'shot-script.example.json'));
if (flags.title) tpl.title = flags.title;
if (flags.theme) tpl.theme = flags.theme;
writeJson(P.script, tpl);

if (!fs.existsSync(P.research)) {
  fs.writeFileSync(P.research, `# 調査メモ: ${tpl.title}

## 伝えたい一言（30字以内）
-

## 想定視聴者
-

## 事実と出典（1行1事実。出典URLのない数字は台本に使わない）
| # | 事実 | 出典タイトル | URL | 公開日 | 確認日 |
|---|------|------------|-----|-------|-------|

## 使える素材（スクショ・写真・図）と権利メモ
| ファイル | 内容 | 入手元 | 利用条件 | 評価(A/B/C/X) |
|---------|-----|-------|---------|--------------|

## 迷った点・ユーザーに確認すること
-
`, 'utf8');
}
console.log(`✔ 案件フォルダを作りました: ${P.job}
  shot-script.json … 台本（サンプル入り。書き換えて使う）
  research.md      … 調査メモ
  public/assets/   … 画像・動画素材を置く場所`);
