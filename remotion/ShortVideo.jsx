import React from 'react';
import {AbsoluteFill, Html5Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {THEMES, FONT, getLayout, dopaTheme} from './theme.js';
import {Em} from './scenes.jsx';
import {LayoutContext, useLayout} from './layout.js';
import {SCENES} from './scenes.jsx';
import {Art} from './Art.jsx';
import {Presenter} from './Presenter.jsx';

// 案内役がいるときの配置：縦は字幕を案内役の腰のあたり（y 1530〜1650・案内役の手前）へ、横は右端に案内役・その左にイラスト（小さめ）・左に本文
const withPresenter = (L) => (L.wide
  ? {...L, SAFE: {...L.SAFE, right: L.SAFE.right + 250, captionRight: L.SAFE.right + 250}, CONTENT_W: L.CONTENT_W - 250, presenter: true}
  : {...L, SAFE: {...L.SAFE, contentBottom: 970, captionTop: 1530, captionBottom: 1650, captionRight: L.SAFE.right}, presenter: true});

// visual.art があるカット（横画面）は右側にイラストを置き、本文の幅を狭める
const artW = (L) => (L.presenter ? 540 : 680);
const artLayout = (L) => ({...L, SAFE: {...L.SAFE, right: L.SAFE.right + artW(L)}, CONTENT_W: L.CONTENT_W - artW(L), art: true});

// 派手モードの背景：斜めのストライプと図形が常に流れ続ける（画面のどこかが常に動いている状態）
const DopaPattern = ({t}) => {
  const frame = useCurrentFrame();
  const {W, H} = useLayout();
  const shapes = [0, 1, 2, 3, 4, 5, 6, 7];
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: -400, backgroundImage: `repeating-linear-gradient(135deg, rgba(255,255,255,0.07) 0 40px, transparent 40px 110px)`, transform: `translate(${(frame * 3) % 156}px, 0)`}} />
      {shapes.map((i) => {
        const x = ((i * 397 + frame * (1.2 + (i % 3) * 0.5)) % (W + 300)) - 150;
        const y = (i * 263) % H;
        const r = 40 + (i % 4) * 30;
        return <div key={i} style={{position: 'absolute', left: x, top: y + Math.sin(frame / 20 + i) * 40, width: r, height: r, borderRadius: i % 2 ? '50%' : 16, border: `8px solid ${i % 3 ? 'rgba(255,255,255,0.18)' : t.accent}`, opacity: 0.55, transform: `rotate(${frame * (i % 2 ? 2 : -2)}deg)`}} />;
      })}
    </AbsoluteFill>
  );
};

const Background = ({t, dopa = false}) => {
  const frame = useCurrentFrame();
  const a = frame / 90;
  return (
    <AbsoluteFill style={{background: `linear-gradient(160deg, ${t.bg1} 0%, ${t.bg2} 100%)`}}>
      {dopa ? <DopaPattern t={t} /> : null}
      <div style={{position: 'absolute', width: 900, height: 900, borderRadius: '50%', background: t.accent, opacity: 0.10, filter: 'blur(120px)', left: -300 + Math.sin(a) * 120, top: 200 + Math.cos(a) * 100}} />
      <div style={{position: 'absolute', width: 800, height: 800, borderRadius: '50%', background: t.accent2, opacity: 0.08, filter: 'blur(120px)', right: -300 + Math.cos(a) * 120, bottom: 300 + Math.sin(a) * 100}} />
    </AbsoluteFill>
  );
};

const Header = ({series, t}) => {
  const {SAFE, headerTop} = useLayout();
  return series ? (
    <div style={{position: 'absolute', left: SAFE.left, top: headerTop, display: 'flex', alignItems: 'center', gap: 14}}>
      <div style={{width: 14, height: 44, background: t.accent, borderRadius: 4}} />
      <div style={{fontSize: 38, fontWeight: 800, color: t.sub, letterSpacing: 2}}>{series}</div>
    </div>
  ) : null;
};

const Progress = ({t, total}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  return (
    <div style={{position: 'absolute', left: 0, top: 0, height: 10, width: `${Math.min(1, frame / (total || durationInFrames)) * 100}%`, background: t.accent}} />
  );
};

const Caption = ({captions, t}) => {
  const frame = useCurrentFrame();
  const c = (captions || []).find((x) => frame >= x.start && frame < x.end);
  const {SAFE, W, captionSize} = useLayout();
  if (!c) return null;
  const p = interpolate(frame - c.start, [0, 4], [0.6, 1], {extrapolateRight: 'clamp'});
  const capW = W - SAFE.left - (SAFE.captionRight ?? SAFE.right);
  return (
    <div style={{position: 'absolute', zIndex: 20, left: SAFE.left, width: capW, top: SAFE.captionTop, height: SAFE.captionBottom - SAFE.captionTop, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <div style={{fontSize: captionSize, fontWeight: 900, lineHeight: 1.35, textAlign: 'center', color: '#fff', background: 'rgba(0,0,0,0.62)', padding: '14px 30px', borderRadius: 18, opacity: p, transform: `scale(${0.96 + 0.04 * p})`, textShadow: '0 3px 0 rgba(0,0,0,0.6)', textWrap: 'balance', lineBreak: 'strict'}}>
        <Em text={c.text} color="#ffe14d" pop={false} scale={1} />
      </div>
    </div>
  );
};

const ShotFrame = ({shot, t}) => {
  const frame = useCurrentFrame();
  const {dopa} = useLayout();
  const enter = interpolate(frame, [0, dopa ? 6 : 8], [0, 1], {extrapolateRight: 'clamp'});
  const exit = interpolate(frame, [shot.durationInFrames - 6, shot.durationInFrames], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const Scene = SCENES[shot.type] || SCENES.points;
  const L = useLayout();
  const art = shot.visual && shot.visual.art && L.wide ? shot.visual.art : null;
  // 縦画面: 案内役がいるときだけ、左下の空き（キャラの左）にイラストを置く
  const vArt = shot.visual && shot.visual.art && !L.wide && L.presenter ? shot.visual.art : null;
  const ART_W = artW(L);
  const body = <Scene v={shot.visual || {}} t={t} dur={shot.durationInFrames} />;
  return (
    <AbsoluteFill style={{opacity: Math.min(enter, exit), transform: dopa ? `scale(${1.25 - 0.25 * enter})` : `translateX(${(1 - enter) * 50}px)`}}>
      {art ? (
        <>
          <LayoutContext.Provider value={artLayout(L)}>{body}</LayoutContext.Provider>
          <div style={{position: 'absolute', left: L.W - L.SAFE.right - ART_W + 50, top: L.SAFE.top - 10, width: ART_W - 30, height: L.SAFE.contentBottom - L.SAFE.top + 20, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <Art name={art} size={Math.min(ART_W - 30, L.SAFE.contentBottom - L.SAFE.top + 20)} />
          </div>
        </>
      ) : body}
      {vArt ? (
        <div style={{position: 'absolute', left: 30, top: 1010, width: 470, height: 620, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <Art name={vArt} size={470} />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// 声が出ている間はBGMを下げる（前後8コマでなめらかに）
const duckAt = (f, shots, duck) => {
  let near = 0;
  for (const s of shots) {
    if (!s.voiceFrames) continue;
    const a = s.from + (s.audioOffset || 0);
    const b = a + s.voiceFrames;
    const d = f < a ? a - f : f > b ? f - b : 0;
    near = Math.max(near, Math.max(0, 1 - d / 8));
  }
  return 1 - (1 - duck) * near;
};

export const ShortVideo = ({theme = 'navy', series = '', shots = [], bgm = null, sfx = [], style = 'normal', presenter = null, totalFrames, silent = false, hideCaptions = false, hideProgress = false, format = 'vertical'}) => {
  const base = THEMES[theme] || THEMES.navy;
  const {durationInFrames, fps} = useVideoConfig();
  const frame = useCurrentFrame();
  const dopa = style === 'dopa';
  const cur = Math.max(0, shots.findIndex((s) => frame >= s.from && frame < s.from + s.durationInFrames));
  const themeOf = (i) => (dopa ? dopaTheme(base, shots[i] && shots[i].themeIndex != null ? shots[i].themeIndex : i) : base);
  const t = themeOf(cur);
  return (
    <LayoutContext.Provider value={presenter ? withPresenter({...getLayout(format), dopa}) : {...getLayout(format), dopa}}>
    <AbsoluteFill style={{fontFamily: FONT, color: t.text}}>
      <Background t={t} dopa={dopa} />
      <Header series={series} t={t} />
      {shots.map((s, i) => (
        <Sequence key={s.id} from={s.from} durationInFrames={s.durationInFrames} name={`${s.id}:${s.type}`}>
          <ShotFrame shot={s} t={themeOf(i)} />
          {hideCaptions ? null : <Caption captions={s.captions} t={themeOf(i)} />}
          {s.audio && !silent ? (
            <Sequence from={s.audioOffset || 0} layout="none">
              <Html5Audio src={staticFile(s.audio)} />
            </Sequence>
          ) : null}
        </Sequence>
      ))}
      {bgm && bgm.file && !silent ? (
        <Html5Audio
          src={staticFile(bgm.file)}
          loop
          volume={(f) => (bgm.volume ?? 0.1) * (bgm.duck ? duckAt(f, shots, bgm.duck) : 1) * interpolate(f, [0, fps, durationInFrames - fps * 1.5, durationInFrames], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}
        />
      ) : null}
      {!silent ? sfx.map((c, i) => (
        <Sequence key={`sfx${i}`} from={c.from} durationInFrames={Math.round(fps * 1.6)} layout="none">
          <Html5Audio src={staticFile(c.src)} volume={c.volume ?? 0.4} />
        </Sequence>
      )) : null}
      {presenter ? <Presenter presenter={presenter} shots={shots} cur={cur} /> : null}
      {hideProgress ? null : <Progress t={t} total={totalFrames} />}
    </AbsoluteFill>
    </LayoutContext.Provider>
  );
};
