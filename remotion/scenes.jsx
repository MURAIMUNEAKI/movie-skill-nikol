import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {useLayout} from './layout.js';

const useEnter = (delay = 0) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: frame - delay, fps, config: {damping: 16, mass: 0.7}});
};

// 見出しなどの改行: 文字列に \n を入れるとそこで改行（単語の途中で折れないよう、長い見出しは \n で区切る）
const BR = {whiteSpace: 'pre-line', textWrap: 'balance', lineBreak: 'strict'};

// 強調表記: 文字列の中の [ ] で囲んだ部分を、色を変えて少し大きく・弾ませて出す（例: "登録は[無料]"）
export const Em = ({text, color, pop = true, scale = 1.15}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const parts = String(text ?? '').split(/(\[[^\]]*\])/).filter((x) => x !== '');
  const k = pop ? spring({frame: frame - 10, fps, config: {damping: 8, mass: 0.5}}) : 1;
  return parts.map((p, i) => {
    if (p.startsWith('[') && p.endsWith(']')) {
      return <span key={i} style={{color, fontSize: `${scale}em`, display: 'inline-block', transform: `scale(${0.6 + 0.4 * k})`, transformOrigin: 'center bottom'}}>{p.slice(1, -1)}</span>;
    }
    return <React.Fragment key={i}>{p.replace(/[\[\]]/g, '')}</React.Fragment>;
  });
};

const Rise = ({delay = 0, children, style}) => {
  const p = useEnter(delay);
  const {dopa} = useLayout();
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (dopa) {
    // 派手モード：大きく飛び込んで行き過ぎて戻る（文字を大きく動かす）
    const q = spring({frame: frame - delay, fps, config: {damping: 9, mass: 0.6}});
    return <div style={{opacity: Math.min(1, q * 2), transform: `scale(${2.2 - 1.2 * q}) rotate(${(1 - q) * -8}deg)`, transformOrigin: 'left center', ...BR, ...style}}>{children}</div>;
  }
  return (
    <div style={{opacity: p, transform: `translateY(${(1 - p) * 60}px)`, ...BR, ...style}}>{children}</div>
  );
};

const Zone = ({children, justify = 'center'}) => {
  const {SAFE, CONTENT_W, wide} = useLayout();
  return (
    <div style={{position: 'absolute', left: SAFE.left, top: SAFE.top, width: CONTENT_W, height: SAFE.contentBottom - SAFE.top, display: 'flex', flexDirection: 'column', justifyContent: justify, gap: wide ? 30 : 36}}>
      {children}
    </div>
  );
};

// 一番長い行が横幅に収まる文字サイズ（全角1字≒1em、半角は0.55emで概算）
export const fitSize = (text, max, width = 830) => {
  const longest = Math.max(1, ...String(text || '').replace(/[\[\]]/g, '').split('\n').map((l) => [...l].reduce((n, ch) => n + (/[\x20-\x7e]/.test(ch) ? 0.55 : 1), 0)));
  return Math.min(max, Math.floor(width / longest));
};

const Heading = ({text, t, size = 76, delay = 0}) => {
  const {CONTENT_W} = useLayout();
  return text ? (
    <Rise delay={delay}>
      <div style={{fontSize: fitSize(text, size, CONTENT_W - 20), fontWeight: 900, lineHeight: 1.25, color: t.text, letterSpacing: 1}}>
        <span style={{borderBottom: `10px solid ${t.accent}`, paddingBottom: 4}}><Em text={text} color={t.accent2} /></span>
      </div>
    </Rise>
  ) : null;
};

// 表示時間内に項目を均等に出す
const stagger = (i, n, dur) => Math.round(6 + (i * Math.max(dur - 30, 30)) / Math.max(n, 1) * 0.75);

// 横画面の右側に置く飾り（ゆっくり回るリング＋バッジの文字）
const WideOrnament = ({t, label}) => {
  const frame = useCurrentFrame();
  const {SAFE} = useLayout();
  const p = useEnter(10);
  const size = 520;
  return (
    <div style={{position: 'absolute', right: 20, top: (SAFE.contentBottom - SAFE.top - size) / 2, width: size, height: size, opacity: p, transform: `scale(${0.8 + 0.2 * p})`}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: '50%', border: `18px solid ${t.accent}`, borderRightColor: 'transparent', borderBottomColor: t.accent2, transform: `rotate(${frame * 0.8}deg)`, opacity: 0.85}} />
      <div style={{position: 'absolute', inset: 70, borderRadius: '50%', border: `6px dashed ${t.sub}`, transform: `rotate(${-frame * 0.5}deg)`, opacity: 0.35}} />
      <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: label && label.length > 3 ? 110 : 150, fontWeight: 900, color: t.text, textShadow: '0 8px 30px rgba(0,0,0,0.4)'}}>{label}</div>
    </div>
  );
};

export const TitleScene = ({v, t}) => {
  const frame = useCurrentFrame();
  const {CONTENT_W, wide, art} = useLayout();
  const pulse = 1 + Math.sin(frame / 8) * 0.015;
  const textW = wide && !art ? CONTENT_W - 620 : CONTENT_W - 40;
  return (
    <Zone>
      {wide && !art ? <WideOrnament t={t} label={(v.kicker || '').replace(/^第|章$/g, '') || '★'} /> : null}
      {v.kicker ? (
        <Rise>
          <div style={{alignSelf: 'flex-start', display: 'inline-block', background: t.accent2, color: t.onAccent || '#111', fontSize: 44, fontWeight: 900, padding: '10px 28px', borderRadius: 12}}>{v.kicker}</div>
        </Rise>
      ) : null}
      <Rise delay={4}>
        <div style={{maxWidth: textW, fontSize: fitSize(v.heading, wide ? 150 : 120, textW - 60), fontWeight: 900, lineHeight: 1.2, color: t.text, transform: `scale(${pulse})`, transformOrigin: 'left center', textShadow: t.shadow || '0 6px 24px rgba(0,0,0,0.35)'}}>
          <Em text={v.heading} color={t.accent2} />
        </div>
      </Rise>
      {v.sub ? (
        <Rise delay={12}>
          <div style={{fontSize: 52, fontWeight: 700, color: t.accent, lineHeight: 1.4}}><Em text={v.sub} color={t.accent2} /></div>
        </Rise>
      ) : null}
    </Zone>
  );
};

// 横画面の手順: 左から右へカードを並べ、間に ▶
const WideSteps = ({v, t, dur}) => {
  const items = v.items || [];
  const {CONTENT_W} = useLayout();
  return (
    <Zone>
      <Heading text={v.heading} t={t} size={72} />
      <div style={{display: 'flex', alignItems: 'stretch', gap: 18, marginTop: 24}}>
        {items.map((it, i) => (
          <React.Fragment key={i}>
            <Rise delay={stagger(i, items.length, dur)} style={{flex: 1}}>
              <div style={{height: '100%', boxSizing: 'border-box', background: t.card, borderRadius: 28, padding: '40px 28px', borderTop: `12px solid ${t.accent}`, boxShadow: t.shadow, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26}}>
                <div style={{width: 96, height: 96, borderRadius: 48, background: t.accent, color: t.onAccent || '#0b0b18', fontSize: 58, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{i + 1}</div>
                <div style={{fontSize: fitSize(it, 60, (CONTENT_W - 66 * Math.max(0, items.length - 1)) / Math.max(1, items.length) - 80), fontWeight: 800, color: t.text, lineHeight: 1.3, textAlign: 'center'}}><Em text={it} color={t.accent2} /></div>
              </div>
            </Rise>
            {i < items.length - 1 ? (
              <Rise delay={stagger(i, items.length, dur) + 4} style={{alignSelf: 'center'}}>
                <div style={{color: t.accent, fontSize: 48}}>▶</div>
              </Rise>
            ) : null}
          </React.Fragment>
        ))}
      </div>
    </Zone>
  );
};

export const PointsScene = ({v, t, dur, numbered = false}) => {
  const items = v.items || [];
  const {wide, art} = useLayout();
  if (wide && numbered && !art) return <WideSteps v={v} t={t} dur={dur} />;
  // 横画面で3項目以上は2列に並べる（縦に積むと画面からあふれるため）。イラスト付きは1列
  const grid = wide && !art && items.length >= 3;
  return (
    <Zone>
      <Heading text={v.heading} t={t} />
      <div style={grid ? {display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 28, marginTop: 20} : {display: 'flex', flexDirection: 'column', gap: 26, marginTop: 20}}>
        {items.map((it, i) => (
          <Rise key={i} delay={stagger(i, items.length, dur)}>
            <div style={{display: 'flex', alignItems: 'center', gap: 28, background: t.card, borderRadius: 24, padding: '30px 34px', borderLeft: `12px solid ${t.accent}`, boxShadow: t.shadow}}>
              <div style={{minWidth: 72, height: 72, borderRadius: 36, background: t.accent, color: t.onAccent || '#0b0b18', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                {numbered ? i + 1 : '✓'}
              </div>
              <div style={{fontSize: 56, fontWeight: 800, color: t.text, lineHeight: 1.3}}><Em text={it} color={t.accent2} /></div>
            </div>
            {numbered && i < items.length - 1 ? (
              <div style={{textAlign: 'center', color: t.accent, fontSize: 40, lineHeight: 1, marginTop: 8}}>▼</div>
            ) : null}
          </Rise>
        ))}
      </div>
    </Zone>
  );
};

export const NumberScene = ({v, t, dur}) => {
  const frame = useCurrentFrame();
  const raw = String(v.value ?? '');
  const num = Number(raw.replace(/,/g, ''));
  const isNum = raw !== '' && !Number.isNaN(num);
  const decimals = isNum && raw.includes('.') ? raw.split('.')[1].length : 0;
  const prog = interpolate(frame, [4, Math.min(40, dur * 0.5)], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: (x) => 1 - Math.pow(1 - x, 3)});
  const shown = isNum ? (num * prog).toLocaleString('ja-JP', {minimumFractionDigits: decimals, maximumFractionDigits: decimals}) : raw;
  return (
    <Zone>
      <Heading text={v.heading} t={t} size={64} />
      <Rise delay={2}>
        <div style={{display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 12, color: t.accent2, fontWeight: 900}}>
          {v.prefix ? <span style={{fontSize: 80}}>{v.prefix}</span> : null}
          <span style={{fontSize: useLayout().art ? 210 : 260, lineHeight: 1, fontVariantNumeric: 'tabular-nums'}}>{shown}</span>
          {v.unit ? <span style={{fontSize: 100}}>{v.unit}</span> : null}
        </div>
      </Rise>
      {v.label ? (
        <Rise delay={14}>
          <div style={{textAlign: 'center', fontSize: 54, fontWeight: 800, color: t.text, lineHeight: 1.4}}><Em text={v.label} color={t.accent2} /></div>
        </Rise>
      ) : null}
      {v.note ? (
        <Rise delay={20}>
          <div style={{textAlign: 'center', fontSize: 34, color: t.sub}}>{v.note}</div>
        </Rise>
      ) : null}
    </Zone>
  );
};

const Credit = ({v, t}) => {
  const parts = [];
  if (v.ai) parts.push('AI生成画像');
  if (v.credit) parts.push(v.credit);
  const {SAFE} = useLayout();
  if (!parts.length) return null;
  return (
    <div style={{position: 'absolute', right: SAFE.right, top: SAFE.top - 70, background: 'rgba(0,0,0,0.55)', color: '#fff', fontSize: 28, padding: '6px 16px', borderRadius: 8}}>
      {parts.join('｜')}
    </div>
  );
};

export const MediaScene = ({v, t, dur, video = false}) => {
  const frame = useCurrentFrame();
  const p = frame / Math.max(dur, 1);
  const kb = v.kenburns || 'in';
  const scale = kb === 'out' ? 1.18 - 0.15 * p : 1.03 + 0.15 * p;
  const tx = kb === 'left' ? 40 - 80 * p : kb === 'right' ? -40 + 80 * p : 0;
  const fit = v.fit || 'cover';
  const style = {width: '100%', height: '100%', objectFit: fit, transform: video ? undefined : `scale(${scale}) translateX(${tx}px)`};
  const {SAFE, CONTENT_W, W, H, wide} = useLayout();
  const zoneH = SAFE.contentBottom - SAFE.top;
  const headH = wide ? 130 : 200;
  const frameBox = v.layout === 'full'
    ? {left: 0, top: 0, width: W, height: H, borderRadius: 0}
    : {left: SAFE.left, top: v.heading ? SAFE.top + headH : SAFE.top + 20, width: CONTENT_W, height: v.heading ? zoneH - headH - 30 : zoneH - 50, borderRadius: 28};
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', overflow: 'hidden', background: '#000', boxShadow: '0 20px 60px rgba(0,0,0,0.45)', ...frameBox}}>
        {v.src ? (video ? <OffthreadVideo src={staticFile(v.src)} muted style={style} /> : <Img src={staticFile(v.src)} style={style} />) : (
          <div style={{color: '#fff', fontSize: 48, display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%'}}>素材なし</div>
        )}
      </div>
      {v.heading ? (
        <div style={{position: 'absolute', left: SAFE.left, top: SAFE.top, width: CONTENT_W}}>
          <Heading text={v.heading} t={t} size={64} />
        </div>
      ) : null}
      <Credit v={v} t={t} />
    </AbsoluteFill>
  );
};

export const QuoteScene = ({v, t}) => (
  <Zone>
    <Rise>
      <div style={{fontSize: 220, lineHeight: 0.6, color: t.accent, fontWeight: 900}}>“</div>
    </Rise>
    <Rise delay={4}>
      <div style={{fontSize: 66, fontWeight: 800, color: t.text, lineHeight: 1.45}}><Em text={v.text} color={t.accent2} /></div>
    </Rise>
    {v.by ? (
      <Rise delay={14}>
        <div style={{fontSize: 40, color: t.sub, textAlign: 'right'}}>— {v.by}</div>
      </Rise>
    ) : null}
  </Zone>
);

export const CompareScene = ({v, t, dur}) => {
  const {wide} = useLayout();
  const col = (side, color, delay) => (
    <Rise delay={delay} style={{flex: 1}}>
      <div style={{background: t.card, borderRadius: 24, padding: wide ? '32px 44px' : 28, borderTop: `14px solid ${color}`, height: '100%'}}>
        <div style={{fontSize: wide ? 60 : 52, fontWeight: 900, color, marginBottom: 20, textAlign: 'center'}}>{side?.label}</div>
        {(side?.items || []).map((it, i) => (
          <div key={i} style={{fontSize: wide ? 52 : 42, fontWeight: 700, color: t.text, lineHeight: 1.35, padding: '14px 0', borderBottom: '2px dashed rgba(127,127,127,0.35)'}}><Em text={it} color={t.accent2} /></div>
        ))}
      </div>
    </Rise>
  );
  return (
    <Zone>
      <Heading text={v.heading} t={t} size={64} />
      <div style={{display: 'flex', gap: 24, alignItems: 'stretch'}}>
        {col(v.left, t.accent, 6)}
        <div style={{alignSelf: 'center', fontSize: 48, fontWeight: 900, color: t.sub}}>vs</div>
        {col(v.right, t.accent2, Math.round(dur * 0.3))}
      </div>
    </Zone>
  );
};

export const EndingScene = ({v, t}) => {
  const frame = useCurrentFrame();
  const {CONTENT_W, wide} = useLayout();
  const bounce = Math.abs(Math.sin(frame / 7)) * 14;
  return (
    <Zone>
      <Rise>
        <div style={{fontSize: fitSize(v.heading || 'まとめ', wide ? 110 : 92, CONTENT_W - 20), fontWeight: 900, color: t.text, lineHeight: 1.25, textAlign: 'center'}}><Em text={v.heading || 'まとめ'} color={t.accent2} /></div>
      </Rise>
      {v.sub ? (
        <Rise delay={8}>
          <div style={{fontSize: 50, fontWeight: 700, color: t.sub, lineHeight: 1.45, textAlign: 'center'}}><Em text={v.sub} color={t.accent2} /></div>
        </Rise>
      ) : null}
      {v.cta ? (
        <Rise delay={16} style={{alignSelf: 'center'}}>
          <div style={{marginTop: 30, background: t.ctaBg || t.accent, color: t.onAccent || '#0b0b18', fontSize: 54, fontWeight: 900, padding: '24px 48px', borderRadius: 60, boxShadow: t.shadow, transform: `translateY(${-bounce}px)`}}>
            {v.cta}
          </div>
        </Rise>
      ) : null}
    </Zone>
  );
};

export const SCENES = {
  title: TitleScene,
  points: PointsScene,
  steps: (p) => <PointsScene {...p} numbered />,
  number: NumberScene,
  image: MediaScene,
  video: (p) => <MediaScene {...p} video />,
  quote: QuoteScene,
  compare: CompareScene,
  ending: EndingScene,
};
