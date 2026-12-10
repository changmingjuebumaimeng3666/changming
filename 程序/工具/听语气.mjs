// 听语气.mjs — 把一段录音量成几组数，给长命读。
// 用法：node 听语气.mjs [wav路径]（不给路径就取语音目录里最新那份）
// 只读本地 wav（16k 单声道），不联网、不装库、纯算。
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const DIR = "D:\\deepseek工作区\\语音";

export function readWav(file) {
  const buf = readFileSync(file);
  if (buf.toString("latin1", 0, 4) !== "RIFF" || buf.toString("latin1", 8, 12) !== "WAVE") {
    throw new Error("不是 wav");
  }
  let pos = 12;
  let fmt = null;
  let data = null;
  while (pos + 8 <= buf.length) {
    const id = buf.toString("latin1", pos, pos + 4);
    const size = buf.readUInt32LE(pos + 4);
    const body = pos + 8;
    if (id === "fmt ") {
      fmt = {
        channels: buf.readUInt16LE(body + 2),
        sampleRate: buf.readUInt32LE(body + 4),
        bits: buf.readUInt16LE(body + 14),
      };
    } else if (id === "data") {
      data = buf.subarray(body, body + size);
    }
    pos = body + size + (size % 2);
  }
  if (!fmt || !data) throw new Error("wav 缺 fmt 或 data");
  const { channels, sampleRate, bits } = fmt;
  const bytes = bits / 8;
  const n = Math.floor(data.length / (channels * bytes));
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const off = i * channels * bytes;
    let v = 0;
    if (bits === 16) v = data.readInt16LE(off) / 32768;
    else if (bits === 8) v = (data[off] - 128) / 128;
    else if (bits === 24) {
      const b0 = data[off];
      const b1 = data[off + 1];
      const b2 = data[off + 2];
      v = ((b2 << 8) + b1 + (b0 / 256)) / 8388608;
    } else if (bits === 32) v = data.readInt32LE(off) / 2147483648;
    out[i] = v;
  }
  return { samples: out, sampleRate };
}

function pctOf(arr, p) {
  if (!arr.length) return 0;
  const s = [...arr].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.max(0, Math.floor(p * (s.length - 1))))];
}

function f0Of(frame, sr, fmin = 70, fmax = 400) {
  const minLag = Math.floor(sr / fmax);
  const maxLag = Math.floor(sr / fmin);
  let best = 0;
  let bestLag = 0;
  for (let lag = minLag; lag <= maxLag && lag < frame.length; lag++) {
    let sum = 0;
    for (let i = 0; i + lag < frame.length; i++) sum += frame[i] * frame[i + lag];
    const norm = sum / frame.length;
    if (norm > best) {
      best = norm;
      bestLag = lag;
    }
  }
  return bestLag ? sr / bestLag : 0;
}

export function analyze({ samples, sampleRate }) {
  const dur = samples.length / sampleRate;
  if (dur < 0.2) return { empty: true, dur: +dur.toFixed(2) };

  const win = Math.round(sampleRate * 0.064);
  const hop = Math.round(sampleRate * 0.02);
  const rmsList = [];
  const f0s = [];
  const meta = [];

  for (let start = 0; start + win <= samples.length; start += hop) {
    const frame = samples.subarray(start, start + win);
    let sum = 0;
    for (let i = 0; i < frame.length; i++) sum += frame[i] * frame[i];
    const rms = Math.sqrt(sum / frame.length);
    rmsList.push(rms);
    meta.push({ rms, start });
  }

  const peak = Math.max(...rmsList, 1e-9);
  const floor = Math.max(peak * 0.08, 0.003);

  let voicedDur = 0;
  for (const m of meta) {
    m.voiced = m.rms >= floor;
    if (!m.voiced) continue;
    voicedDur += hop / sampleRate;
    const frame = samples.subarray(m.start, m.start + win);
    const f0 = f0Of(frame, sampleRate);
    if (f0 >= 70 && f0 <= 400) f0s.push(f0);
  }

  const pauses = [];
  let run = 0;
  for (const m of meta) {
    if (!m.voiced) run += hop / sampleRate;
    else {
      if (run >= 0.15) pauses.push(run);
      run = 0;
    }
  }
  if (run >= 0.15) pauses.push(run);

  const meanRms = rmsList.reduce((a, b) => a + b, 0) / Math.max(1, rmsList.length);
  const rmsVar =
    Math.sqrt(rmsList.reduce((a, b) => a + (b - meanRms) ** 2, 0) / Math.max(1, rmsList.length)) /
    Math.max(1e-6, meanRms);

  const p10 = pctOf(f0s, 0.1);
  const p90 = pctOf(f0s, 0.9);

  const tailLen = Math.max(3, Math.round(0.4 / (hop / sampleRate)));
  const tail = f0s.slice(-tailLen);
  let tailSlope = 0;
  if (tail.length >= 3) {
    const xs = tail.map((_, i) => i);
    const mx = xs.reduce((a, b) => a + b, 0) / xs.length;
    const my = tail.reduce((a, b) => a + b, 0) / tail.length;
    const num = xs.reduce((a, x, i) => a + (x - mx) * (tail[i] - my), 0);
    const den = xs.reduce((a, x) => a + (x - mx) ** 2, 0) || 1;
    const slope = num / den;
    tailSlope = 12 * Math.log2(Math.max(1, my + slope * tail.length) / Math.max(1, my));
  }

  return {
    empty: false,
    dur: +dur.toFixed(2),
    voiced: +voicedDur.toFixed(2),
    silenceRatio: +(1 - voicedDur / dur).toFixed(2),
    f0Mean: Math.round(f0s.reduce((a, b) => a + b, 0) / Math.max(1, f0s.length)),
    f0P10: Math.round(p10),
    f0P90: Math.round(p90),
    f0RangeSt: +(12 * Math.log2(Math.max(1, p90) / Math.max(1, p10))).toFixed(1),
    tailSlopeSt: +tailSlope.toFixed(1),
    pauses: pauses.map((p) => +p.toFixed(2)),
    longestPause: +(pauses.length ? Math.max(...pauses) : 0).toFixed(2),
    energyVar: +rmsVar.toFixed(2),
    frames: meta.length,
  };
}

function pickFile(arg) {
  if (arg) return arg;
  const files = readdirSync(DIR)
    .filter((n) => n.toLowerCase().endsWith(".wav"))
    .map((n) => ({ n, t: statSync(join(DIR, n)).mtimeMs }))
    .sort((a, b) => b.t - a.t);
  if (!files.length) throw new Error("语音目录里还没有录音");
  return join(DIR, files[0].n);
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  const file = pickFile(process.argv[2]);
  const r = analyze(readWav(file));
  const say = [];
  if (r.empty) say.push("这段几乎是空的，没抓到声音。");
  else {
    say.push(`时长 ${r.dur} 秒，说话 ${r.voiced} 秒，停顿占 ${Math.round(r.silenceRatio * 100)}%。`);
    say.push(`音高平均 ${r.f0Mean} 赫兹，跨度 ${r.f0RangeSt} 个半音。`);
    if (r.longestPause >= 1) say.push(`最长停顿 ${r.longestPause} 秒，想得比较久。`);
    if (r.tailSlopeSt > 2) say.push("句尾往上挑。");
    else if (r.tailSlopeSt < -2) say.push("句尾往下落。");
    else say.push("句尾是平的。");
    if (r.energyVar > 0.6) say.push("音量起伏大。");
  }
  console.log(say.join(""));
  console.log(JSON.stringify({ file, ...r }));
}
