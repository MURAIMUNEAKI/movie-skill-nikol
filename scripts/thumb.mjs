// YouTube サムネイル: node scripts/thumb.mjs <案件フォルダ>
// shot-script.json の "thumbnail" から out/thumbnail.png（1280×720）を作る
// "thumbnails": [{...}, {...}] があれば案ごとに out/thumbnail-a.png, -b.png … を作り、
// スマホの一覧表示に近い小さい版（320×180）を review/thumb-small-a.png … に出す（文字が読めるか目で確かめる）
import fs from 'node:fs';
import path from 'node:path';
import {args, die, jobPaths, readJson} from './lib.mjs';
import {getBundle} from './render.mjs';

export async function makeThumbnail(P) {
  const s = readJson(P.script);
  const list = s.thumbnails?.length ? s.thumbnails : s.thumbnail ? [s.thumbnail] : null;
  if (!list && !s.shortsThumbnail) die('shot-script.json に "thumbnail" か "thumbnails" がありません');
  const {selectComposition, renderStill} = await import('@remotion/renderer');
  const serveUrl = await getBundle(P);
  fs.mkdirSync(P.out, {recursive: true});
  fs.mkdirSync(P.review, {recursive: true});
  const outs = [];
  for (const [i, thumb] of (list || []).entries()) {
    const props = {theme: s.theme || 'navy', series: s.series || '', thumb};
    const comp = await selectComposition({serveUrl, timeoutInMilliseconds: 120000, id: 'Thumbnail', inputProps: props});
    const tag = list.length > 1 ? '-' + String.fromCharCode(97 + i) : '';
    const out = path.join(P.out, `thumbnail${tag}.png`);
    await renderStill({serveUrl, timeoutInMilliseconds: 120000, composition: comp, inputProps: props, frame: 0, output: out});
    await renderStill({serveUrl, timeoutInMilliseconds: 120000, composition: comp, inputProps: props, frame: 0, output: path.join(P.review, `thumb-small${tag}.png`), scale: 0.25});
    outs.push(out);
  }
  // ショート用の縦型サムネ（1080×1920）→ out/thumbnail-shorts.png と review/thumb-small-shorts.png
  if (s.shortsThumbnail) {
    const props = {thumb: s.shortsThumbnail};
    const comp = await selectComposition({serveUrl, timeoutInMilliseconds: 120000, id: 'ThumbnailVertical', inputProps: props});
    const out = path.join(P.out, 'thumbnail-shorts.png');
    await renderStill({serveUrl, timeoutInMilliseconds: 120000, composition: comp, inputProps: props, frame: 0, output: out});
    await renderStill({serveUrl, timeoutInMilliseconds: 120000, composition: comp, inputProps: props, frame: 0, output: path.join(P.review, 'thumb-small-shorts.png'), scale: 0.2});
    outs.push(out);
  }
  return outs;
}

if (process.argv[1].endsWith('thumb.mjs')) {
  const {pos} = args();
  console.log('▶ サムネイル');
  for (const o of await makeThumbnail(jobPaths(pos[0]))) console.log('  → ' + o);
}
