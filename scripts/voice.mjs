// ナレーション音声を作る: node scripts/voice.mjs <案件フォルダ> [--provider edge|sapi|gemini] [--force]
//  edge   : Microsoft Edge の読み上げ（無料・キー不要・ネット必須。文章がMicrosoftに送られる）
//  sapi   : Windows 標準の音声（Haruka。オフライン・機械的な声）
//  gemini : Gemini TTS（.env の GEMINI_API_KEY が必要・x-goog-api-key ヘッダー）
// 出力: public/audio/<id>.wav（-16 LUFS にそろえた 48kHz）と manifest.json（長さ）
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import {FFMPEG, args, die, jobPaths, loadEnv, probe, readJson, run, speechBounds, ttsText, writeJson} from './lib.mjs';

async function edge(text, voice, rate, tmpDir) {
  const {MsEdgeTTS, OUTPUT_FORMAT} = await import('msedge-tts');
  const tts = new MsEdgeTTS({connectionTimeoutMs: 15000, synthesisTimeoutMs: 60000});
  try {
    await tts.setMetadata(voice || 'ja-JP-NanamiNeural', OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3);
    const esc = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const {audioFilePath} = await tts.toFile(tmpDir, esc, {rate: rate || '+10%'});
    return audioFilePath;
  } finally {
    tts.close();
  }
}

function sapi(text, rate, tmpDir) {
  if (process.platform !== 'win32') die('sapi は Windows 専用です');
  const txt = path.join(tmpDir, 'in.txt');
  const wav = path.join(tmpDir, 'sapi.wav');
  fs.writeFileSync(txt, text, 'utf8');
  const r = Math.max(-10, Math.min(10, Math.round((parseInt(rate || '0', 10) || 0) / 10)));
  const ps = `Add-Type -AssemblyName System.Speech; $s=New-Object System.Speech.Synthesis.SpeechSynthesizer;
$v=$s.GetInstalledVoices()|?{$_.VoiceInfo.Culture.Name -eq 'ja-JP'}|select -First 1; if($v){$s.SelectVoice($v.VoiceInfo.Name)};
$s.Rate=${r}; $s.SetOutputToWaveFile('${wav.replace(/'/g, "''")}'); $s.Speak([IO.File]::ReadAllText('${txt.replace(/'/g, "''")}',[Text.Encoding]::UTF8)); $s.Dispose()`;
  run('powershell', ['-NoProfile', '-NonInteractive', '-Command', ps]);
  return wav;
}

async function gemini(text, voice, tmpDir) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) die('GEMINI_API_KEY が .env にありません（案件フォルダかスキルフォルダの .env）');
  const model = process.env.GEMINI_TTS_MODEL || 'gemini-2.5-flash-preview-tts';
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST',
    headers: {'Content-Type': 'application/json', 'x-goog-api-key': key},
    body: JSON.stringify({
      contents: [{parts: [{text: `次の日本語を、ショート動画のナレーションとして明るくはっきり読み上げてください：${text}`}]}],
      generationConfig: {responseModalities: ['AUDIO'], speechConfig: {voiceConfig: {prebuiltVoiceConfig: {voiceName: voice || 'Kore'}}}},
    }),
  });
  if (!res.ok) die(`Gemini TTS エラー ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const j = await res.json();
  const b64 = j.candidates?.[0]?.content?.parts?.find((p) => p.inlineData)?.inlineData?.data;
  if (!b64) die('Gemini TTS の応答に音声がありません');
  const pcm = path.join(tmpDir, 'g.pcm');
  fs.writeFileSync(pcm, Buffer.from(b64, 'base64'));
  const wav = path.join(tmpDir, 'g.wav');
  run(FFMPEG, ['-y', '-f', 's16le', '-ar', '24000', '-ac', '1', '-i', pcm, wav]);
  return wav;
}

// 標準の声。だれが作っても同じ声になるよう、ここから外れたら知らせる
export const HOUSE_VOICE = {provider: 'edge', name: 'ja-JP-NanamiNeural'};

export async function makeVoices(P, flags = {}) {
  loadEnv(P.job);
  const s = readJson(P.script);
  const v = s.voice || {};
  const provider = flags.provider || v.provider || 'edge';
  const name = provider === 'edge' ? (v.name || HOUSE_VOICE.name) : v.name;
  if (provider !== HOUSE_VOICE.provider || name !== HOUSE_VOICE.name) {
    console.log(`  △ 標準の声（Edge TTS の ${HOUSE_VOICE.name}）と違う声で作ります: ${provider}${name ? ' / ' + name : ''}\n    作例や他の人の動画と声がそろいません。そろえたいときは台本の voice を {"provider":"edge","name":"${HOUSE_VOICE.name}"} にしてください`);
  }
  fs.mkdirSync(P.audio, {recursive: true});
  const manPath = path.join(P.audio, 'manifest.json');
  const man = fs.existsSync(manPath) ? readJson(manPath) : {};
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'svm-'));
  for (const sh of s.shots) {
    const text = ttsText(sh, s.yomi);
    const hash = crypto.createHash('sha1').update([provider, v.name, v.rate, text].join('|')).digest('hex');
    const out = path.join(P.audio, `${sh.id}.wav`);
    if (!flags.force && man[sh.id]?.hash === hash && fs.existsSync(out)) {
      console.log(`  ${sh.id}: 変更なし（${man[sh.id].duration.toFixed(2)}秒）`);
      continue;
    }
    const tmp = fs.mkdtempSync(path.join(tmpRoot, sh.id + '-'));
    let src;
    try {
      if (provider === 'edge') {
        // 通信の一時的な失敗で別の声に逃げないよう、同じ声のまま3回まで試す
        for (let i = 1; ; i++) {
          try { src = await edge(text, v.name, v.rate, tmp); break; }
          catch (e) { if (i >= 3) throw e; console.log(`  ${sh.id}: 失敗したので再試行します（${i}/3）`); await new Promise((r) => setTimeout(r, 3000 * i)); }
        }
      }
      else if (provider === 'sapi') src = sapi(text, v.rate, tmp);
      else if (provider === 'gemini') src = await gemini(text, v.name, tmp);
      else die(`provider「${provider}」は使えません（edge / sapi / gemini）`);
    } catch (e) {
      die(`${sh.id} の音声合成に失敗しました（${provider}）: ${e.message}\n  インターネットにつながっているか確かめて、もう一度実行してください（できた分は再利用されます）。\n  --provider sapi でも作れますが、Windows 標準の別の声（Haruka）になり、作例と声がそろいません`);
    }
    // 前後の無音を詰めて、音量を -16 LUFS にそろえる（同梱FFmpegにある atrim + loudnorm だけを使う）
    const b = speechBounds(src, probe(src).duration);
    run(FFMPEG, ['-y', '-i', src, '-af',
      `atrim=start=${b.start.toFixed(3)}:end=${b.end.toFixed(3)},asetpts=PTS-STARTPTS,loudnorm=I=-16:TP=-1.5:LRA=11`,
      '-ar', '48000', '-ac', '1', out]);
    const duration = probe(out).duration;
    man[sh.id] = {hash, duration, provider, text};
    console.log(`  ${sh.id}: ${duration.toFixed(2)}秒（${provider}）`);
  }
  fs.rmSync(tmpRoot, {recursive: true, force: true});
  for (const k of Object.keys(man)) if (!s.shots.some((x) => x.id === k)) delete man[k];
  writeJson(manPath, man);
  return man;
}

if (process.argv[1].endsWith('voice.mjs')) {
  const {pos, flags} = args();
  const P = jobPaths(pos[0]);
  console.log('▶ ナレーション音声を作成');
  await makeVoices(P, flags);
  console.log('✔ public/audio/ に保存しました');
}
