// 納品物を書き出す: node scripts/deliver.mjs <案件フォルダ>
// 出力: out/script.md, out/captions.srt, out/publish.md, out/sources.md
import fs from 'node:fs';
import path from 'node:path';
import {args, jobPaths, plain, readJson, srtTime} from './lib.mjs';

export function deliver(P) {
  const s = readJson(P.script);
  const tl = readJson(P.timeline);
  const fps = tl.fps;
  const sources = s.sources || [];
  fs.mkdirSync(P.out, {recursive: true});

  // 台本
  let md = `# ${s.title}\n\n- シリーズ: ${s.series || '-'}\n- 長さ: ${tl.seconds} 秒 / ${tl.shots.length} カット\n- 声: ${s.voice?.provider || 'edge'} ${s.voice?.name || ''} ${s.voice?.rate || ''}\n\n| # | 時間 | 種類 | ナレーション | 画面 | 出典 |\n|---|------|------|-------------|------|------|\n`;
  for (const [i, sh] of tl.shots.entries()) {
    const src = s.shots[i].sourceIds || [];
    const vis = Object.entries(sh.visual).map(([k, v]) => `${k}: ${typeof v === 'object' ? JSON.stringify(v) : v}`).join('<br>');
    md += `| ${i + 1} | ${(sh.from / fps).toFixed(1)}–${((sh.from + sh.durationInFrames) / fps).toFixed(1)}s | ${sh.type} | ${plain(sh.narration).replace(/\|/g, '&#124;')} | ${vis.replace(/\|/g, '&#124;')} | ${src.map((n) => `[${n + 1}]`).join(' ')} |\n`;
  }
  fs.writeFileSync(path.join(P.out, 'script.md'), md, 'utf8');

  // 字幕（SRT）
  let n = 0;
  const srt = tl.shots.flatMap((sh) => sh.captions.map((c) => `${++n}\n${srtTime((sh.from + c.start) / fps)} --> ${srtTime((sh.from + c.end) / fps)}\n${plain(c.text)}\n`)).join('\n');
  fs.writeFileSync(path.join(P.out, 'captions.srt'), srt, 'utf8');

  // 出典
  const srcMd = `# 出典\n\n${sources.map((x, i) => `${i + 1}. ${x.title}${x.publisher ? `（${x.publisher}${x.date ? `、${x.date}` : ''}）` : ''}\n   ${x.url}`).join('\n')}\n`;
  fs.writeFileSync(path.join(P.out, 'sources.md'), srcMd, 'utf8');

  // 投稿文
  const ai = s.shots.some((x) => x.visual?.ai);
  const tags = (s.publish?.hashtags || []).map((t) => '#' + t.replace(/^#/, '')).join(' ');
  const pub = `# 投稿用テキスト

## タイトル
${s.title}

## 本文（TikTok / Instagram リール / YouTube ショート共通）
${s.publish?.caption || ''}

${sources.length ? '出典：' + sources.map((x) => x.publisher || x.title).join('、') : ''}
${ai ? '※一部の画像はAIで生成しています。' : ''}

${tags}

## YouTube ショートの説明欄（出典URLつき）
${s.publish?.caption || ''}

${sources.map((x, i) => `[${i + 1}] ${x.title} ${x.url}`).join('\n')}

${tags} #shorts

## 投稿前チェック
- [ ] 数字・固有名詞が出典と一致している
- [ ] 画像・BGMの利用条件を確認した
- [ ] 表紙（cover.png）を設定した
${ai ? '- [ ] 各サービスのAI生成コンテンツ表示（ラベル）をオンにした\n' : ''}`;
  fs.writeFileSync(path.join(P.out, 'publish.md'), pub, 'utf8');
  return ['script.md', 'captions.srt', 'sources.md', 'publish.md'].map((f) => path.join(P.out, f));
}

if (process.argv[1].endsWith('deliver.mjs')) {
  const {pos} = args();
  const P = jobPaths(pos[0]);
  deliver(P).forEach((f) => console.log('  → ' + f));
}
