// 共通ヘルパー
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

export const SKILL_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const FPS = 30;

export function jobPaths(jobArg) {
  if (!jobArg) die('案件フォルダを指定してください（例: node scripts/make.mjs ./jobs/my-video）');
  const job = path.resolve(jobArg);
  // Remotion は作業フォルダの .remotion/ に Chrome を落とす。案件フォルダのパスが長いと
  // Windows の 260 文字制限で起動に失敗するため、常にスキルフォルダ（短いパス）で動かす
  process.chdir(SKILL_DIR);
  return {
    job,
    script: path.join(job, 'shot-script.json'),
    research: path.join(job, 'research.md'),
    pub: path.join(job, 'public'),
    assets: path.join(job, 'public', 'assets'),
    audio: path.join(job, 'public', 'audio'),
    timeline: path.join(job, 'timeline.json'),
    out: path.join(job, 'out'),
    review: path.join(job, 'review'),
  };
}

export function die(msg) {
  console.error('✖ ' + msg);
  process.exit(1);
}

export const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, ''));
export const writeJson = (p, o) => {
  fs.mkdirSync(path.dirname(p), {recursive: true});
  fs.writeFileSync(p, JSON.stringify(o, null, 2) + '\n', 'utf8');
};

export function args(argv = process.argv.slice(2)) {
  const pos = [];
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const [k, v] = a.slice(2).split('=');
      if (v !== undefined) flags[k] = v;
      else if (argv[i + 1] && !argv[i + 1].startsWith('--')) flags[k] = argv[++i];
      else flags[k] = true;
    } else pos.push(a);
  }
  return {pos, flags};
}

// Remotion に同梱の FFmpeg / ffprobe を使う（別途インストール不要）
function binDir() {
  const base = path.join(SKILL_DIR, 'node_modules', '@remotion');
  const dir = fs.readdirSync(base).find((d) => d.startsWith('compositor-'));
  if (!dir) die('Remotion の compositor が見つかりません。スキルフォルダで npm install を実行してください。');
  return path.join(base, dir);
}
const exe = (n) => path.join(binDir(), process.platform === 'win32' ? `${n}.exe` : n);
export const FFMPEG = process.env.FFMPEG_BIN || exe('ffmpeg');
export const FFPROBE = process.env.FFPROBE_BIN || exe('ffprobe');

export function run(cmd, argv, opts = {}) {
  const r = spawnSync(cmd, argv, {encoding: 'utf8', maxBuffer: 1 << 26, ...opts});
  if (r.status !== 0 && !opts.allowFail) die(`${path.basename(cmd)} が失敗しました:\n${(r.stderr || '').slice(-1500)}`);
  return r;
}

export function probe(file) {
  const r = run(FFPROBE, ['-v', 'error', '-show_entries', 'format=duration:stream=codec_type,width,height,r_frame_rate', '-of', 'json', file]);
  const j = JSON.parse(r.stdout);
  const v = (j.streams || []).find((s) => s.codec_type === 'video');
  const [n, d] = (v?.r_frame_rate || '0/1').split('/').map(Number);
  return {duration: Number(j.format?.duration || 0), width: v?.width, height: v?.height, fps: d ? n / d : 0, hasAudio: (j.streams || []).some((s) => s.codec_type === 'audio')};
}

// 統合ラウドネス(LUFS)を測る。Remotion同梱のFFmpegには ebur128 が無いので loudnorm の測定値を使う
export function loudness(file) {
  const r = run(FFMPEG, ['-hide_banner', '-nostats', '-i', file, '-vn', '-af', 'loudnorm=print_format=json', '-f', 'null', '-'], {allowFail: true});
  const m = (r.stderr || '').match(/"input_i"\s*:\s*"(-?[\d.]+)"/);
  return m ? Number(m[1]) : null;
}

// 前後の無音の位置を調べる（silencedetect）。戻り値 {start, end}（秒）
export function speechBounds(file, duration) {
  const r = run(FFMPEG, ['-hide_banner', '-nostats', '-i', file, '-af', 'silencedetect=n=-45dB:d=0.08', '-f', 'null', '-'], {allowFail: true});
  const log = r.stderr || '';
  const starts = [...log.matchAll(/silence_start: (-?[\d.]+)/g)].map((m) => Number(m[1]));
  const ends = [...log.matchAll(/silence_end: ([\d.]+)/g)].map((m) => Number(m[1]));
  let start = 0;
  let end = duration;
  if (starts.length && starts[0] <= 0.01 && ends.length) start = ends[0];
  const lastStart = starts[starts.length - 1];
  if (lastStart !== undefined && lastStart > start && starts.length > ends.length) end = lastStart; // 末尾の無音（終わりが無い）
  return {start: Math.max(0, start - 0.03), end: Math.min(duration, end + 0.08)};
}

// 読み上げ用テキスト（字幕は原文のまま、音声だけ読み替える）
// 強調表記 [ ] を取り除く（画面では色・大きさを変えて表示、読み上げ・SRT・長さ判定では外す）
export const plain = (t) => String(t ?? '').replace(/[\[\]]/g, '');

export function ttsText(shot, yomi = {}) {
  let s = plain(shot.ttsText || shot.narration || '');
  for (const [k, v] of Object.entries(yomi)) s = s.split(k).join(v);
  return s;
}

// 長い塊を、真ん中付近の助詞の後ろで2つに割る（単語の途中で切らない）
const PARTICLE = 'をにはがでともてのへやばらりくし';
const NO_HEAD = 'ぁぃぅぇぉっゃゅょゎァィゥェォッャュョーー、。！？」）';
function splitPhrase(s, maxLen) {
  if (s.length <= maxLen) return [s];
  let best = -1;
  let bestScore = Infinity;
  for (let i = 3; i < s.length - 2; i++) {
    if (!PARTICLE.includes(s[i - 1]) || NO_HEAD.includes(s[i])) continue;
    if (/[A-Za-z0-9]/.test(s[i - 1]) && /[A-Za-z0-9]/.test(s[i])) continue;
    const score = Math.abs(i - s.length / 2);
    if (score < bestScore) { bestScore = score; best = i; }
  }
  if (best < 0) best = Math.ceil(s.length / 2);
  return [...splitPhrase(s.slice(0, best), maxLen), ...splitPhrase(s.slice(best), maxLen)];
}

// ナレーションを字幕の塊に分ける（1塊 最大 maxLen 文字＝1行に収まる長さ）
export const CAPTION_MAX = 14;
export function splitCaptions(text, maxLen = CAPTION_MAX) {
  const sentences = String(text).replace(/\s+/g, ' ').split(/(?<=[。！？!?])/).map((s) => s.trim()).filter(Boolean);
  const out = [];
  for (const s of sentences) {
    if (s.length <= maxLen) { out.push(s); continue; }
    const parts = s.split(/(?<=[、，,])/).filter(Boolean);
    let buf = '';
    for (const p of parts) {
      if ((buf + p).length <= maxLen) buf += p;
      else {
        if (buf) out.push(...splitPhrase(buf, maxLen));
        buf = p;
      }
    }
    if (buf) out.push(...splitPhrase(buf, maxLen));
  }
  // 5字未満の短い塊は次とつなげる（一瞬しか出ない字幕を防ぐ）
  const merged = [];
  for (let i = 0; i < out.length; i++) {
    const c = out[i];
    if (c.replace(/[、。，,！？!?]/g, '').length < 5 && i + 1 < out.length && (c + out[i + 1]).length <= maxLen + 2) {
      out[i + 1] = c + out[i + 1];
    } else merged.push(c);
  }
  return merged.map((c) => c.replace(/[。、，,]$/, ''));
}

export const srtTime = (sec) => {
  const ms = Math.max(0, Math.round(sec * 1000));
  const h = String(Math.floor(ms / 3600000)).padStart(2, '0');
  const m = String(Math.floor((ms % 3600000) / 60000)).padStart(2, '0');
  const s = String(Math.floor((ms % 60000) / 1000)).padStart(2, '0');
  return `${h}:${m}:${s},${String(ms % 1000).padStart(3, '0')}`;
};

// .env を読む（案件フォルダ → スキルフォルダの順）。値は表示しない。
export function loadEnv(jobDir) {
  for (const p of [path.join(jobDir || '.', '.env'), path.join(SKILL_DIR, '.env')]) {
    if (!fs.existsSync(p)) continue;
    for (const line of fs.readFileSync(p, 'utf8').split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
    }
  }
}
