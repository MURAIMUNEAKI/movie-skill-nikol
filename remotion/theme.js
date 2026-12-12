// 派手モード（"style": "dopa"）の背景。カットが替わるたびに色をがらりと変える（白文字前提の濃い色）
export const DOPA_BGS = [
  {bg1: '#3a0ca3', bg2: '#7209b7', accent: '#4cc9f0'},
  {bg1: '#d00060', bg2: '#ff4d6d', accent: '#ffe14d'},
  {bg1: '#0353a4', bg2: '#00b4d8', accent: '#ffe14d'},
  {bg1: '#e85d04', bg2: '#faa307', accent: '#fff3b0'},
  {bg1: '#006d5b', bg2: '#2ec4b6', accent: '#ffe14d'},
  {bg1: '#240046', bg2: '#ff006e', accent: '#ffbe0b'},
];
export const dopaTheme = (t, i) => {
  const b = DOPA_BGS[((i % DOPA_BGS.length) + DOPA_BGS.length) % DOPA_BGS.length];
  return {...t, ...b, accent2: '#ffe14d', text: '#ffffff', sub: 'rgba(255,255,255,0.85)', card: 'rgba(255,255,255,0.14)', onAccent: '#14142b', ctaBg: '#ffe14d', shadow: '0 8px 0 rgba(0,0,0,0.25)'};
};

// 配色テーマ。shot-script.json の "theme" で選ぶ。
export const THEMES = {
  navy: {bg1: '#0b1a3a', bg2: '#13306b', accent: '#38d0ff', accent2: '#ffd23f', text: '#ffffff', sub: '#b9c8e8', card: 'rgba(255,255,255,0.08)'},
  sunrise: {bg1: '#3a0f2e', bg2: '#8a2b3f', accent: '#ffb347', accent2: '#ffe680', text: '#ffffff', sub: '#f3cfd6', card: 'rgba(255,255,255,0.10)'},
  forest: {bg1: '#0d2a22', bg2: '#1d5a45', accent: '#7cf0b0', accent2: '#ffe066', text: '#ffffff', sub: '#c4e6d6', card: 'rgba(255,255,255,0.09)'},
  mono: {bg1: '#111111', bg2: '#2a2a2a', accent: '#ff4d4d', accent2: '#ffffff', text: '#ffffff', sub: '#cccccc', card: 'rgba(255,255,255,0.08)'},
  // 明るい空色＋オレンジ（イラストと合わせるやさしい配色）
  sky: {bg1: '#eaf4ff', bg2: '#fff3e6', accent: '#2f80ed', accent2: '#ff7a1a', text: '#14213d', sub: '#4a5878', card: 'rgba(255,255,255,0.92)', onAccent: '#ffffff', ctaBg: '#ff7a1a', shadow: '0 4px 14px rgba(47,128,237,0.18)'},
  pop: {bg1: '#fff4e0', bg2: '#ffe0ec', accent: '#ff3d7f', accent2: '#2b59ff', text: '#1d1d2b', sub: '#55556a', card: 'rgba(255,255,255,0.75)'},
};

export const FONT = '"Noto Sans JP Bundled", "Noto Sans JP", "BIZ UDPGothic", "Yu Gothic UI", "Yu Gothic", "Meiryo", sans-serif';

// 縦動画の安全領域（TikTok / Shorts / Reels のボタン・説明文に隠れない範囲）
//  - 見せたいものは中央付近 y 200〜1350 に大きく置く
//  - 下 y 1350〜: チャンネル名・題名など（最大4行ほど）が重なる → 小さい文字は置かない
//  - 右 x 880〜 かつ y 1050〜: いいね・コメント・共有ボタン → 字幕は x 880 より左
//  - 一覧（サムネ）では上下が約180px切れる → 上下200pxの内側に題名を置く
//  出典: かぷぷ | Midnight Cupcakes「【Claude Code】AIでショート動画編集！レイアウトで失敗しないコツ」(2026-11-30) のAI用まとめ
export const SAFE = {left: 80, right: 80, top: 210, contentBottom: 1040, captionTop: 1090, captionBottom: 1330, captionRight: 200};
export const CONTENT_W = 1080 - SAFE.left - SAFE.right; // 920

// 画面の向き。shot-script.json の "format" で選ぶ（vertical＝縦1080×1920 / wide＝横1920×1080）
// wide は YouTube 通常動画向け。SNSのボタンが重ならないので左右の余白は対称
export const FORMATS = {
  vertical: {W: 1080, H: 1920, SAFE, headerTop: 120, captionSize: 52, wide: false},
  wide: {W: 1920, H: 1080, SAFE: {left: 150, right: 150, top: 175, contentBottom: 870, captionTop: 895, captionBottom: 1040}, headerTop: 64, captionSize: 50, wide: true},
};
export const getLayout = (format) => {
  const L = FORMATS[format] || FORMATS.vertical;
  return {...L, CONTENT_W: L.W - L.SAFE.left - L.SAFE.right};
};
