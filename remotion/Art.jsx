import React, {createContext, useContext} from 'react';
import {interpolate, spring, useCurrentFrame as useRemotionFrame, useVideoConfig} from 'remotion';

// 静止画（サムネイル）では Freeze が効かないことがあるため、表示するコマを直接渡せるようにする
const ArtFrame = createContext(null);
const useCurrentFrame = () => {
  const f = useRemotionFrame();
  const o = useContext(ArtFrame);
  return o == null ? f : o;
};

// 横画面のカット右側に置く「動くイラスト」（SVG・拡大してもぼけない）
// shot-script.json の visual に "art": "team" などを書くと、本文は左、イラストは右に並ぶ
//   team / crowd / trio / cityhall / company / person / puzzle / form

const C = {
  blue: '#2f80ed', sky: '#9cc9ff', pale: '#e3f0ff', orange: '#ff8a3d', yellow: '#ffd23f',
  green: '#3ccf91', pink: '#ff6b9a', purple: '#8e7cff', navy: '#1d3561', skin: '#ffd9bd',
  skin2: '#f2c09b', hair: '#3a2a20', hair2: '#6b4a32', white: '#ffffff', gray: '#cfd8e6',
};

const usePop = (delay = 0, damping = 12) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: frame - delay, fps, config: {damping, mass: 0.6}});
};
const bob = (frame, speed = 20, amp = 8, phase = 0) => Math.sin(frame / speed + phase) * amp;

// 拡大して出てくるグループ（中心 cx,cy 基準）
const Pop = ({delay = 0, cx = 0, cy = 0, children, float = 0, phase = 0}) => {
  const frame = useCurrentFrame();
  const p = usePop(delay);
  const y = float ? bob(frame, 22, float, phase) : 0;
  return (
    <g transform={`translate(${cx} ${cy + y}) scale(${p}) translate(${-cx} ${-cy})`} opacity={Math.min(1, p * 1.5)}>
      {children}
    </g>
  );
};

// やわらかい影
const Shadow = ({cx, cy, rx, ry = 14, o = 0.12}) => <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#1d3561" opacity={o} />;

// 人物（足元中央 x,y・高さ約 170*s）
export const Person = ({x, y, s = 1, shirt = C.blue, hair = C.hair, skin = C.skin, wave = false, tie = false, badge = false, longHair = false, arm = 0}) => {
  const frame = useCurrentFrame();
  const waveA = wave ? Math.sin(frame / 5) * 18 : 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Shadow cx={0} cy={0} rx={46} ry={9} />
      {/* 脚 */}
      <rect x={-22} y={-58} width={18} height={58} rx={8} fill={C.navy} />
      <rect x={4} y={-58} width={18} height={58} rx={8} fill={C.navy} />
      {/* 胴 */}
      <path d="M-40,-60 C-40,-110 -30,-122 0,-122 C30,-122 40,-110 40,-60 Z" fill={shirt} />
      {tie ? <path d="M0,-120 L-7,-104 L0,-72 L7,-104 Z" fill={C.orange} /> : null}
      {badge ? <rect x={10} y={-104} width={20} height={14} rx={3} fill={C.white} stroke={C.navy} strokeWidth={2} /> : null}
      {/* 腕 */}
      <rect x={-50} y={-118} width={16} height={56} rx={8} fill={shirt} transform={`rotate(${12 + arm} -42 -114)`} />
      <rect x={34} y={-118} width={16} height={56} rx={8} fill={shirt} transform={`rotate(${wave ? -150 + waveA : -12} 42 -114)`} />
      {wave ? <circle cx={42} cy={-114} r={0} /> : null}
      {/* 首・頭 */}
      <rect x={-8} y={-134} width={16} height={16} fill={skin} />
      {longHair ? <path d="M-30,-160 C-34,-120 -26,-112 -20,-112 L20,-112 C26,-112 34,-120 30,-160 Z" fill={hair} /> : null}
      <circle cx={0} cy={-158} r={28} fill={skin} />
      <path d="M-29,-160 C-30,-196 30,-196 29,-160 C20,-176 -10,-178 -29,-160 Z" fill={hair} />
      <circle cx={-10} cy={-156} r={3.2} fill={C.navy} />
      <circle cx={10} cy={-156} r={3.2} fill={C.navy} />
      <path d="M-9,-145 Q0,-137 9,-145" stroke={C.navy} strokeWidth={3} fill="none" strokeLinecap="round" />
      <circle cx={-17} cy={-147} r={5} fill={C.pink} opacity={0.35} />
      <circle cx={17} cy={-147} r={5} fill={C.pink} opacity={0.35} />
    </g>
  );
};

// 市役所
const CityHall = ({x, y, s = 1}) => {
  const frame = useCurrentFrame();
  const flag = Math.sin(frame / 6) * 6;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Shadow cx={0} cy={4} rx={150} ry={16} />
      <rect x={-140} y={-110} width={280} height={110} rx={6} fill={C.white} />
      <rect x={-60} y={-190} width={120} height={90} rx={6} fill={C.white} />
      <path d="M-70,-190 L0,-240 L70,-190 Z" fill={C.blue} />
      <circle cx={0} cy={-150} r={22} fill={C.pale} stroke={C.blue} strokeWidth={5} />
      <line x1={0} y1={-150} x2={0} y2={-164} stroke={C.navy} strokeWidth={4} strokeLinecap="round" />
      <line x1={0} y1={-150} x2={10} y2={-150} stroke={C.navy} strokeWidth={4} strokeLinecap="round" />
      <line x1={0} y1={-240} x2={0} y2={-290} stroke={C.navy} strokeWidth={4} />
      <path d={`M0,-290 Q20,${-286 + flag} 40,-282 L40,-262 Q20,${-266 + flag} 0,-270 Z`} fill={C.orange} />
      <rect x={-150} y={-120} width={300} height={16} rx={6} fill={C.blue} />
      {[-110, -70, 70, 110].map((cx) => (
        <rect key={cx} x={cx - 14} y={-88} width={28} height={36} rx={4} fill={C.sky} />
      ))}
      <rect x={-26} y={-70} width={52} height={70} rx={6} fill={C.navy} />
      <rect x={-160} y={-6} width={320} height={10} rx={5} fill={C.gray} />
    </g>
  );
};

// オフィスビル（窓が順に点灯）
const Office = ({x, y, s = 1, color = C.blue, cols = 3, rows = 5, light = 0}) => {
  const frame = useCurrentFrame();
  const w = cols * 34 + 26;
  const h = rows * 40 + 40;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Shadow cx={0} cy={4} rx={w * 0.7} ry={12} />
      <rect x={-w / 2} y={-h} width={w} height={h} rx={8} fill={color} />
      <rect x={-w / 2 - 6} y={-h - 10} width={w + 12} height={14} rx={6} fill={C.navy} />
      {[...Array(rows)].map((_, r) => [...Array(cols)].map((__, c) => {
        const on = Math.floor((frame + light) / 8 + r * 3 + c * 5) % 7 !== 0;
        return <rect key={`${r}-${c}`} x={-w / 2 + 16 + c * 34} y={-h + 18 + r * 40} width={22} height={26} rx={3} fill={on ? '#fff6c8' : C.pale} />;
      }))}
    </g>
  );
};

// 吹き出し
const Bubble = ({x, y, w = 180, h = 70, text, color = C.white, fg = C.navy, tail = 'left', size = 30}) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={color} filter="url(#soft)" />
    <path d={tail === 'left' ? `M${x + 30},${y + h - 4} L${x + 14},${y + h + 22} L${x + 56},${y + h - 4} Z` : `M${x + w - 30},${y + h - 4} L${x + w - 14},${y + h + 22} L${x + w - 56},${y + h - 4} Z`} fill={color} />
    <text x={x + w / 2} y={y + h / 2 + size * 0.36} textAnchor="middle" fontSize={size} fontWeight={900} fill={fg}>{text}</text>
  </g>
);

const Sparkle = ({x, y, r = 14, color = C.yellow, delay = 0}) => {
  const frame = useCurrentFrame();
  const k = 0.6 + 0.4 * Math.abs(Math.sin((frame + delay) / 9));
  return (
    <path transform={`translate(${x} ${y}) scale(${k}) rotate(${(frame + delay) * 2})`} d={`M0,${-r} Q${r * 0.2},${-r * 0.2} ${r},0 Q${r * 0.2},${r * 0.2} 0,${r} Q${-r * 0.2},${r * 0.2} ${-r},0 Q${-r * 0.2},${-r * 0.2} 0,${-r} Z`} fill={color} />
  );
};

const Defs = () => (
  <defs>
    <filter id="soft" x="-20%" y="-20%" width="140%" height="160%">
      <feDropShadow dx="0" dy="8" stdDeviation="10" floodColor="#1d3561" floodOpacity="0.16" />
    </filter>
    <radialGradient id="halo">
      <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
      <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
    </radialGradient>
  </defs>
);

const Halo = ({cx = 300, cy = 320, r = 290}) => {
  const frame = useCurrentFrame();
  return <circle cx={cx} cy={cy} r={r + Math.sin(frame / 25) * 8} fill="url(#halo)" />;
};

// ---------------------------------------------------------------- 各イラスト

// 自治体・企業・個人がつながるチーム
const Team = () => {
  const frame = useCurrentFrame();
  const nodes = [
    {x: 150, y: 190, label: '自治体', color: C.blue},
    {x: 455, y: 190, label: '企業', color: C.orange},
    {x: 300, y: 470, label: '個人', color: C.green},
  ];
  const dash = -frame * 2;
  return (
    <>
      <Halo />
      {nodes.map((a, i) => {
        const b = nodes[(i + 1) % 3];
        const k = ((frame / 45) + i / 3) % 1;
        return (
          <g key={i}>
            <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={C.sky} strokeWidth={6} strokeDasharray="4 16" strokeDashoffset={dash} strokeLinecap="round" />
            <circle cx={a.x + (b.x - a.x) * k} cy={a.y + (b.y - a.y) * k} r={9} fill={C.yellow} />
          </g>
        );
      })}
      <Pop delay={4} cx={300} cy={300} float={5}>
        <circle cx={300} cy={300} r={74} fill={C.white} filter="url(#soft)" />
        <path transform="translate(300 306) scale(2.3)" d="M0,12 C-24,-4 -18,-22 -6,-22 C-2,-22 0,-19 0,-16 C0,-19 2,-22 6,-22 C18,-22 24,-4 0,12 Z" fill={C.pink} />
      </Pop>
      {nodes.map((n, i) => (
        <Pop key={n.label} delay={10 + i * 6} cx={n.x} cy={n.y} float={7} phase={i * 2}>
          <circle cx={n.x} cy={n.y} r={92} fill={C.white} filter="url(#soft)" />
          <circle cx={n.x} cy={n.y} r={80} fill={n.color} opacity={0.14} />
          {i === 0 ? <CityHall x={n.x} y={n.y + 46} s={0.36} /> : null}
          {i === 1 ? <Office x={n.x} y={n.y + 50} s={0.48} color={C.orange} cols={3} rows={3} /> : null}
          {i === 2 ? (
            <>
              <Person x={n.x - 34} y={n.y + 56} s={0.42} shirt={C.green} />
              <Person x={n.x + 34} y={n.y + 56} s={0.42} shirt={C.purple} longHair hair={C.hair2} />
            </>
          ) : null}
          <rect x={n.x - 58} y={n.y + 66} width={116} height={44} rx={22} fill={n.color} />
          <text x={n.x} y={n.y + 98} textAnchor="middle" fontSize={28} fontWeight={900} fill={C.white}>{n.label}</text>
        </Pop>
      ))}
      <Sparkle x={70} y={70} delay={0} />
      <Sparkle x={540} y={360} r={11} color={C.pink} delay={20} />
      <Sparkle x={520} y={60} r={10} color={C.sky} delay={40} />
    </>
  );
};

// たくさんの仲間（顔が次々に出てくる）
const Crowd = () => {
  const colors = [C.blue, C.orange, C.green, C.pink, C.purple, C.yellow];
  const hairs = [C.hair, C.hair2, '#222', '#8a5a3c'];
  const faces = [];
  const rows = 5;
  for (let r = 0; r < rows; r++) {
    const n = r % 2 ? 5 : 6;
    for (let c = 0; c < n; c++) faces.push({x: 300 + (c - (n - 1) / 2) * 92, y: 120 + r * 92, i: faces.length});
  }
  return (
    <>
      <Halo />
      {faces.map((f) => (
        <Pop key={f.i} delay={2 + f.i * 1.6} cx={f.x} cy={f.y} float={4} phase={f.i}>
          <circle cx={f.x} cy={f.y} r={40} fill={colors[f.i % colors.length]} opacity={0.22} />
          <circle cx={f.x} cy={f.y + 4} r={26} fill={f.i % 3 ? C.skin : C.skin2} />
          <path d={`M${f.x - 27},${f.y + 2} C${f.x - 28},${f.y - 34} ${f.x + 28},${f.y - 34} ${f.x + 27},${f.y + 2} C${f.x + 18},${f.y - 12} ${f.x - 10},${f.y - 14} ${f.x - 27},${f.y + 2} Z`} fill={hairs[f.i % hairs.length]} />
          <circle cx={f.x - 9} cy={f.y + 6} r={3} fill={C.navy} />
          <circle cx={f.x + 9} cy={f.y + 6} r={3} fill={C.navy} />
          <path d={`M${f.x - 8},${f.y + 15} Q${f.x},${f.y + 22} ${f.x + 8},${f.y + 15}`} stroke={C.navy} strokeWidth={2.6} fill="none" strokeLinecap="round" />
        </Pop>
      ))}
      <Sparkle x={40} y={40} />
      <Sparkle x={560} y={560} r={12} color={C.pink} delay={30} />
    </>
  );
};

// 3つの会員タイプ（台の上の3人）
const Trio = () => {
  const items = [
    {x: 120, h: 120, shirt: C.blue, label: '自治体', badge: true, color: C.blue},
    {x: 300, h: 170, shirt: C.navy, label: '法人', tie: true, color: C.orange},
    {x: 480, h: 120, shirt: C.green, label: '個人', longHair: true, color: C.green},
  ];
  return (
    <>
      <Halo />
      {items.map((it, i) => (
        <Pop key={it.label} delay={6 + i * 8} cx={it.x} cy={560}>
          <rect x={it.x - 78} y={560 - it.h} width={156} height={it.h} rx={14} fill={C.white} filter="url(#soft)" />
          <rect x={it.x - 78} y={560 - it.h} width={156} height={18} rx={9} fill={it.color} />
          <text x={it.x} y={560 - it.h / 2 + 18} textAnchor="middle" fontSize={34} fontWeight={900} fill={it.color}>{it.label}</text>
          <Person x={it.x} y={560 - it.h} s={1.05} shirt={it.shirt} badge={it.badge} tie={it.tie} longHair={it.longHair} hair={it.longHair ? C.hair2 : C.hair} wave={i === 1} />
        </Pop>
      ))}
      <Sparkle x={300} y={110} r={18} delay={0} />
      <Sparkle x={90} y={200} r={11} color={C.pink} delay={15} />
      <Sparkle x={520} y={180} r={12} color={C.sky} delay={30} />
    </>
  );
};

// 市役所＋職員＋会員専用AI
const CityHallAI = () => {
  const frame = useCurrentFrame();
  const eye = Math.floor(frame / 50) % 4 === 0 && frame % 50 < 5 ? 1 : 6;
  return (
    <>
      <Halo />
      <Pop delay={2} cx={250} cy={520}><CityHall x={250} y={520} s={1.05} /></Pop>
      <Pop delay={10} cx={470} cy={560}><Person x={470} y={565} s={1.1} shirt={C.blue} badge /></Pop>
      {/* AIロボット */}
      <Pop delay={18} cx={470} cy={170} float={10}>
        <line x1={470} y1={98} x2={470} y2={118} stroke={C.navy} strokeWidth={5} />
        <circle cx={470} cy={94} r={9} fill={C.orange} />
        <rect x={410} y={118} width={120} height={96} rx={34} fill={C.white} filter="url(#soft)" />
        <rect x={426} y={138} width={88} height={52} rx={22} fill={C.navy} />
        <rect x={446} y={164 - eye / 2} width={12} height={eye} rx={4} fill={C.sky} />
        <rect x={482} y={164 - eye / 2} width={12} height={eye} rx={4} fill={C.sky} />
        <rect x={400} y={150} width={12} height={34} rx={6} fill={C.blue} />
        <rect x={528} y={150} width={12} height={34} rx={6} fill={C.blue} />
        <text x={470} y={240} textAnchor="middle" fontSize={26} fontWeight={900} fill={C.blue}>会員専用AI</text>
      </Pop>
      <Pop delay={28} cx={160} cy={90}><Bubble x={60} y={50} w={240} h={70} text="AIに相談！" color={C.blue} fg={C.white} tail="right" /></Pop>
      <Pop delay={40} cx={160} cy={200}><Bubble x={40} y={168} w={250} h={66} text="年会費 無料" color={C.white} fg={C.orange} tail="right" size={30} /></Pop>
      <Sparkle x={560} y={300} r={12} delay={10} />
    </>
  );
};

// 企業：ビル＋メガホンで発信＋登壇
const Company = () => {
  const frame = useCurrentFrame();
  const bars = [0.45, 0.7, 1];
  return (
    <>
      <Halo />
      <Pop delay={2} cx={150} cy={520}><Office x={150} y={520} s={1.25} color={C.orange} cols={3} rows={6} /></Pop>
      {/* スクリーン */}
      <Pop delay={10} cx={410} cy={180}>
        <rect x={300} y={70} width={230} height={150} rx={14} fill={C.white} filter="url(#soft)" />
        {bars.map((b, i) => {
          const g = interpolate(frame, [20 + i * 8, 50 + i * 8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
          const h = 100 * b * g;
          return <rect key={i} x={340 + i * 56} y={200 - h} width={38} height={h} rx={6} fill={[C.sky, C.blue, C.orange][i]} />;
        })}
        <line x1={415} y1={220} x2={415} y2={250} stroke={C.navy} strokeWidth={6} />
      </Pop>
      <Pop delay={16} cx={420} cy={540}>
        <Person x={420} y={545} s={1.1} shirt={C.navy} tie arm={0} />
        {/* メガホン */}
        <g transform={`translate(470 395) rotate(${-14 + Math.sin(frame / 10) * 3})`}>
          <path d="M0,-14 L56,-40 L56,40 L0,14 Z" fill={C.orange} />
          <rect x={-16} y={-16} width={20} height={32} rx={6} fill={C.navy} />
          {[0, 1, 2].map((i) => {
            const k = ((frame / 30) + i / 3) % 1;
            return <path key={i} d={`M${70 + k * 60},-${36 + k * 30} Q${96 + k * 70},0 ${70 + k * 60},${36 + k * 30}`} stroke={C.orange} strokeWidth={7} fill="none" strokeLinecap="round" opacity={1 - k} />;
          })}
        </g>
      </Pop>
      <Pop delay={30} cx={150} cy={110}><Bubble x={40} y={70} w={230} h={66} text="自社をPR！" color={C.orange} fg={C.white} tail="right" /></Pop>
      <Sparkle x={560} y={300} r={12} color={C.yellow} delay={10} />
    </>
  );
};

// 個人：ノートPC＋メール＋イベント
const PersonArt = () => {
  const frame = useCurrentFrame();
  const fly = (frame % 70) / 70;
  return (
    <>
      <Halo />
      <Pop delay={2} cx={300} cy={560}>
        <rect x={110} y={450} width={380} height={18} rx={9} fill={C.navy} />
        <rect x={150} y={468} width={14} height={100} fill={C.navy} />
        <rect x={436} y={468} width={14} height={100} fill={C.navy} />
        <Person x={230} y={560} s={1.15} shirt={C.green} longHair hair={C.hair2} />
        {/* ノートPC */}
        <path d="M290,450 L320,360 L440,360 L410,450 Z" fill={C.gray} />
        <circle cx={378} cy={404} r={10} fill={C.white} />
        <rect x={270} y={444} width={170} height={10} rx={5} fill={C.navy} />
      </Pop>
      {/* 飛んでくるメール */}
      <g transform={`translate(${560 - fly * 200} ${120 + fly * 230}) scale(${1 - fly * 0.5})`} opacity={fly < 0.85 ? 1 : (1 - fly) / 0.15}>
        <rect x={-50} y={-34} width={100} height={68} rx={10} fill={C.white} filter="url(#soft)" />
        <path d="M-50,-28 L0,8 L50,-28" stroke={C.blue} strokeWidth={6} fill="none" strokeLinejoin="round" />
      </g>
      {/* イベントカード */}
      <Pop delay={20} cx={130} cy={150} float={8}>
        <rect x={50} y={80} width={170} height={150} rx={18} fill={C.white} filter="url(#soft)" />
        <rect x={50} y={80} width={170} height={44} rx={18} fill={C.pink} />
        <rect x={50} y={104} width={170} height={20} fill={C.pink} />
        <text x={135} y={112} textAnchor="middle" fontSize={26} fontWeight={900} fill={C.white}>EVENT</text>
        <path d="M100,176 L126,200 L174,148" stroke={C.green} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </Pop>
      <Pop delay={34} cx={440} cy={270}><Bubble x={340} y={240} w={210} h={62} text="参加無料" color={C.green} fg={C.white} tail="left" /></Pop>
      <Sparkle x={300} y={60} r={12} color={C.yellow} delay={5} />
    </>
  );
};

// 官民連携：パズルがはまる
const Puzzle = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame: frame - 12, fps, config: {damping: 14, mass: 0.9}});
  const hit = frame > 30;
  const burst = interpolate(frame, [28, 50], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <>
      <Halo />
      <g transform={`translate(${115 - (1 - p) * 120} 150)`}>
        <path d="M0,0 H190 V70 C220,70 220,120 190,120 V190 H0 Z" fill={C.blue} filter="url(#soft)" />
        <text x={95} y={125} textAnchor="middle" fontSize={96} fontWeight={900} fill={C.white}>官</text>
      </g>
      <g transform={`translate(${305 + (1 - p) * 120} 150)`}>
        <path d="M0,0 H190 V190 H0 V120 C30,120 30,70 0,70 Z" fill={C.orange} filter="url(#soft)" />
        <text x={105} y={125} textAnchor="middle" fontSize={96} fontWeight={900} fill={C.white}>民</text>
      </g>
      {/* はまった瞬間の光 */}
      {[...Array(10)].map((_, i) => {
        const a = (i / 10) * Math.PI * 2;
        const r1 = 40 + burst * 120;
        return <line key={i} x1={305 + Math.cos(a) * (r1 - 30)} y1={245 + Math.sin(a) * (r1 - 30)} x2={305 + Math.cos(a) * r1} y2={245 + Math.sin(a) * r1} stroke={i % 2 ? C.yellow : C.pink} strokeWidth={8} strokeLinecap="round" opacity={hit ? 1 - burst : 0} />;
      })}
      <Pop delay={34} cx={305} cy={90}><Bubble x={175} y={40} w={260} h={70} text="官民連携" color={C.navy} fg={C.white} tail="left" size={34} /></Pop>
      <Pop delay={40} cx={200} cy={560}><Person x={200} y={565} s={1} shirt={C.blue} badge wave={hit} /></Pop>
      <Pop delay={46} cx={410} cy={560}><Person x={410} y={565} s={1} shirt={C.navy} tie wave={hit} /></Pop>
      <Sparkle x={80} y={420} r={12} delay={0} />
      <Sparkle x={540} y={420} r={12} color={C.pink} delay={20} />
    </>
  );
};

// 入会フォーム（スマホ）＋タップ＋完了
const Form = () => {
  const frame = useCurrentFrame();
  const fill = (i) => interpolate(frame, [8 + i * 10, 22 + i * 10], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const tap = interpolate(frame, [48, 56, 62], [0, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const done = usePop(64, 10);
  return (
    <>
      <Halo />
      <Pop delay={0} cx={300} cy={320}>
        <rect x={170} y={40} width={260} height={520} rx={40} fill={C.navy} filter="url(#soft)" />
        <rect x={184} y={56} width={232} height={488} rx={30} fill={C.white} />
        <rect x={262} y={68} width={76} height={12} rx={6} fill={C.navy} />
        <text x={300} y={130} textAnchor="middle" fontSize={28} fontWeight={900} fill={C.navy}>入会申込</text>
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <rect x={206} y={160 + i * 74} width={188} height={48} rx={12} fill={C.pale} />
            <rect x={218} y={178 + i * 74} width={150 * fill(i)} height={12} rx={6} fill={C.sky} />
          </g>
        ))}
        <g transform={`translate(300 420) scale(${1 - tap * 0.08})`}>
          <rect x={-92} y={-30} width={184} height={60} rx={30} fill={C.orange} />
          <text x={0} y={11} textAnchor="middle" fontSize={28} fontWeight={900} fill={C.white}>入会する</text>
        </g>
      </Pop>
      {/* 指 */}
      <g transform={`translate(${360 + (1 - interpolate(frame, [30, 48], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})) * 120} ${450 + tap * -10})`} opacity={frame > 64 ? 0 : 1}>
        <circle cx={-30} cy={-16} r={tap * 30} fill={C.orange} opacity={0.3} />
        <path d="M-34,-10 C-36,-26 -20,-26 -20,-12 L-20,10 C-12,4 4,6 6,16 C14,12 26,16 26,28 L26,58 C26,74 14,86 -4,86 L-16,86 C-30,86 -40,78 -46,64 L-56,40 C-60,30 -48,24 -40,32 L-34,40 Z" fill={C.skin} stroke={C.skin2} strokeWidth={3} />
      </g>
      <g transform={`translate(430 150) scale(${done})`} opacity={Math.min(1, done)}>
        <circle r={62} fill={C.green} filter="url(#soft)" />
        <path d="M-28,2 L-8,22 L30,-18" stroke={C.white} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      {done > 0.05 ? [...Array(14)].map((_, i) => {
        const a = (i / 14) * Math.PI * 2;
        const d = 60 + (frame - 64) * 4;
        return <rect key={i} x={430 + Math.cos(a) * d} y={150 + Math.sin(a) * d + (frame - 64) * 1.2} width={12} height={18} rx={3} fill={[C.yellow, C.pink, C.sky, C.green][i % 4]} transform={`rotate(${frame * 6 + i * 30} ${430 + Math.cos(a) * d} ${150 + Math.sin(a) * d})`} opacity={Math.max(0, 1 - (frame - 64) / 50)} />;
      }) : null}
      <Sparkle x={90} y={120} r={14} delay={0} />
      <Sparkle x={100} y={480} r={11} color={C.pink} delay={25} />
    </>
  );
};

export const ARTS = {team: Team, crowd: Crowd, trio: Trio, cityhall: CityHallAI, company: Company, person: PersonArt, puzzle: Puzzle, form: Form};

export const Art = ({name, size = 600, style, frame = null}) => {
  const A = ARTS[name];
  if (!A) return null;
  return (
    <svg viewBox="0 0 600 600" width={size} height={size} style={{overflow: 'visible', fontFamily: '"Noto Sans JP Bundled", "Noto Sans JP", "BIZ UDPGothic", "Yu Gothic", sans-serif', ...style}}>
      <Defs />
      <ArtFrame.Provider value={frame}><A /></ArtFrame.Provider>
    </svg>
  );
};
