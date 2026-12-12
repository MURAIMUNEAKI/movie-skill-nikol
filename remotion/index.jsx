import React from 'react';
import {AbsoluteFill, Composition, Freeze, continueRender, delayRender, registerRoot} from 'remotion';
import notoSansJP from './fonts/NotoSansJP-VF.ttf';

// 同梱の Noto Sans JP（可変フォント・SIL OFL 1.1）を読み込む。どのPCでも同じ字形で書き出すため
if (typeof document !== 'undefined' && typeof FontFace !== 'undefined') {
  const handle = delayRender('Noto Sans JP');
  new FontFace('Noto Sans JP Bundled', `url(${notoSansJP}) format('truetype')`, {weight: '100 900'})
    .load()
    .then((f) => { document.fonts.add(f); continueRender(handle); })
    .catch((e) => { console.error('フォントの読み込みに失敗', e); continueRender(handle); });
}
import {ShortVideo} from './ShortVideo.jsx';
import {getLayout} from './theme.js';
import {Thumbnail, ThumbnailVertical} from './Thumbnail.jsx';

const GAP = 12;
const LABEL = 44;
// 一覧画像の1コマの大きさ（縦は 270×480、横は 480×270）
const cell = (format) => {
  const L = getLayout(format);
  return L.wide ? {w: 480, h: 270, W: L.W, H: L.H} : {w: 270, h: 480, W: L.W, H: L.H};
};

// 確認用の一覧画像: 各カットを指定コマで止めて 1/4 に縮小し、格子状に並べる
const ContactSheet = ({tl, frames = [], cols = 5}) => {
  const {w: CELL_W, h: CELL_H, W, H} = cell(tl.format);
  return (
  <AbsoluteFill style={{background: '#ffffff', fontFamily: 'sans-serif'}}>
    {frames.map((f, i) => (
      <div key={i} style={{position: 'absolute', left: GAP + (i % cols) * (CELL_W + GAP), top: GAP + Math.floor(i / cols) * (CELL_H + LABEL + GAP), width: CELL_W}}>
        <div style={{height: LABEL, fontSize: 22, fontWeight: 700, color: '#222', display: 'flex', alignItems: 'center'}}>
          {i + 1}. {tl.shots[i]?.id}（{tl.shots[i]?.type}）
        </div>
        <div style={{width: CELL_W, height: CELL_H, overflow: 'hidden', position: 'relative', outline: '1px solid #ccc'}}>
          <div style={{width: W, height: H, transform: `scale(${CELL_W / W})`, transformOrigin: 'top left', position: 'absolute'}}>
            <Freeze frame={f}>
              <ShortVideo {...tl} silent />
            </Freeze>
          </div>
        </div>
      </div>
    ))}
  </AbsoluteFill>
  );
};

const Root = () => (
  <>
    <Composition
      id="ShortVideo"
      component={ShortVideo}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={300}
      defaultProps={{theme: 'navy', series: '', shots: [], bgm: null, totalFrames: 300}}
      calculateMetadata={({props}) => {
        const L = getLayout(props.format);
        return {width: L.W, height: L.H, durationInFrames: Math.max(30, props.totalFrames || 300), fps: props.fps || 30};
      }}
    />
    <Composition id="Thumbnail" component={Thumbnail} width={1280} height={720} fps={30} durationInFrames={1} defaultProps={{theme: 'navy', series: '', thumb: {}}} />
    <Composition id="ThumbnailVertical" component={ThumbnailVertical} width={1080} height={1920} fps={30} durationInFrames={1} defaultProps={{thumb: {}}} />
    <Composition
      id="ContactSheet"
      component={ContactSheet}
      width={1080}
      height={1080}
      fps={30}
      durationInFrames={1}
      defaultProps={{tl: {shots: []}, frames: [], cols: 5}}
      calculateMetadata={({props}) => {
        const cols = Math.min(props.cols || 5, Math.max(1, props.frames.length));
        const rows = Math.max(1, Math.ceil(props.frames.length / cols));
        // Sequence は合成の長さで切られるため、本編と同じ長さにしておく（描くのは frame 0 の1枚だけ）
        const {w: CELL_W, h: CELL_H} = cell(props.tl.format);
        return {width: GAP + cols * (CELL_W + GAP), height: GAP + rows * (CELL_H + LABEL + GAP), durationInFrames: Math.max(1, props.tl.totalFrames || 1)};
      }}
    />
  </>
);

registerRoot(Root);
