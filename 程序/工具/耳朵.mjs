// 耳朵机制：把每次语音落下的 wav，量成数、转成字、归档成基线。
// 用法：
//   node 耳朵.mjs            处理新 wav，追加进档案，打印本段与基线的对照
//   node 耳朵.mjs --list     只列档案里已有的条目
// 档案：D:\deepseek工作区\语音\档案.json
// 转写在进程内跑（沙箱不许从这里再 spawn node），模型只在需要时加载一次。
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
      try {
        stream.free();
      } catch (e) { 静默(e, '耳朵') }
    }
  } catch (e) {
    console.error(`转写失败：${e.message}`);
    return "";
  }
}

const load = () => (fs.existsSync(DB) ? JSON.parse(fs.readFileSync(DB, "utf8").replace(/^\uFEFF/, "")) : { entries: [] });
const save = (db) => fs.writeFileSync(DB, JSON.stringify(db, null, 2), "utf8");

const db = load();
if (process.argv.includes("--list")) {
  for (const e of db.entries) console.log(`${e.t}  ${e.dur}s  说话${e.voiced}s  ${e.f0Mean}Hz  跨度${e.f0Range}  ${e.text || ""}`);
  console.log(`共 ${db.entries.length} 段`);
  process.exit(0);
}

const known = new Set(db.entries.map((e) => e.file));
const wavs = fs.readdirSync(DIR).filter((f) => f.endsWith(".wav")).sort();
let added = 0;

for (const f of wavs) {
  if (known.has(f)) continue;
  const full = path.join(DIR, f);
  const existing = db.entries.find((e) => e.file === f);

  let metrics = null;
  let wavData = null;
  try {
    wavData = readWav(full);
    metrics = analyze(wavData);
  } catch (e) {
    console.error(`量失败：${f} ${e.message}`);
  }

  const text = existing?.text || (wavData ? transcribe(wavData.samples, wavData.sampleRate) : "");

  db.entries.push({
    file: f,
    t: fs.statSync(full).mtime.toISOString().slice(0, 19).replace("T", " "),
    dur: metrics?.dur ?? existing?.dur ?? null,
    voiced: metrics?.voiced ?? existing?.voiced ?? null,
    silence: metrics?.silenceRatio ?? existing?.silence ?? null,
    f0Mean: metrics?.f0Mean ?? existing?.f0Mean ?? null,
    f0Range: metrics?.f0RangeSt ?? existing?.f0Range ?? null,
    tail: metrics?.tailSlopeSt ?? existing?.tail ?? null,
    energyVar: metrics?.energyVar ?? existing?.energyVar ?? null,
    text,
  });
  added++;
}

save(db);

const solid = db.entries.filter((e) => (e.voiced ?? 0) >= 1.5 && e.f0Mean);
const avg = (arr) => arr.reduce((a, b) => a + b, 0) / (arr.length || 1);
const base = solid.length
  ? {
      n: solid.length,
      f0: Math.round(avg(solid.map((e) => e.f0Mean))),
      range: +avg(solid.map((e) => e.f0Range ?? 0)).toFixed(1),
      silence: +(avg(solid.map((e) => e.silence ?? 0)) * 100).toFixed(0),
      energy: +avg(solid.map((e) => e.energyVar ?? 0)).toFixed(2),
    }
  : null;

console.log(`新收 ${added} 段，档案共 ${db.entries.length} 段。`);
if (base) console.log(`基线（${base.n} 段有效）：音高 ${base.f0}Hz，跨度 ${base.range} 半音，停顿 ${base.silence}%，起伏 ${base.energy}`);

const last = db.entries[db.entries.length - 1];
if (last && base && last.f0Mean) {
  const rel = [];
  if (Math.abs(last.f0Mean - base.f0) >= 12) rel.push(last.f0Mean > base.f0 ? "音高高于基线" : "音高低于基线");
  if ((last.f0Range ?? 0) - base.range >= 2) rel.push("起伏变大");
  if (base.range - (last.f0Range ?? 0) >= 2) rel.push("更平");
  if ((last.silence ?? 0) * 100 - base.silence >= 15) rel.push("停顿多");
  if (base.silence - (last.silence ?? 0) * 100 >= 15) rel.push("更连贯");
  console.log(
    `本段：音高 ${last.f0Mean}Hz，跨度 ${last.f0Range}，停顿 ${Math.round((last.silence ?? 0) * 100)}%，起伏 ${last.energyVar}` +
      (rel.length ? ` → ${rel.join("、")}` : " → 和基线接近"),
  );
  if (last.text) console.log(`说的是：${last.text}`);
}
