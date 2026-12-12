import React from 'react';
import {AbsoluteFill, Freeze, Img, staticFile} from 'remotion';
import {Art} from './Art.jsx';
import {THEMES, FONT} from './theme.js';
import {fitSize} from './scenes.jsx';

// YouTube サムネイル（1280×720）。shot-script.json の "thumbnail" で中身を決める
//   {"badge": "第1章", "heading": "自治体仕様書\nとは？", "hook": "書いていないことは頼めない", "points": ["説明責任", ...], "mark": "1"}
export const Thumbnail = ({theme = 'navy', series = '', thumb = {}}) => {
  if (thumb.layout === 'bold') return <ThumbnailBold thumb={thumb} />;
  if (thumb.layout === 'series') return <ThumbnailSeries thumb={thumb} />;
  if (thumb.layout === 'pro') return <ThumbnailPro thumb={thumb} />;
  if (thumb.layout === 'illust') return <ThumbnailIllust series={series} thumb={thumb} />;
  const t = THEMES[theme] || THEMES.navy;
  const points = (thumb.points || []).slice(0, 3);
  const headW = 760;
  return (
    <AbsoluteFill style={{fontFamily: FONT, color: t.text, background: `linear-gradient(135deg, ${t.bg1} 0%, ${t.bg2} 100%)`, overflow: 'hidden'}}>
      {/* 光のにじみ */}
      <div style={{position: 'absolute', width: 700, height: 700, borderRadius: '50%', background: t.accent, opacity: 0.18, filter: 'blur(110px)', right: -160, top: -200}} />
      <div style={{position: 'absolute', width: 520, height: 520, borderRadius: '50%', background: t.accent2, opacity: 0.12, filter: 'blur(110px)', left: -160, bottom: -220}} />
      {/* 右側の大きなリングと番号 */}
      <div style={{position: 'absolute', right: 60, top: 120, width: 400, height: 400}}>
        <div style={{position: 'absolute', inset: 0, borderRadius: '50%', border: `26px solid ${t.accent}`, borderRightColor: 'transparent', borderBottomColor: t.accent2, transform: 'rotate(-20deg)'}} />
        <div style={{position: 'absolute', inset: 58, borderRadius: '50%', border: `6px dashed ${t.sub}`, opacity: 0.4}} />
        <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', lineHeight: 1}}>
          <div style={{fontSize: 46, fontWeight: 900, color: t.sub}}>CHAPTER</div>
          <div style={{fontSize: 200, fontWeight: 900, color: t.text, textShadow: '0 10px 30px rgba(0,0,0,0.45)'}}>{thumb.mark}</div>
        </div>
      </div>
      {/* 左上のシリーズ名 */}
      <div style={{position: 'absolute', left: 64, top: 34, display: 'flex', alignItems: 'center', gap: 14}}>
        <div style={{width: 12, height: 40, background: t.accent, borderRadius: 4}} />
        <div style={{fontSize: 36, fontWeight: 900, color: t.sub, letterSpacing: 2}}>{series}</div>
      </div>
      {/* 見出し */}
      <div style={{position: 'absolute', left: 64, top: 104, width: headW, display: 'flex', flexDirection: 'column', gap: 18, alignItems: 'flex-start'}}>
        {thumb.badge ? <div style={{background: t.accent2, color: '#111', fontSize: 44, fontWeight: 900, padding: '6px 24px', borderRadius: 12}}>{thumb.badge}</div> : null}
        <div style={{fontSize: fitSize(thumb.heading, 112, headW), fontWeight: 900, lineHeight: 1.12, whiteSpace: 'pre-line', textShadow: '0 8px 0 rgba(0,0,0,0.35)'}}>{thumb.heading}</div>
      </div>
      {/* つかみ（赤帯） */}
      {thumb.hook ? (
        <div style={{position: 'absolute', left: 0, bottom: points.length ? 120 : 60, background: '#e8323c', color: '#fff', fontSize: fitSize(thumb.hook, 64, 1060), fontWeight: 900, padding: '14px 48px 14px 64px', borderRadius: '0 18px 18px 0', boxShadow: '0 10px 30px rgba(0,0,0,0.4)', transform: 'rotate(-1.5deg)', transformOrigin: 'left'}}>
          {thumb.hook}
        </div>
      ) : null}
      {/* 下の要点チップ */}
      {points.length ? (
        <div style={{position: 'absolute', left: 64, bottom: 34, display: 'flex', gap: 16}}>
          {points.map((p, i) => (
            <div key={i} style={{background: 'rgba(255,255,255,0.14)', border: `3px solid ${t.accent}`, color: t.text, fontSize: 34, fontWeight: 900, padding: '6px 22px', borderRadius: 40}}>✓ {p}</div>
          ))}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// クリックされやすい型（チャンネル既存サムネと同じ構成）: 左上ラベル＋特大2行コピー（白＋黄）＋右に書類と赤スタンプ＋下帯
//   "thumbnail": {"layout": "bold", "label": "自治体の仕様書の書き方 第1章", "line1": "書いてないことは", "line2": "頼めない！",
//                 "strip": "仕様書の3つの役割と民間との違い", "doc": "仕様書", "stamp": "記載なし", "photo": "assets/me.png"(任意)}
const Outline = (color, w) => [...Array(36)].map((_, i) => {
  const a = (i / 36) * Math.PI * 2;
  return `${(Math.cos(a) * w).toFixed(1)}px ${(Math.sin(a) * w).toFixed(1)}px 0 ${color}`;
}).join(',');

const DocStamp = ({doc = '仕様書', stamp = 'NG'}) => (
  <div style={{position: 'absolute', right: 70, top: 120, width: 360, height: 460, transform: 'rotate(6deg)'}}>
    <div style={{position: 'absolute', inset: 0, background: '#ffffff', borderRadius: 18, boxShadow: '0 24px 60px rgba(0,0,0,0.55)', padding: '34px 34px', boxSizing: 'border-box'}}>
      <div style={{fontSize: 46, fontWeight: 900, color: '#13306b', textAlign: 'center', letterSpacing: 6, borderBottom: '5px solid #13306b', paddingBottom: 10}}>{doc}</div>
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <div key={i} style={{height: 14, borderRadius: 7, background: '#d6dcea', marginTop: 26, width: i % 3 === 2 ? '62%' : '100%'}} />
      ))}
    </div>
    <div style={{position: 'absolute', left: -40, top: 190, transform: 'rotate(-18deg)', border: '12px solid #e8323c', color: '#e8323c', borderRadius: 18, padding: '6px 22px', fontSize: 76, fontWeight: 900, background: 'rgba(255,255,255,0.92)', whiteSpace: 'nowrap', boxShadow: '0 10px 30px rgba(0,0,0,0.35)'}}>{stamp}</div>
  </div>
);

export const ThumbnailBold = ({thumb = {}}) => {
  const W = thumb.photo ? 760 : 820;
  // 太字の半角英字は fitSize の見積もり(0.55em)より幅を取るので、半角1字を0.75字で数えて縮める
  const fit = (t, max) => { const n = [...String(t || '')].reduce((a, c) => a + (/[\x20-\x7e]/.test(c) ? 0.75 : 1), 0); return Math.min(max, Math.floor((W - 40) / Math.max(1, n))); };
  const s1 = fit(thumb.line1, 150);
  const s2 = fit(thumb.line2, 210);
  return (
    <AbsoluteFill style={{fontFamily: FONT, background: 'radial-gradient(circle at 75% 40%, #1f4f9c 0%, #0b1a3a 70%)', overflow: 'hidden'}}>
      {/* 放射状の光 */}
      <div style={{position: 'absolute', right: -200, top: -200, width: 900, height: 900, borderRadius: '50%', background: 'repeating-conic-gradient(rgba(255,255,255,0.07) 0deg 8deg, transparent 8deg 20deg)'}} />
      {thumb.photo ? (
        <Img src={staticFile(thumb.photo)} style={{position: 'absolute', right: 0, bottom: 96, height: 600, objectFit: 'contain'}} />
      ) : (
        <DocStamp doc={thumb.doc} stamp={thumb.stamp} />
      )}
      {thumb.label ? (
        <div style={{position: 'absolute', left: 40, top: 34, background: '#13306b', border: '4px solid #38d0ff', color: '#fff', fontSize: 38, fontWeight: 900, padding: '6px 22px', borderRadius: 10}}>{thumb.label}</div>
      ) : null}
      <div style={{position: 'absolute', left: 40, top: 112, bottom: thumb.strip ? 96 : 0, width: W, lineHeight: 1.08, fontWeight: 900, whiteSpace: 'nowrap', display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
        <div style={{fontSize: s1, color: '#ffffff', textShadow: `${Outline('#0b1a3a', 9)}, 0 14px 24px rgba(0,0,0,0.6)`}}>{thumb.line1}</div>
        <div style={{fontSize: s2, marginTop: 4, color: '#ffd23f', textShadow: `${Outline('#7a1010', 11)}, ${Outline('#ffffff', 16)}, 0 16px 26px rgba(0,0,0,0.6)`}}>{thumb.line2}</div>
      </div>
      {thumb.strip ? (
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 96, background: 'linear-gradient(90deg, #e8323c, #b5121b)', display: 'flex', alignItems: 'center', paddingLeft: 40, color: '#fff', fontSize: fitSize(thumb.strip, 54, 1200), fontWeight: 900, letterSpacing: 1}}>{thumb.strip}</div>
      ) : null}
    </AbsoluteFill>
  );
};

// シリーズ型（人物入り）: 上にシリーズ帯／左に章バッジ・特大見出し・赤帯のつかみ・要点チップ／右に人物写真（左端をフェードして背景になじませる）
//   "thumbnail": {"layout": "series", "band": "自治体の仕様書の書き方シリーズ", "badge": "第1章", "heading": "自治体仕様書\nとは？",
//                 "hook": "書いていないことは、頼めない", "points": ["説明責任", "公正な競争", "履行の確保"], "photo": "assets/author.jpg"}
export const ThumbnailSeries = ({thumb = {}}) => {
  const L = 760; // 左の文字の列の幅（右は人物）
  // 縁取りの分だけ実際の幅は広がるので余裕をとる。改行は \n の位置だけ（自動で折り返さない）
  const headSize = fitSize(thumb.heading, 118, L - 130);
  const points = (thumb.points || []).slice(0, 3);
  return (
    <AbsoluteFill style={{fontFamily: FONT, background: 'linear-gradient(120deg, #081430 0%, #0f2a5e 55%, #163d82 100%)', overflow: 'hidden'}}>
      {/* 人物の後ろの光 */}
      <div style={{position: 'absolute', right: 40, top: 60, width: 640, height: 640, borderRadius: '50%', background: 'radial-gradient(circle, rgba(56,208,255,0.45) 0%, rgba(56,208,255,0) 70%)'}} />
      {thumb.art === 'spec' ? <SpecArt style={{position: 'absolute', right: 6, top: 118, width: 440, height: 550}} /> : null}
      {thumb.photo && !thumb.art ? (
        <Img src={staticFile(thumb.photo)} style={{position: 'absolute', right: thumb.photoRight ?? -40, top: thumb.photoTop ?? 50, height: thumb.photoHeight ?? 760, objectFit: 'cover',
          // 左端と上端をフェード（photoHeight/photoTop/photoRight で大きさと位置を調整。正方形のイラストは 580/140/0 前後）
          WebkitMaskImage: 'linear-gradient(to right, transparent 0%, #000 30%), linear-gradient(to bottom, transparent 0%, #000 18%)', WebkitMaskComposite: 'source-in',
          maskImage: 'linear-gradient(to right, transparent 0%, #000 30%), linear-gradient(to bottom, transparent 0%, #000 18%)', maskComposite: 'intersect'}} />
      ) : null}
      {/* 写真の右端・上端を暗くして、背景の照明などに目が行かないようにする */}
      {thumb.photo && !thumb.art ? <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(to right, rgba(8,20,48,0) 70%, rgba(8,20,48,0.75) 100%), linear-gradient(to bottom, rgba(8,20,48,0.5) 0%, rgba(8,20,48,0) 25%)'}} /> : null}
      {/* 上のシリーズ帯 */}
      {thumb.band ? (
        <div style={{position: 'absolute', left: 0, top: 0, height: 78, paddingLeft: 40, paddingRight: 70, display: 'flex', alignItems: 'center', gap: 16,
          background: 'linear-gradient(90deg, #38d0ff, #1aa7e0)', clipPath: 'polygon(0 0, 100% 0, calc(100% - 40px) 100%, 0 100%)', boxShadow: '0 6px 20px rgba(0,0,0,0.35)'}}>
          <div style={{width: 12, height: 44, background: '#0b1a3a', borderRadius: 4}} />
          <div style={{fontSize: 42, fontWeight: 900, color: '#0b1a3a', letterSpacing: 2, whiteSpace: 'nowrap'}}>{thumb.band}</div>
        </div>
      ) : null}
      {/* 章バッジと見出し */}
      <div style={{position: 'absolute', left: 48, top: 112, width: L - 48, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 14}}>
        {thumb.badge ? (
          <div style={{background: '#ffd23f', color: '#111', fontSize: 46, fontWeight: 900, padding: '4px 26px', borderRadius: 12, boxShadow: '0 6px 16px rgba(0,0,0,0.35)'}}>{thumb.badge}</div>
        ) : null}
        <div style={{fontSize: headSize, fontWeight: 900, lineHeight: 1.1, color: '#fff', whiteSpace: 'pre', textShadow: `${Outline('#06102a', 8)}, 0 12px 24px rgba(0,0,0,0.55)`}}>{thumb.heading}</div>
      </div>
      {/* つかみの赤帯（見出しの下。人物の顔にはかからない高さ） */}
      {thumb.hook ? (
        <div style={{position: 'absolute', left: 0, top: 478, maxWidth: 860, background: 'linear-gradient(90deg, #e8323c, #c4161f)', color: '#fff',
          fontSize: fitSize(thumb.hook, 58, 760), fontWeight: 900, padding: '12px 44px 12px 48px', borderRadius: '0 16px 16px 0', whiteSpace: 'nowrap',
          boxShadow: '0 10px 26px rgba(0,0,0,0.45)', textShadow: '0 3px 0 rgba(0,0,0,0.35)'}}>
          {thumb.hook}
        </div>
      ) : null}
      {/* 要点チップ */}
      {points.length ? (
        <div style={{position: 'absolute', left: 48, top: 612, display: 'flex', gap: 14}}>
          {points.map((p, i) => (
            <div key={i} style={{background: 'rgba(8,20,48,0.85)', border: '3px solid #38d0ff', color: '#fff', fontSize: 32, fontWeight: 900, padding: '6px 20px', borderRadius: 40, whiteSpace: 'nowrap'}}>
              <span style={{color: '#38d0ff'}}>✓</span> {p}
            </div>
          ))}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// 「自治体の仕様書」のイラスト（市役所＋チェックリストの仕様書＋鉛筆）。SVGなので拡大してもぼけない
//   series 型で "art": "spec" を指定すると、人物写真の代わりに右側へ描く
export const SpecArt = ({style}) => (
  <svg viewBox="0 0 480 600" style={style}>
    <defs>
      <linearGradient id="hall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f4f7fd" /><stop offset="1" stopColor="#c9d5ec" /></linearGradient>
      <linearGradient id="roof" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#b8c6e2" /></linearGradient>
      <filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="14" stdDeviation="14" floodColor="#000" floodOpacity="0.45" /></filter>
    </defs>
    {/* 市役所 */}
    <g filter="url(#sh)">
      <rect x="226" y="40" width="5" height="70" fill="#dfe6f3" />
      <path d="M231 42 L285 56 L231 70 Z" fill="#38d0ff" />
      <rect x="190" y="110" width="100" height="90" rx="6" fill="url(#hall)" />
      <circle cx="240" cy="152" r="26" fill="#13306b" /><circle cx="240" cy="152" r="21" fill="#ffffff" />
      <path d="M240 152 L240 136 M240 152 L251 158" stroke="#13306b" strokeWidth="4" strokeLinecap="round" />
      <path d="M20 270 L240 182 L460 270 Z" fill="url(#roof)" />
      <rect x="20" y="268" width="440" height="16" fill="#9fb1d6" />
      <rect x="40" y="284" width="400" height="230" fill="url(#hall)" />
      {[70, 140, 210, 280, 350].map((x) => <rect key={x} x={x} y="300" width="34" height="200" rx="4" fill="#ffffff" stroke="#b8c6e2" strokeWidth="3" />)}
      <rect x="10" y="510" width="460" height="22" rx="4" fill="#9fb1d6" />
      <rect x="0" y="530" width="480" height="22" rx="4" fill="#7f93bf" />
    </g>
    {/* 仕様書（チェックリスト） */}
    <g transform="rotate(-7 250 420)" filter="url(#sh)">
      <rect x="120" y="250" width="270" height="340" rx="16" fill="#ffffff" />
      <rect x="120" y="250" width="270" height="70" rx="16" fill="#13306b" />
      <rect x="120" y="300" width="270" height="20" fill="#13306b" />
      <text x="255" y="300" textAnchor="middle" fontSize="44" fontWeight="900" fill="#ffffff" fontFamily='"Noto Sans JP Bundled","Noto Sans JP","Yu Gothic",sans-serif' letterSpacing="6">仕様書</text>
      {[0, 1, 2, 3].map((i) => (
        <g key={i} transform={`translate(146 ${350 + i * 56})`}>
          <rect width="34" height="34" rx="7" fill="#e7f8ff" stroke="#38d0ff" strokeWidth="4" />
          <path d="M7 17 L15 26 L29 8" stroke="#13a0d8" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="50" y="8" width={i % 2 ? 130 : 170} height="16" rx="8" fill="#cfd8ea" />
        </g>
      ))}
    </g>
    {/* 鉛筆 */}
    <g transform="rotate(38 400 470)" filter="url(#sh)">
      <rect x="380" y="330" width="40" height="190" rx="6" fill="#ffd23f" />
      <rect x="380" y="330" width="40" height="26" rx="6" fill="#e8323c" />
      <rect x="380" y="352" width="40" height="10" fill="#c9d5ec" />
      <path d="M380 520 L420 520 L400 566 Z" fill="#f3d2a2" />
      <path d="M393 550 L407 550 L400 566 Z" fill="#333" />
    </g>
  </svg>
);

// ショート用の縦型サムネ（1080×1920）。series 型と同じ中身を縦に積む。
// 下の約 1/4 はショートの一覧で題名などが重なるので、大事な文字は上 3/4 に置く
//   "shortsThumbnail": {"band": ..., "badge": ..., "heading": ..., "hook": ..., "points": [...], "art": "spec"}
export const ThumbnailVertical = ({thumb = {}}) => {
  if (thumb.layout === 'pro') return <ThumbnailProVertical thumb={thumb} />;
  const W = 1080;
  const headSize = fitSize(thumb.heading, 168, W - 160);
  const points = (thumb.points || []).slice(0, 3);
  return (
    <AbsoluteFill style={{fontFamily: FONT, background: 'linear-gradient(170deg, #081430 0%, #0f2a5e 55%, #163d82 100%)', overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 190, top: 730, width: 700, height: 700, borderRadius: '50%', background: 'radial-gradient(circle, rgba(56,208,255,0.42) 0%, rgba(56,208,255,0) 70%)'}} />
      {thumb.band ? (
        <div style={{position: 'absolute', left: 0, top: 150, height: 96, paddingLeft: 56, paddingRight: 80, display: 'flex', alignItems: 'center', gap: 18,
          background: 'linear-gradient(90deg, #38d0ff, #1aa7e0)', clipPath: 'polygon(0 0, 100% 0, calc(100% - 46px) 100%, 0 100%)', boxShadow: '0 6px 20px rgba(0,0,0,0.35)'}}>
          <div style={{width: 14, height: 54, background: '#0b1a3a', borderRadius: 4}} />
          <div style={{fontSize: 50, fontWeight: 900, color: '#0b1a3a', letterSpacing: 2, whiteSpace: 'nowrap'}}>{thumb.band}</div>
        </div>
      ) : null}
      <div style={{position: 'absolute', left: 0, right: 0, top: 300, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22}}>
        {thumb.badge ? <div style={{background: '#ffd23f', color: '#111', fontSize: 64, fontWeight: 900, padding: '6px 40px', borderRadius: 16, boxShadow: '0 6px 16px rgba(0,0,0,0.35)'}}>{thumb.badge}</div> : null}
        <div style={{fontSize: headSize, fontWeight: 900, lineHeight: 1.1, color: '#fff', whiteSpace: 'pre', textAlign: 'center', textShadow: `${Outline('#06102a', 10)}, 0 14px 28px rgba(0,0,0,0.55)`}}>{thumb.heading}</div>
      </div>
      {thumb.art === 'spec' ? <SpecArt style={{position: 'absolute', left: 300, top: 780, width: 480, height: 600}} /> : null}
      {thumb.hook ? (
        <div style={{position: 'absolute', left: 40, right: 40, top: 1405, display: 'flex', justifyContent: 'center'}}>
          <div style={{background: 'linear-gradient(90deg, #e8323c, #c4161f)', color: '#fff', fontSize: fitSize(thumb.hook, 76, W - 180), fontWeight: 900, padding: '18px 44px', borderRadius: 20,
            whiteSpace: 'nowrap', boxShadow: '0 12px 30px rgba(0,0,0,0.5)', textShadow: '0 3px 0 rgba(0,0,0,0.35)'}}>{thumb.hook}</div>
        </div>
      ) : null}
      {points.length ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: 1555, display: 'flex', justifyContent: 'center', gap: 16}}>
          {points.map((p, i) => (
            <div key={i} style={{background: 'rgba(8,20,48,0.88)', border: '4px solid #38d0ff', color: '#fff', fontSize: 40, fontWeight: 900, padding: '8px 24px', borderRadius: 44, whiteSpace: 'nowrap'}}>
              <span style={{color: '#38d0ff'}}>✓</span> {p}
            </div>
          ))}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// 解説型（青い光の筋の背景＋特大見出し＋小見出しライン＋チップ列＋右に傾いた書類＋オレンジの「◯分で解説」バッジ）
//   文字の中の [ ] で囲んだ部分は黄色（書類の中ではオレンジの帯）になる
//   "thumbnail": {"layout": "pro", "tags": ["自治体職員向け", "第1章"], "heading": "自治体の\n[仕様書]とは？",
//     "sub": "3つの役割・[民間との違い]・必ず書く5項目", "chips": ["説明責任", ...], "badge": ["1分半", "で解説"],
//     "doc": ["○○業務委託 仕様書", "1 目的", "2 業務の範囲 [一式]", ...]}
const segs = (s) => String(s || '').split(/(\[[^\]]*\])/).filter(Boolean).map((p) => (p.startsWith('[') ? {hl: true, t: p.slice(1, -1)} : {hl: false, t: p}));
const plain = (s) => String(s || '').replace(/[[\]]/g, '');
const ems = (s) => [...plain(s)].reduce((a, c) => a + (/[\x20-\x7e]/.test(c) ? 0.6 : 1), 0);
const Hl = ({text, color = '#ffd23f'}) => segs(text).map((p, i) => <span key={i} style={p.hl ? {color} : null}>{p.t}</span>);

export const ThumbnailPro = ({thumb = {}}) => {
  const headW = 820;
  const lines = String(thumb.heading || '').split('\n');
  const headSize = Math.min(132, ...lines.map((l) => Math.floor(headW / Math.max(1, ems(l)))));
  const subSize = Math.min(46, Math.floor(820 / Math.max(1, ems(thumb.sub))));
  const chips = thumb.chips || [];
  const chipFont = Math.min(40, Math.floor((860 - chips.length * 52) / Math.max(1, chips.reduce((a, c) => a + ems(c), 0))));
  const badge = thumb.badge || [];
  const streak = (left, top, w, h, op, blur) => (
    <div style={{position: 'absolute', left, top, width: w, height: h, transform: 'rotate(-28deg)', transformOrigin: 'left top', borderRadius: h,
      background: `linear-gradient(90deg, rgba(120,210,255,0) 0%, rgba(150,225,255,${op}) 40%, rgba(255,255,255,${op}) 55%, rgba(120,210,255,0) 100%)`, filter: `blur(${blur}px)`,
      boxShadow: `0 0 ${18 + h}px ${4 + h / 3}px rgba(60,170,255,${op * 0.7})`}} />
  );
  return (
    <AbsoluteFill style={{fontFamily: FONT, overflow: 'hidden', background: 'linear-gradient(115deg, #06123f 0%, #0b2a8a 45%, #1653d6 75%, #0a2c8f 100%)'}}>
      {streak(-200, 560, 1900, 34, 0.7, 8)}
      {streak(-100, 760, 1900, 12, 1, 1)}
      {streak(150, 930, 1900, 54, 0.5, 16)}
      {streak(420, 860, 1700, 7, 1, 0)}
      {streak(-300, 360, 1400, 10, 0.75, 2)}
      {streak(620, 1160, 1500, 22, 0.8, 4)}
      {streak(860, 1000, 1200, 5, 1, 0)}
      {streak(-400, 200, 1100, 6, 0.6, 1)}
      {[[-150, 640, 1800, 5], [300, 980, 1600, 8], [-350, 470, 1500, 3], [700, 1180, 1300, 4]].map(([l, t2, w, h], i) => (
        <div key={'n' + i} style={{position: 'absolute', left: l, top: t2, width: w, height: h, borderRadius: h, transform: 'rotate(-28deg)', transformOrigin: 'left top',
          background: 'linear-gradient(90deg, rgba(56,200,255,0) 0%, #7fe3ff 35%, #ffffff 55%, #7fe3ff 75%, rgba(56,200,255,0) 100%)', boxShadow: '0 0 24px 6px rgba(40,170,255,0.85), 0 0 60px 18px rgba(30,120,255,0.45)'}} />
      ))}
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 30% 42%, rgba(4,14,52,0.72) 0%, rgba(4,14,52,0) 58%)'}} />
      {/* 左上のタグ */}
      <div style={{position: 'absolute', left: 52, top: 38, display: 'flex', gap: 16}}>
        {(thumb.tags || []).map((t, i) => (
          <div key={i} style={{background: i ? '#ffd23f' : '#ffffff', color: '#0b1a3a', fontSize: 30, fontWeight: 900, padding: '8px 22px', borderRadius: 14, boxShadow: '0 6px 16px rgba(0,0,0,0.35)', whiteSpace: 'nowrap'}}>{t}</div>
        ))}
      </div>
      {/* 見出し */}
      <div style={{position: 'absolute', left: 46, top: 112, width: headW + 40, fontSize: headSize, fontWeight: 900, lineHeight: 1.12, color: '#fff', whiteSpace: 'pre',
        textShadow: `${Outline('#04103a', 9)}, 0 14px 26px rgba(0,0,0,0.55)`}}>
        {lines.map((l, i) => <div key={i}><Hl text={l} /></div>)}
      </div>
      {/* 小見出し（上下に金色の光るライン） */}
      {thumb.sub ? (
        <div style={{position: 'absolute', left: 40, top: 432, width: 880}}>
          <div style={{height: 4, background: 'linear-gradient(90deg, rgba(255,200,40,0) 0%, #ffd23f 30%, #fff3b0 50%, #ffd23f 70%, rgba(255,200,40,0) 100%)', boxShadow: '0 0 18px #ffc400'}} />
          <div style={{padding: '14px 10px', fontSize: subSize, fontWeight: 900, color: '#fff', whiteSpace: 'nowrap', textShadow: `${Outline('#04103a', 5)}`}}><Hl text={thumb.sub} /></div>
          <div style={{height: 4, background: 'linear-gradient(90deg, rgba(255,200,40,0) 0%, #ffd23f 30%, #fff3b0 50%, #ffd23f 70%, rgba(255,200,40,0) 100%)', boxShadow: '0 0 18px #ffc400'}} />
        </div>
      ) : null}
      {/* チップ列 */}
      <div style={{position: 'absolute', left: 50, top: 600, display: 'flex', gap: 14}}>
        {chips.map((c, i) => (
          <div key={i} style={{background: '#fff', color: '#0b1a3a', fontSize: chipFont, fontWeight: 900, padding: '10px 18px', borderRadius: 14, boxShadow: '0 6px 16px rgba(0,0,0,0.4)', whiteSpace: 'nowrap'}}>{c}</div>
        ))}
      </div>
      {/* 右の書類 */}
      {thumb.doc ? (
        <div style={{position: 'absolute', right: 34, top: 176, width: 350, height: 470, background: '#fff', borderRadius: 18, transform: 'rotate(4deg)', boxShadow: '0 24px 50px rgba(0,0,0,0.5)',
          padding: '64px 28px 30px', display: 'flex', flexDirection: 'column', gap: 14, color: '#0b1a3a', fontWeight: 800}}>
          {thumb.doc.map((l, i) => (
            <div key={i} style={{fontSize: i === 0 ? 27 : 23, fontWeight: i === 0 ? 900 : 800, textAlign: i === 0 ? 'center' : 'left', lineHeight: 1.35, whiteSpace: 'nowrap', overflow: 'hidden',
              borderBottom: i === 0 ? '3px solid #0b1a3a' : 'none', paddingBottom: i === 0 ? 10 : 0}}>
              {segs(l).map((p, j) => p.hl ? <span key={j} style={{background: '#f28a1c', color: '#fff', padding: '1px 10px', borderRadius: 8}}>{p.t}</span> : <span key={j}>{p.t}</span>)}
            </div>
          ))}
        </div>
      ) : null}
      {/* オレンジのバッジと集中線 */}
      {badge.length ? (
        <>
          {[[-62, 0, -38], [-70, 40, -12], [-56, 82, 14]].map(([x, y, r], i) => (
            <div key={i} style={{position: 'absolute', right: 212 - x * 0.1, top: 52 + y, width: 54, height: 12, borderRadius: 6, background: '#ffd23f', transform: `rotate(${r}deg)`}} />
          ))}
          <div style={{position: 'absolute', right: 24, top: 22, width: 168, height: 168, borderRadius: '50%', background: 'radial-gradient(circle at 35% 30%, #ffa53d, #ee7a10)', border: '6px solid #fff',
            boxShadow: '0 12px 28px rgba(0,0,0,0.45)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 900, lineHeight: 1.05}}>
            <div style={{fontSize: [...badge[0]].length > 2 ? 46 : 60}}>{badge[0]}</div>
            {badge[1] ? <div style={{fontSize: 30}}>{badge[1]}</div> : null}
          </div>
        </>
      ) : null}
    </AbsoluteFill>
  );
};

// 解説型の縦（ショート用 1080×1920）。中身は ThumbnailPro と同じ。下 1/4 は題名が重なるので空ける
export const ThumbnailProVertical = ({thumb = {}}) => {
  const W = 1080;
  const lines = String(thumb.heading || '').split('\n');
  const headSize = Math.min(150, ...lines.map((l) => Math.floor((W - 110) / Math.max(1, ems(l)))));
  const subSize = Math.min(54, Math.floor((W - 120) / Math.max(1, ems(thumb.sub))));
  const chips = thumb.chips || [];
  const badge = thumb.badge || [];
  const gold = {height: 5, background: 'linear-gradient(90deg, rgba(255,200,40,0) 0%, #ffd23f 25%, #fff3b0 50%, #ffd23f 75%, rgba(255,200,40,0) 100%)', boxShadow: '0 0 20px #ffc400'};
  const line = (l, t2, w, h, neon) => (
    <div style={{position: 'absolute', left: l, top: t2, width: w, height: h, borderRadius: h, transform: 'rotate(-34deg)', transformOrigin: 'left top',
      background: 'linear-gradient(90deg, rgba(56,200,255,0) 0%, #7fe3ff 35%, #ffffff 55%, #7fe3ff 75%, rgba(56,200,255,0) 100%)',
      boxShadow: neon ? '0 0 26px 7px rgba(40,170,255,0.85), 0 0 70px 20px rgba(30,120,255,0.45)' : '0 0 14px 3px rgba(40,170,255,0.5)', opacity: neon ? 1 : 0.6}} />
  );
  return (
    <AbsoluteFill style={{fontFamily: FONT, overflow: 'hidden', background: 'linear-gradient(160deg, #06123f 0%, #0b2a8a 45%, #1653d6 75%, #0a2c8f 100%)'}}>
      {line(-300, 900, 2200, 7, true)}{line(-200, 1500, 2200, 12, true)}{line(-500, 640, 1800, 4, false)}{line(100, 1900, 2000, 6, true)}{line(-600, 1250, 2000, 5, false)}
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 32%, rgba(4,14,52,0.7) 0%, rgba(4,14,52,0) 55%)'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 150, display: 'flex', justifyContent: 'center', gap: 18}}>
        {(thumb.tags || []).map((t, i) => (
          <div key={i} style={{background: i ? '#ffd23f' : '#fff', color: '#0b1a3a', fontSize: 40, fontWeight: 900, padding: '10px 28px', borderRadius: 16, boxShadow: '0 6px 16px rgba(0,0,0,0.35)', whiteSpace: 'nowrap'}}>{t}</div>
        ))}
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 270, textAlign: 'center', fontSize: headSize, fontWeight: 900, lineHeight: 1.12, color: '#fff', whiteSpace: 'pre',
        textShadow: `${Outline('#04103a', 10)}, 0 14px 28px rgba(0,0,0,0.55)`}}>
        {lines.map((l, i) => <div key={i}><Hl text={l} /></div>)}
      </div>
      {thumb.sub ? (
        <div style={{position: 'absolute', left: 30, right: 30, top: 270 + lines.length * headSize * 1.12 + 40}}>
          <div style={gold} />
          <div style={{padding: '18px 0', textAlign: 'center', fontSize: subSize, fontWeight: 900, color: '#fff', whiteSpace: 'nowrap', textShadow: Outline('#04103a', 6)}}><Hl text={thumb.sub} /></div>
          <div style={gold} />
        </div>
      ) : null}
      {thumb.doc ? (
        <div style={{position: 'absolute', left: 250, top: 900, width: 520, height: 470, background: '#fff', borderRadius: 22, transform: 'rotate(-4deg)', boxShadow: '0 26px 54px rgba(0,0,0,0.5)',
          padding: '40px 36px', display: 'flex', flexDirection: 'column', gap: 14, color: '#0b1a3a'}}>
          {thumb.doc.map((l, i) => (
            <div key={i} style={{fontSize: i === 0 ? 38 : 32, fontWeight: 900, textAlign: i === 0 ? 'center' : 'left', lineHeight: 1.3, whiteSpace: 'nowrap', overflow: 'hidden',
              borderBottom: i === 0 ? '4px solid #0b1a3a' : 'none', paddingBottom: i === 0 ? 10 : 0}}>
              {segs(l).map((p, j) => p.hl ? <span key={j} style={{background: '#f28a1c', color: '#fff', padding: '1px 12px', borderRadius: 8}}>{p.t}</span> : <span key={j}>{p.t}</span>)}
            </div>
          ))}
        </div>
      ) : null}
      {badge.length ? (
        <div style={{position: 'absolute', right: 70, top: 840, width: 210, height: 210, borderRadius: '50%', background: 'radial-gradient(circle at 35% 30%, #ffa53d, #ee7a10)', border: '7px solid #fff',
          boxShadow: '0 12px 28px rgba(0,0,0,0.45)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 900, lineHeight: 1.05, transform: 'rotate(6deg)'}}>
          <div style={{fontSize: [...badge[0]].length > 2 ? 58 : 76}}>{badge[0]}</div>
          {badge[1] ? <div style={{fontSize: 38}}>{badge[1]}</div> : null}
        </div>
      ) : null}
      <div style={{position: 'absolute', left: 40, right: 40, top: 1405, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 16}}>
        {chips.map((c, i) => (
          <div key={i} style={{background: '#fff', color: '#0b1a3a', fontSize: 44, fontWeight: 900, padding: '10px 22px', borderRadius: 16, boxShadow: '0 6px 16px rgba(0,0,0,0.4)', whiteSpace: 'nowrap'}}>{c}</div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// 明るいイラスト型（入会案内・募集など前向きな題材向け）: 左に特大見出し＋赤帯＋チップ、右に動くイラストの完成コマ
//   "thumbnail": {"layout": "illust", "badge": "会員募集中", "heading": "あなたも\n入ろう！", "hook": "...", "points": [...], "art": "team"}
export const ThumbnailIllust = ({series = '', thumb = {}}) => {
  const points = (thumb.points || []).slice(0, 3);
  const headW = 700;
  // "colorful": true でショートの派手モードと同じ鮮やかな配色（紫→ピンクのグラデーション＋斜めストライプ・白黄の見出し）
  const c = !!thumb.colorful;
  const white = Outline(c ? '#1b0b4d' : '#ffffff', 7);
  return (
    <AbsoluteFill style={{fontFamily: FONT, background: c ? 'linear-gradient(130deg, #4a10c8 0%, #8a1fd6 45%, #ff2f7d 100%)' : 'linear-gradient(135deg, #e3f0ff 0%, #ffffff 45%, #ffe9d6 100%)', overflow: 'hidden'}}>
      {c ? <div style={{position: 'absolute', inset: -200, background: 'repeating-linear-gradient(135deg, rgba(255,255,255,0.08) 0 34px, rgba(255,255,255,0) 34px 90px)'}} /> : null}
      <div style={{position: 'absolute', width: 640, height: 640, borderRadius: '50%', background: c ? '#ffe14d' : '#9cc9ff', opacity: c ? 0.28 : 0.45, filter: 'blur(90px)', right: -120, top: -120}} />
      <div style={{position: 'absolute', width: 480, height: 480, borderRadius: '50%', background: c ? '#2fd0ff' : '#ffb27a', opacity: 0.35, filter: 'blur(90px)', left: -160, bottom: -200}} />
      {c ? (<>
        <div style={{position: 'absolute', left: 640, top: 520, width: 70, height: 70, border: '8px solid rgba(255,225,77,0.7)', borderRadius: 14, transform: 'rotate(18deg)'}} />
        <div style={{position: 'absolute', left: 560, top: 60, width: 90, height: 90, border: '8px solid rgba(255,255,255,0.35)', borderRadius: '50%'}} />
      </>) : null}
      {/* 案内役（thumb.presenter に立ち絵の画像）がいるときは右端に大きく立たせ、イラストは小さくその左奥へ */}
      {thumb.presenter ? (
        <>
          <div style={{position: 'absolute', right: 300, top: 95, width: 400, height: 400, opacity: 0.95}}>
            <Art name={thumb.art || 'team'} size={400} frame={thumb.artFrame || 90} />
          </div>
          <Img src={staticFile(thumb.presenter)} style={{position: 'absolute', right: 10, bottom: -330, height: 1000, width: 'auto',
            filter: 'drop-shadow(0 16px 24px rgba(29,53,97,0.35)) drop-shadow(0 0 4px #fff) drop-shadow(0 0 4px #fff)'}} />
        </>
      ) : (
        <div style={{position: 'absolute', right: 10, top: 70, width: 600, height: 600}}>
          <Art name={thumb.art || 'team'} size={600} frame={thumb.artFrame || 90} />
        </div>
      )}
      {series ? (
        <div style={{position: 'absolute', left: 0, top: 0, background: c ? '#1b0b4d' : '#1d3561', color: '#fff', fontSize: 34, fontWeight: 900, padding: '12px 36px 12px 52px', borderRadius: '0 0 24px 0', letterSpacing: 2}}>{series}</div>
      ) : null}
      <div style={{position: 'absolute', left: 52, top: 96, width: headW, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 6}}>
        {thumb.badge ? <div style={{background: c ? '#ffe14d' : '#ff7a1a', color: c ? '#1b0b4d' : '#fff', fontSize: 50, fontWeight: 900, padding: '6px 28px', borderRadius: 14, boxShadow: '0 8px 20px rgba(255,122,26,0.35)', transform: 'rotate(-3deg)'}}>{thumb.badge}</div> : null}
        <div style={{fontSize: fitSize(thumb.heading, 124, headW), fontWeight: 900, lineHeight: 1.08, whiteSpace: 'pre', color: c ? '#ffffff' : '#14213d', textShadow: `${white}, 0 14px 24px rgba(29,53,97,0.25)`}}>
          {String(thumb.heading || '').split('\n').map((l, i) => <div key={i} style={i === 1 ? {color: c ? '#ffe14d' : '#2f80ed'} : null}>{l}</div>)}
        </div>
      </div>
      {thumb.hook ? (
        <div style={{position: 'absolute', left: 0, bottom: points.length ? 108 : 50, background: '#e8323c', color: '#fff', fontSize: fitSize(thumb.hook, 56, 720), fontWeight: 900, padding: '12px 40px 12px 52px', borderRadius: '0 18px 18px 0', boxShadow: '0 10px 26px rgba(0,0,0,0.25)', border: c ? '5px solid #fff' : 'none', borderLeft: 'none', transform: 'rotate(-1.5deg)', transformOrigin: 'left'}}>{thumb.hook}</div>
      ) : null}
      {points.length ? (
        <div style={{position: 'absolute', left: 52, bottom: 36, display: 'flex', gap: 14}}>
          {points.map((p, i) => (
            <div key={i} style={{background: '#ffffff', border: `4px solid ${c ? '#ffe14d' : '#2f80ed'}`, color: c ? '#4a10c8' : '#1d3561', fontSize: 34, fontWeight: 900, padding: '4px 22px', borderRadius: 40, boxShadow: '0 6px 14px rgba(47,128,237,0.2)'}}>✓ {p}</div>
          ))}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
