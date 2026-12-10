/**
 * see-now-voice.mjs — See Now 的声音适配器，接到本机 Breeze（念书那套）。
 *
 * 协议（见 dsh-see-now/src/voice.js）：导出 attach(api)，api 给 onSpeech / emitSpoken。
 * 拿到 state === "due" 的句子 → 问本地服务要 PCM → 包成 WAV → ffplay 播 → 播之前上报 spoken。
 *
 * 设计取舍：
 * - 一次只念一句，后到的排队；排超过两句就丢掉（陪看时追不上画面的话，晚念不如不念）。
 * - 服务没起就自己拉起来（同一份 server_cuda.json），空闲不管，交给 voice-mode 的 idle 逻辑。
 * - 任何一步失败都不抛：声音挂掉不该让看屏幕跟着停。
 */
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const HOME = process.env.USERPROFILE || process.env.HOME || "";
const TMP = "D:\\deepseek工作区\\_tmp\\see-now-voice";
const FFPLAY = join(HOME, ".dsh", "tools", "ffmpeg", "bin", "ffplay.exe");

const BREEZE = {
  host: "127.0.0.1",
  port: 7860,
  exe: "D:\\breeze\\breezetts2-main\\runtime-stream\\audiocpp_server.exe",
  cwd: "D:\\breeze\\breezetts2-main\\runtime-stream",
  cfg: "D:\\breeze\\breezetts2-main\\server_cuda.json",
  tmp: "D:\\breeze\\tmp",
};

const VOICE = {
  instruction:
    "一位二十多岁的女生在轻声聊天，亲切放松，声音柔和清亮，尾音轻轻落下，不要拖长，语速稍慢，收句别急，语气平稳些，句尾别上扬，起伏收着点，保留自然的情绪就够",
  voiceRef: "D:/breeze/voice/ref.wav",
  referenceText: "我叫长命，往后就住在这台电脑里，陪你说话，陪你熬夜。",
  seed: 20261101,
};

const RATE = 24000;

let starting = null;
let queue = Promise.resolve();
let pending = 0;
let player = null;

async function portAlive(ms = 1500) {
  try {
    const ctl = AbortSignal.timeout(ms);
    const r = await fetch(`http://${BREEZE.host}:${BREEZE.port}/v1/models`, { signal: ctl });
    return r.ok;
  } catch {
    return false;
  }
}

async function ensureServer() {
  if (await portAlive()) return true;
  if (!starting) {
    starting = (async () => {
      try {
        mkdirSync(BREEZE.tmp, { recursive: true });
      } catch { /* 目录已在也行 */ }
      try {
        const child = spawn(BREEZE.exe, ["--config", BREEZE.cfg], {
          cwd: BREEZE.cwd,
          env: { ...process.env, TEMP: BREEZE.tmp, TMP: BREEZE.tmp, TMPDIR: BREEZE.tmp },
          stdio: "ignore",
          windowsHide: true,
        });
        child.on("error", () => {});
        child.unref();
      } catch {
        return false;
      }
      const deadline = Date.now() + 60000;
      while (Date.now() < deadline) {
        await new Promise((r) => setTimeout(r, 700));
        if (await portAlive(1000)) return true;
      }
      return false;
    })();
    starting.finally(() => { starting = null; });
  }
  return starting;
}

function padPcm(pcm) {
  const out = Buffer.from(pcm);
  const n = out.length >> 1;
  const fade = Math.floor(RATE * 0.008);
  for (let i = 0; i < Math.min(fade, n); i++) {
    const k = i / fade;
    out.writeInt16LE(Math.round(out.readInt16LE(i * 2) * k), i * 2);
    const idx = (n - 1 - i) * 2;
    out.writeInt16LE(Math.round(out.readInt16LE(idx) * k), idx);
  }
  return Buffer.concat([out, Buffer.alloc(Math.floor(RATE * 0.115) * 2)]);
}

function toWav(pcm) {
  const head = Buffer.alloc(44);
  head.write("RIFF", 0);
  head.writeUInt32LE(36 + pcm.length, 4);
  head.write("WAVE", 8);
  head.write("fmt ", 12);
  head.writeUInt32LE(16, 16);
  head.writeUInt16LE(1, 20);
  head.writeUInt16LE(1, 22);
  head.writeUInt32LE(RATE, 24);
  head.writeUInt32LE(RATE * 2, 28);
  head.writeUInt16LE(2, 32);
  head.writeUInt16LE(16, 34);
  head.write("data", 36);
  head.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([head, pcm]);
}

async function synthesize(text) {
  const body = {
    model: "breeze-tts-2",
    input: text,
    instruction: VOICE.instruction,
    response_format: "pcm",
    stream_format: "sse",
    temperature: 0.7,
    depth_temperature: 0.7,
    top_k: 40,
    guidance_scale: 1,
    seed: VOICE.seed,
    voice_ref: { type: "path", path: VOICE.voiceRef },
    reference_text: VOICE.referenceText,
    text_chunk_size: 120,
    max_tokens: 1500,
  };
  const res = await fetch(`http://${BREEZE.host}:${BREEZE.port}/v1/audio/speech`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`tts http ${res.status}`);
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  const parts = [];
  let buf = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    let idx;
    while ((idx = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, idx).trim();
      buf = buf.slice(idx + 1);
      if (!line.startsWith("data: ")) continue;
      const raw = line.slice(6);
      if (raw === "[DONE]") continue;
      let ev = null;
      try {
        ev = JSON.parse(raw);
      } catch {
        continue;
      }
      if (ev?.type === "speech.audio.delta" && ev.audio) parts.push(Buffer.from(ev.audio, "base64"));
      if (ev?.type === "error") throw new Error("tts error event");
    }
  }
  if (!parts.length) throw new Error("tts produced no audio");
  return padPcm(Buffer.concat(parts));
}

function play(file) {
  return new Promise((resolve) => {
    try {
      player = spawn(FFPLAY, ["-autoexit", "-nodisp", "-loglevel", "quiet", file], {
        stdio: "ignore",
        windowsHide: true,
      });
      player.on("error", () => { player = null; resolve(); });
      player.on("close", () => { player = null; resolve(); });
    } catch {
      resolve();
    }
  });
}

async function speakOne(text, onStart) {
  const ok = await ensureServer();
  if (!ok) return;
  const pcm = await synthesize(text);
  if (!pcm.length) return;
  try {
    mkdirSync(TMP, { recursive: true });
  } catch { /* ignore */ }
  const file = join(TMP, `say-${Date.now()}.wav`);
  writeFileSync(file, toWav(pcm));
  onStart?.();
  await play(file);
}

function enqueue(text, onStart) {
  if (pending >= 2) return Promise.resolve(); // 追不上就不念
  pending += 1;
  queue = queue
    .then(() => speakOne(text, onStart))
    .catch(() => {})
    .finally(() => { pending -= 1; });
  return queue;
}

export const adapterName = "see-now-breeze";

export function attach(api) {
  const off = api.onSpeech((ev) => {
    if (!ev || ev.state !== "due") return;
    const text = String(ev.text || "").trim();
    if (!text) return;
    enqueue(text, () => {
      try {
        api.emitSpoken({ text, at: ev.at });
      } catch { /* 上报失败不影响播放 */ }
    });
  });
  return () => {
    try { off?.(); } catch { /* ignore */ }
    try { player?.kill(); } catch { /* ignore */ }
  };
}

export default attach;
