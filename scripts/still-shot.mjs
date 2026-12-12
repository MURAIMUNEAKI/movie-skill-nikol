// 指定カットの静止画（字幕なし）を書き出す。縦サムネ作りなどに使う
// 使い方: node still-shot.mjs <案件> --shot h5 [--visual-from <別案件>/shot-script.json:<id> [--same-color]] [--out out/still.png] [--at 0.9]
// --visual-from: 別案件（横長など）のカットの見た目を借りる。--same-color でその案件と同じ背景色（dopa）にする
import path from 'node:path';
import {jobPaths, args, readJson} from './lib.mjs';
import {buildTimeline, getBundle} from './render.mjs';
const {pos, flags: a} = args();
const P = jobPaths(pos[0]);
const tl = buildTimeline(P);
const sh = tl.shots.find((s) => s.id === a.shot) || tl.shots[tl.shots.length - 1];
if (a['visual-from']) {
  const v = String(a['visual-from']); const i = v.lastIndexOf(':');
  const file = v.slice(0, i), id = v.slice(i + 1);
  const other = readJson(path.resolve(P.job, file)).shots.find((s) => s.id === id);
  sh.visual = {...other.visual};
  if (a['same-color']) sh.themeIndex = readJson(path.resolve(P.job, file)).shots.findIndex((s) => s.id === id);
}
const props = {...tl, hideCaptions: true, hideProgress: true};
const {selectComposition, renderStill} = await import('@remotion/renderer');
const serveUrl = await getBundle(P);
const comp = await selectComposition({serveUrl, timeoutInMilliseconds: 120000, id: 'ShortVideo', inputProps: props});
const at = Number(a.at ?? 0.9);
const out = path.resolve(P.job, a.out || 'out/still.png');
await renderStill({serveUrl, timeoutInMilliseconds: 120000, composition: comp, inputProps: props, frame: sh.from + Math.round((sh.durationInFrames - 1) * at), output: out});
console.log('  → ' + out);
