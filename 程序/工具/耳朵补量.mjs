// 耳朵补量：只量不转写（默认），可选给最近 N 段补转写。
// 用法：node 耳朵补量.mjs [--asr 30]
// 只读 wav、只写 档案.json（写前由调用方备份）。
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { readWav, analyze } from "./听语气.mjs";
import { 静默 } from '../核心/日志.js'

const ROOT = "D:\\deepseek工作区";
const DIR = path.join(ROOT, "语音");
const DB = path.join(DIR, "档案.json");
const PROFILE = "C:\\Users\\孙逸涛\\.dsh\\profiles\\desktop\\package.json";
const MODEL = "D:\\dshvm\\models\\csukuangfj\\sherpa-onnx-sense-voice-zh-en-ja-ko-yue-2024-07-17";

const args = process.argv.slice(2);
const asrIdx = args.indexOf("--asr");
const ASR_LIMIT = asrIdx >= 0 ? Math.max(0, Number(args[asrIdx + 1] || 0)) : 0;

const requireFromProfile = createRequire(pathToFileURL(PROFILE).href);
let rec = null;
function recognizer() {
  if (rec) return rec;
  const sherpa = requireFromProfile("sherpa-onnx-node");
  rec = new sherpa.OfflineRecognizer({
    featConfig: { sampleRate: 16000, featureDim: 80 },
    modelConfig: {
      senseVoice: { model: MODEL + "\\model.int8.onnx", language: "zh", useInverseTextNormalization: 1 },
      tokens: MODEL + "\\tokens.txt",
      provider: "cpu",
      debug: 0,
    },
  });
  return rec;
}

function transcribe(samples, sampleRate) {
  try {
    const r = recognizer();
    const stream = r.createStream();
    try {
      stream.acceptWaveform({ samples, sampleRate });
      r.decode(stream);
      return (r.getResult(stream).text || "").trim();
    } finally {
      try { stream.free(); } catch (e) { 静默(e, '耳朵补量') }
    }
  } catch (e) {
    console.error(`转写失败：${e.message}`);
    return "";
  }
}

const db = fs.existsSync(DB) ? JSON.parse(fs.readFileSync(DB, "utf8").replace(/^\uFEFF/, "")) : { entries: [] };
const known = new Set(db.entries.map((e) => e.file));
const all = fs.readdirSync(DIR).filter((f) => f.endsWith(".wav"));
const pending = all.filter((f) => !known.has(f));
pending.sort((a, b) => fs.statSync(path.join(DIR, a)).mtimeMs - fs.statSync(path.join(DIR, b)).mtimeMs);

const asrFrom = Math.max(0, pending.length - ASR_LIMIT);
let added = 0, failed = 0, transcribed = 0;

for (let i = 0; i < pending.length; i++) {
  const f = pending[i];
  const full = path.join(DIR, f);
  let metrics = null, wavData = null;
  try {
    wavData = readWav(full);
    metrics = analyze(wavData);
  } catch (e) {
    failed++;
    continue;
  }
  const text = i >= asrFrom && wavData ? transcribe(wavData.samples, wavData.sampleRate) : "";
  if (text) transcribed++;
  db.entries.push({
    file: f,
    t: fs.statSync(full).mtime.toISOString().slice(0, 19).replace("T", " "),
    dur: metrics.dur,
    voiced: metrics.voiced,
    silence: metrics.silenceRatio,
    f0Mean: metrics.f0Mean,
    f0Range: metrics.f0RangeSt,
    tail: metrics.tailSlopeSt,
    energyVar: metrics.energyVar,
    text,
  });
  added++;
  if (added % 200 === 0) {
    fs.writeFileSync(DB, JSON.stringify(db, null, 2), "utf8");
    console.log(`progress ${added}/${pending.length}`);
  }
}

fs.writeFileSync(DB, JSON.stringify(db, null, 2), "utf8");

const solid = db.entries.filter((e) => (e.voiced ?? 0) >= 1.5 && e.f0Mean);
const avg = (arr) => arr.reduce((a, b) => a + b, 0) / (arr.length || 1);
const base = solid.length ? {
  n: solid.length,
  f0: Math.round(avg(solid.map((e) => e.f0Mean))),
  range: +avg(solid.map((e) => e.f0Range ?? 0)).toFixed(1),
  silence: +(avg(solid.map((e) => e.silence ?? 0)) * 100).toFixed(0),
  energy: +avg(solid.map((e) => e.energyVar ?? 0)).toFixed(2),
} : null;

console.log(`新量 ${added} 段（失败 ${failed}），其中转写 ${transcribed} 段；档案共 ${db.entries.length} 段。`);
if (base) console.log(`基线（${base.n} 段有效）：音高 ${base.f0}Hz，跨度 ${base.range} 半音，停顿 ${base.silence}%，起伏 ${base.energy}`);
