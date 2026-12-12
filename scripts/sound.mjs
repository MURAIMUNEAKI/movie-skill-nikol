// 効果音とBGMをその場で合成する（素材のダウンロード不要・権利の心配なし）: node scripts/sound.mjs <案件フォルダ> [--force]
// 出力: public/audio/sfx/*.wav（whoosh/pop/pop2/impact/sparkle/riser）, public/audio/bgm-<mood>-<bpm>.wav
// 台本: "bgm": {"generate": "bright"|"calm"|"dopa", "bpm": 110, "volume": 0.35, "duck": 0.5}, "sfx": true
import fs from 'node:fs';
import path from 'node:path';
import {args, jobPaths, readJson} from './lib.mjs';

const SR = 44100;

// ---- WAV 書き出し（16bit ステレオ。ピークを -1dBFS にそろえる）
function writeWav(file, L, R = L, peakDb = -1) {
  let peak = 1e-9;
  for (let i = 0; i < L.length; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
  const g = Math.pow(10, peakDb / 20) / peak;
  const n = L.length;
  const buf = Buffer.alloc(44 + n * 4);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 4, 4); buf.write('WAVE', 8);
  buf.write('fmt ', 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34);
  buf.write('data', 36); buf.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) {
    buf.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(L[i] * g * 32767))), 44 + i * 4);
    buf.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(R[i] * g * 32767))), 46 + i * 4);
  }
  fs.mkdirSync(path.dirname(file), {recursive: true});
  fs.writeFileSync(file, buf);
}

// ---- 小さな道具
let seed = 12345;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296 * 2 - 1; };
const arr = (sec) => new Float32Array(Math.round(sec * SR));
// 1次の状態変数フィルタ（バンドパス／ローパス）
function svf(x, fcAt, q = 0.7, mode = 'bp') {
  const y = new Float32Array(x.length);
  let low = 0, band = 0;
  for (let i = 0; i < x.length; i++) {
    const f = 2 * Math.sin(Math.PI * Math.min(0.45, fcAt(i / SR) / SR));
    low += f * band;
    const high = x[i] - low - q * band;
    band += f * high;
    y[i] = mode === 'bp' ? band : mode === 'lp' ? low : high;
  }
  return y;
}
const env = (t, a, d) => (t < a ? t / a : Math.exp(-(t - a) / d));
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

// ---- 効果音
const SFX = {
  // 場面転換：ノイズの帯域を上→下へ流す
  whoosh() {
    const x = arr(0.5);
    for (let i = 0; i < x.length; i++) x[i] = rnd();
    const y = svf(x, (t) => 3500 * Math.exp(-t * 5) + 300, 0.5);
    for (let i = 0; i < y.length; i++) { const t = i / SR; y[i] *= Math.sin(Math.PI * Math.min(1, t / 0.5)) ** 1.5; }
    return y;
  },
  // 項目が出る：短い「ポッ」
  pop(base = 520) {
    const x = arr(0.16);
    let ph = 0;
    for (let i = 0; i < x.length; i++) { const t = i / SR; ph += 2 * Math.PI * (base + 500 * Math.exp(-t * 40)) / SR; x[i] = Math.sin(ph) * env(t, 0.003, 0.04); }
    return x;
  },
  pop2() { return SFX.pop(660); },
  // 数字・見出しの着地：低い「ドン」＋アタック
  impact() {
    const x = arr(0.9);
    let ph = 0;
    for (let i = 0; i < x.length; i++) { const t = i / SR; ph += 2 * Math.PI * (45 + 90 * Math.exp(-t * 18)) / SR; x[i] = Math.sin(ph) * env(t, 0.004, 0.22) + rnd() * env(t, 0.001, 0.015) * 0.6; }
    return svf(x, () => 1800, 0.9, 'lp');
  },
  // 締め・CTA：きらっとした高音の連打
  sparkle() {
    const x = arr(1.0);
    const notes = [88, 93, 96, 100, 105];
    notes.forEach((m, k) => {
      const st = k * 0.06;
      for (let i = Math.round(st * SR); i < x.length; i++) { const t = i / SR - st; x[i] += Math.sin(2 * Math.PI * mtof(m) * t) * env(t, 0.002, 0.18) * 0.5; }
    });
    return x;
  },
  // 盛り上げ：ノイズと上がる音
  riser() {
    const x = arr(1.4);
    let ph = 0;
    for (let i = 0; i < x.length; i++) { const t = i / SR; ph += 2 * Math.PI * (200 + 900 * (t / 1.4) ** 2) / SR; x[i] = (Math.sin(ph) * 0.4 + rnd() * 0.3) * (t / 1.4) ** 2; }
    return svf(x, (t) => 500 + 5000 * (t / 1.4) ** 2, 0.6);
  },
};

// ---- BGM（4小節の和音進行をくり返す。小節単位なのでループのつなぎ目が自然）
const MOODS = {
  bright: {key: 60, prog: [[0, 4, 7], [7, 11, 14], [9, 12, 16], [5, 9, 12]], pad: 0.22, arp: 0.32, kick: 0.9, hat: 0.18, clap: 0.25},
  calm: {key: 57, prog: [[0, 3, 7], [8, 12, 15], [3, 7, 10], [10, 14, 17]], pad: 0.3, arp: 0.25, kick: 0.45, hat: 0.08, clap: 0},
  dopa: {key: 62, prog: [[0, 4, 7], [9, 12, 16], [5, 9, 12], [7, 11, 14]], pad: 0.18, arp: 0.35, kick: 1.0, hat: 0.24, clap: 0.4},
};

export function makeBgm(file, mood = 'bright', bpm = 110, bars = 16) {
  const M = MOODS[mood] || MOODS.bright;
  const beat = 60 / bpm;
  const len = bars * 4 * beat;
  const L = arr(len), R = arr(len);
  const add = (i, v, pan = 0) => { if (i >= 0 && i < L.length) { L[i] += v * (1 - pan); R[i] += v * (1 + pan); } };
  for (let bar = 0; bar < bars; bar++) {
    const chord = M.prog[bar % 4];
    const t0 = bar * 4 * beat;
    // パッド（やわらかい和音）
    chord.forEach((n, k) => {
      const f = mtof(M.key + n - 12);
      for (let i = Math.round(t0 * SR); i < Math.round((t0 + 4 * beat) * SR); i++) {
        const t = i / SR - t0;
        const e = Math.min(1, t / 0.3) * Math.min(1, (4 * beat - t) / 0.2);
        const v = (Math.sin(2 * Math.PI * f * t) + 0.3 * Math.sin(4 * Math.PI * f * t) + 0.12 * Math.sin(6 * Math.PI * f * t + k)) * e * M.pad / 3;
        add(i, v, (k - 1) * 0.3);
      }
    });
    // ベース（ルート音を8分で）
    for (let s = 0; s < 8; s++) {
      const st = t0 + s * beat / 2;
      const f = mtof(M.key + chord[0] - 24);
      for (let i = Math.round(st * SR); i < Math.round((st + beat / 2) * SR); i++) { const t = i / SR - st; add(i, Math.sin(2 * Math.PI * f * t) * env(t, 0.005, 0.12) * 0.35); }
    }
    // アルペジオ（16分・左右に振る）
    for (let s = 0; s < 16; s++) {
      const st = t0 + s * beat / 4;
      const n = chord[[0, 1, 2, 1, 2, 0, 1, 2][s % 8]] + (s % 8 >= 4 ? 12 : 0);
      const f = mtof(M.key + n + 12);
      for (let i = Math.round(st * SR); i < Math.round((st + beat / 2) * SR); i++) { const t = i / SR - st; add(i, (Math.sin(2 * Math.PI * f * t) + 0.2 * Math.sin(4 * Math.PI * f * t)) * env(t, 0.002, 0.09) * M.arp * 0.5, s % 2 ? 0.4 : -0.4); }
    }
    // リズム
    for (let b = 0; b < 4; b++) {
      const st = t0 + b * beat;
      if (M.kick) {
        let ph = 0;
        for (let i = Math.round(st * SR); i < Math.round((st + 0.3) * SR); i++) { const t = i / SR - st; ph += 2 * Math.PI * (48 + 110 * Math.exp(-t * 30)) / SR; add(i, Math.sin(ph) * env(t, 0.002, 0.09) * M.kick * 0.6); }
      }
      if (M.clap && (b === 1 || b === 3)) {
        for (let i = Math.round(st * SR); i < Math.round((st + 0.2) * SR); i++) { const t = i / SR - st; add(i, rnd() * env(t, 0.001, 0.05) * M.clap * 0.5); }
      }
      if (M.hat) {
        const hs = st + beat / 2;
        for (let i = Math.round(hs * SR); i < Math.round((hs + 0.06) * SR); i++) { const t = i / SR - hs; const v = rnd(); add(i, v * env(t, 0.001, 0.015) * M.hat, 0.2); }
      }
    }
  }
  // 高域のザラつきを少し落とす
  const Lf = svf(L, () => 9000, 0.7, 'lp');
  const Rf = svf(R, () => 9000, 0.7, 'lp');
  writeWav(file, Lf, Rf, -3);
  return {file, seconds: +len.toFixed(3), bpm, mood};
}

export function makeSounds(P, opts = {}) {
  const s = readJson(P.script);
  const made = [];
  if (s.sfx) {
    for (const [name, fn] of Object.entries(SFX)) {
      const f = path.join(P.pub, 'audio', 'sfx', `${name}.wav`);
      if (!fs.existsSync(f) || opts.force) { writeWav(f, fn(), undefined, -1); made.push(f); }
    }
  }
  if (s.bgm && s.bgm.generate) {
    const mood = s.bgm.generate === true ? 'bright' : s.bgm.generate;
    const bpm = s.bgm.bpm || 110;
    const rel = `audio/bgm-${mood}-${bpm}.wav`;
    const f = path.join(P.pub, rel);
    if (!fs.existsSync(f) || opts.force) { makeBgm(f, mood, bpm); made.push(f); }
  }
  return made;
}

if (process.argv[1].endsWith('sound.mjs')) {
  const {pos, flags} = args();
  const P = jobPaths(pos[0]);
  console.log('▶ 効果音・BGM');
  const made = makeSounds(P, {force: flags.force});
  made.forEach((f) => console.log('  → ' + f));
  if (!made.length) console.log('  変更なし（台本に "sfx": true か "bgm": {"generate": ...} がないか、作成済み）');
}
