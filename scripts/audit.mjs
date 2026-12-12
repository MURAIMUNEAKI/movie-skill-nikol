// 台本チェック: node scripts/audit.mjs <案件フォルダ>
// エラーがあれば終了コード1。警告は表示のみ。
import fs from 'node:fs';
import path from 'node:path';
import {args, jobPaths, plain, readJson, splitCaptions, writeJson} from './lib.mjs';

const TYPES = ['title', 'points', 'steps', 'number', 'image', 'video', 'quote', 'compare', 'ending'];
const CHARS_PER_SEC = 6.0; // Nanami +10% 前後の実測ベースの目安（句読点の間を含む）

export function audit(P) {
  const errors = [];
  const warns = [];
  if (!fs.existsSync(P.script)) return {errors: ['shot-script.json がありません（init.mjs で作成）'], warns, estSec: 0};
  let s;
  try { s = readJson(P.script); } catch (e) { return {errors: ['shot-script.json がJSONとして読めません: ' + e.message], warns, estSec: 0}; }

  const shots = s.shots || [];
  const wide = s.format === 'wide';
  const capMax = wide ? 24 : 14;
  if (!s.title) errors.push('title がありません');
  if (shots.length < 3 || shots.length > 15) errors.push(`カット数は3〜15にしてください（現在 ${shots.length}）`);
  const ids = new Set();
  const yomiKeys = Object.keys(s.yomi || {});
  let chars = 0;
  const sources = s.sources || [];

  shots.forEach((sh, i) => {
    const at = `カット${i + 1}（${sh.id || 'idなし'}）`;
    if (!sh.id) errors.push(`${at}: id がありません`);
    else if (ids.has(sh.id)) errors.push(`${at}: id が重複しています`);
    ids.add(sh.id);
    if (!TYPES.includes(sh.type)) errors.push(`${at}: type「${sh.type}」は使えません（${TYPES.join(' / ')}）`);
    const n = (sh.narration || '').trim();
    if (!n) errors.push(`${at}: narration が空です`);
    chars += plain(n).length;
    if (n.length > 80) warns.push(`${at}: ナレーションが長め（${n.length}字）。1カット80字以内が目安`);
    if (i === 0 && n.length > 30) warns.push(`${at}: 冒頭のつかみは30字以内が目安（${n.length}字）。最初の2秒で興味を引く`);
    // 字幕を手で指定しているのに、ナレーションだけ書き換えた（声と字幕が食い違う）のを見つける
    if (Array.isArray(sh.captions)) {
      const norm = (t) => plain(String(t)).replace(/[\s、。，．,.!！?？・「」『』（）()…]/g, '');
      const nn = norm(n);
      for (const c of sh.captions) if (norm(c) && !nn.includes(norm(c))) errors.push(`${at}: 字幕「${c}」がナレーションに含まれていません。ナレーションを書き換えたら captions も直すか、captions を消して自動にしてください`);
    }
    for (const c of sh.captions || splitCaptions(n)) if (plain(c).length > capMax) warns.push(`${at}: 字幕「${c}」が長い（${plain(c).length}字 / 1行は${capMax}字まで）。読点を入れるか captions で手動指定`);
    const ascii = (n.match(/[A-Za-z][A-Za-z0-9.+\-]*/g) || []).filter((w) => !yomiKeys.some((k) => k.includes(w) || w.includes(k)) && !sh.ttsText);
    if (ascii.length) warns.push(`${at}: 英字「${[...new Set(ascii)].join('、')}」の読みを yomi に登録すると読み間違いを防げます`);

    const v = sh.visual || {};
    const need = (cond, msg) => { if (!cond) errors.push(`${at}: ${msg}`); };
    const len = (txt, max, label) => { if (txt && plain(txt).length > max) warns.push(`${at}: ${label}「${txt}」が長い（${plain(txt).length}字 / 目安${max}字）`); };
    // 強調表記 [ ] の対応が崩れていないか（文字列ごとに数える）
    const texts = [v.heading, v.sub, v.cta, v.label, v.text, ...(v.items || []), ...(v.left?.items || []), ...(v.right?.items || []), ...(sh.captions || []), n].filter((x) => typeof x === 'string');
    if (texts.some((x) => (x.match(/\[/g) || []).length !== (x.match(/\]/g) || []).length)) warns.push(`${at}: 強調表記 [ ] の開き・閉じの数が合っていない文があります`);
    len(v.heading, sh.type === 'title' ? 22 : 14, '見出し');
    const lineMax = sh.type === 'title' ? 9 : sh.type === 'ending' ? 9 : 13;
    if (v.heading && !String(v.heading).includes('\n') && String(v.heading).length > lineMax) warns.push(`${at}: 見出し「${v.heading}」は${lineMax}字を超えるので、改行したい位置に \\n を入れる（単語の途中で折れるのを防ぐ）`);
    switch (sh.type) {
      case 'title': need(v.heading, 'visual.heading が必要です'); break;
      case 'points': case 'steps':
        need(Array.isArray(v.items) && v.items.length >= 1 && v.items.length <= 4, 'visual.items は1〜4個にしてください');
        (v.items || []).forEach((it) => len(it, 12, '項目'));
        break;
      case 'number':
        need(v.value !== undefined && v.value !== '', 'visual.value が必要です');
        need(Array.isArray(sh.sourceIds) && sh.sourceIds.length, '数字のカットには sourceIds（出典の番号）が必要です');
        break;
      case 'image': case 'video': {
        need(v.src, 'visual.src が必要です（public/ からの相対パス。例: assets/photo.png）');
        if (v.src && !fs.existsSync(path.join(P.pub, v.src))) errors.push(`${at}: 素材 public/${v.src} がありません`);
        if (v.src && !v.ai && !v.credit) warns.push(`${at}: 素材の出典（visual.credit）がありません。自作・権利確認済みなら credit に「自作」等と書く`);
        break;
      }
      case 'quote': need(v.text, 'visual.text が必要です'); need(Array.isArray(sh.sourceIds) && sh.sourceIds.length, '引用には sourceIds が必要です'); break;
      case 'compare':
        need(v.left && v.right, 'visual.left / visual.right が必要です');
        [...(v.left?.items || []), ...(v.right?.items || [])].forEach((it) => len(it, wide ? 9 : 7, '比較項目'));
        break;
    }
    for (const id of sh.sourceIds || []) if (!sources[id]) errors.push(`${at}: sourceIds の ${id} 番が sources にありません`);
  });

  if (!sources.length) warns.push('sources が空です。事実や数字を扱うなら出典を必ず入れる');
  sources.forEach((src, i) => {
    if (!src.url || /example\.com/.test(src.url)) errors.push(`sources[${i}]: URLが未記入かサンプルのままです`);
  });
  if (JSON.stringify(s).includes('（例）') || JSON.stringify(s).includes('架空の例')) errors.push('テンプレートのサンプル文言（「（例）」「架空の例」）が残っています');
  if (s.bgm?.file && !fs.existsSync(path.join(P.pub, s.bgm.file))) errors.push(`BGM public/${s.bgm.file} がありません`);
  if (s.presenter) {
    const poses = s.presenter.poses || {};
    if (!Object.keys(poses).length) errors.push('presenter.poses がありません（例: {"stand": "assets/presenter/pose1.png"}）');
    for (const [k, f] of Object.entries(poses)) if (!fs.existsSync(path.join(P.pub, f))) errors.push(`案内役のポーズ ${k}: public/${f} がありません`);
    shots.forEach((sh) => { if (sh.pose && !poses[sh.pose]) warns.push(`${sh.id}: pose「${sh.pose}」は presenter.poses にありません（自動で選びます）`); });
  }
  if (!s.publish?.caption) warns.push('publish.caption（投稿文）がありません');
  if (!s.bgm && !s.sfx) warns.push('BGMも効果音もありません。"sfx": true と "bgm": {"generate": "bright"} で自動合成できます（無音だとスワイプされやすい）');
  if (s.bgm?.generate && !['bright', 'calm', 'dopa', true].includes(s.bgm.generate)) errors.push(`bgm.generate「${s.bgm.generate}」は bright / calm / dopa のどれか`);

  const estSec = Math.round(chars / CHARS_PER_SEC + shots.length * 0.5);
  if (!wide && estSec > 90) warns.push(`推定 ${estSec} 秒。60秒前後に収めると完走率が上がります`);
  if (estSec < 15) warns.push(`推定 ${estSec} 秒。短すぎるかもしれません`);
  return {errors, warns, estSec, chars};
}

if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, '/')}` || process.argv[1].endsWith('audit.mjs')) {
  const {pos} = args();
  const P = jobPaths(pos[0]);
  const r = audit(P);
  writeJson(path.join(P.review, 'audit.json'), r);
  r.errors.forEach((e) => console.log('✖ ' + e));
  r.warns.forEach((w) => console.log('△ ' + w));
  console.log(`\nナレーション ${r.chars ?? 0} 字 / 推定 ${r.estSec} 秒 / エラー ${r.errors.length} / 警告 ${r.warns.length}`);
  process.exit(r.errors.length ? 1 : 0);
}
