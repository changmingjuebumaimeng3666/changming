// tts-bridge.cjs  (ASCII only on purpose: Chinese text lives in the config json)
// Local OpenAI-compatible TTS endpoint in front of Breeze (audiocpp_server).
// POST /v1/audio/speech {input|text} -> MP3 (decoded from Breeze WAV).
// Long input is split into short pieces (Breeze is much faster and steadier on
// short sentences); pieces are synthesized two at a time and the PCM is
// concatenated back into one WAV before the MP3 encode.

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');

const CFG_PATH = path.join(__dirname, 'tts\u6865\u914d\u7f6e.json');
let cfg;
try {
  cfg = JSON.parse(fs.readFileSync(CFG_PATH, 'utf8'));
} catch {
  // 配置不进版本库：新用户得自己从 example 复制一份、填上引擎路径。
  console.error('缺少 ' + CFG_PATH + '：把 tts\u6865\u914d\u7f6e.example.json 复制成 tts\u6865\u914d\u7f6e.json，填好路径再用。');
  process.exit(2);
}

const BRIDGE_PORT = Number(process.env.TTS_BRIDGE_PORT || cfg.bridgePort || 7870);
const LOG = path.join(__dirname, '..', '_tmp', 'tts-bridge.log');
const FFMPEG = path.join(process.env.USERPROFILE || '', '.dsh', 'tools', 'ffmpeg', 'bin', 'ffmpeg.exe');

// A single piece never exceeds this many characters.
const MAX_PIECE = 55;
// How many pieces may be synthesized at the same time.
const PIECE_CONCURRENCY = 2;

function log(...a) {
  const line = new Date().toISOString() + ' ' + a.map(String).join(' ') + '\n';
  try { fs.appendFileSync(LOG, line); } catch {}
}

async function breezeAlive(ms = 1200) {
  try {
    const r = await fetch(`http://127.0.0.1:${cfg.breezePort}/v1/models`, { signal: AbortSignal.timeout(ms) });
    return r.ok;
  } catch { return false; }
}

let starting = null;
async function ensureBreeze() {
  if (await breezeAlive()) return true;
  if (!starting) {
    starting = (async () => {
      try { fs.mkdirSync(cfg.breezeTmp, { recursive: true }); } catch {}
      log('spawn breeze');
      try {
        spawn(cfg.breezeExe, ['--config', cfg.breezeCfg], {
          cwd: cfg.breezeCwd,
          env: { ...process.env, TEMP: cfg.breezeTmp, TMP: cfg.breezeTmp, TMPDIR: cfg.breezeTmp },
          stdio: 'ignore',
          windowsHide: true,
          detached: true,
        }).unref();
      } catch (e) { log('spawn failed', e && e.message); }
      const t0 = Date.now();
      while (Date.now() - t0 < 60000) {
        await new Promise((r) => setTimeout(r, 800));
        if (await breezeAlive(800)) { log('breeze ready in', Date.now() - t0, 'ms'); return true; }
      }
      log('breeze timeout');
      return false;
    })().finally(() => { starting = null; });
  }
  return starting;
}

async function synthWav(text) {
  const body = {
    model: 'breeze-tts-2',
    input: text,
    voice_ref: { type: 'path', path: cfg.voiceRef },
    reference_text: cfg.referenceText,
    instruction: cfg.instruction,
    seed: cfg.seed,
    temperature: cfg.temperature,
    guidance_scale: 1,
    text_chunk_size: 120,
  };
  const res = await fetch(`http://127.0.0.1:${cfg.breezePort}/v1/audio/speech`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error('breeze http ' + res.status);
  const raw = Buffer.from(await res.arrayBuffer());
  if (raw.length > 12 && raw.toString('ascii', 0, 4) === 'RIFF') return raw;
  throw new Error('unexpected audio payload');
}

// Cut on any punctuation, then pack the fragments back up to MAX_PIECE chars,
// so a piece is short enough to synthesize quickly but not choppy.
function splitText(s) {
  const rough = s.match(/[^\u3002\uFF01\uFF1F!?\uFF1B;\n\uFF0C,\u3001\uFF1A:]+[\u3002\uFF01\uFF1F!?\uFF1B;\n\uFF0C,\u3001\uFF1A:]?/g) || [s];
  const out = [];
  let cur = '';
  for (const r of rough) {
    const t = r.trim();
    if (!t) continue;
    if (cur && (cur + t).length > MAX_PIECE) { out.push(cur); cur = t; } else { cur += t; }
  }
  if (cur.trim()) out.push(cur.trim());
  return out.length ? out : [s];
}

function pcmData(wav) {
  let off = 12;
  while (off + 8 <= wav.length) {
    const id = wav.toString('ascii', off, off + 4);
    const size = wav.readUInt32LE(off + 4);
    if (id === 'data') return wav.subarray(off + 8, Math.min(wav.length, off + 8 + size));
    off += 8 + size + (size % 2);
  }
  throw new Error('no data chunk');
}

function wavWrap(pcm) {
  const h = Buffer.alloc(44);
  h.write('RIFF', 0, 'ascii');
  h.writeUInt32LE(36 + pcm.length, 4);
  h.write('WAVE', 8, 'ascii');
  h.write('fmt ', 12, 'ascii');
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20);
  h.writeUInt16LE(1, 22);
  h.writeUInt32LE(24000, 24);
  h.writeUInt32LE(24000 * 2, 28);
  h.writeUInt16LE(2, 32);
  h.writeUInt16LE(16, 34);
  h.write('data', 36, 'ascii');
  h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
}

function toMp3(wavBuf) {
  return new Promise((resolve, reject) => {
    const p = spawn(FFMPEG, ['-hide_banner', '-loglevel', 'error', '-f', 'wav', '-i', 'pipe:0', '-f', 'mp3', '-b:a', '96k', 'pipe:1'], { stdio: ['pipe', 'pipe', 'pipe'] });
    const out = [];
    const err = [];
    p.stdout.on('data', (c) => out.push(c));
    p.stderr.on('data', (c) => err.push(c));
    p.on('error', reject);
    p.on('close', (code) => {
      if (code === 0 && out.length) resolve(Buffer.concat(out));
      else reject(new Error('ffmpeg ' + code + ' ' + Buffer.concat(err).toString('utf8').slice(0, 200)));
    });
    p.stdin.end(wavBuf);
  });
}

// Find pauses in the synthesized take so a breath can be laid into them.
function findGaps(wavBuf) {
  return new Promise((resolve) => {
    const p = spawn(FFMPEG, ['-hide_banner', '-f', 'wav', '-i', 'pipe:0', '-af', 'silencedetect=n=-38dB:d=0.18', '-f', 'null', '-'], { stdio: ['pipe', 'pipe', 'pipe'] });
    const err = [];
    p.stderr.on('data', (c) => err.push(c));
    p.on('error', () => resolve([]));
    p.on('close', () => {
      const log = Buffer.concat(err).toString('utf8');
      const starts = [...log.matchAll(/silence_start:\s*([0-9.]+)/g)].map((m) => +m[1]);
      const ends = [...log.matchAll(/silence_end:\s*([0-9.]+)/g)].map((m) => +m[1]);
      const gaps = [];
      for (let i = 0; i < starts.length && i < ends.length; i++) {
        if (ends[i] - starts[i] >= 0.34) gaps.push([starts[i], ends[i]]);
      }
      resolve(gaps.slice(0, 4));
    });
    p.stdin.end(wavBuf);
  });
}

// Convert to mp3, laying a real breath into every sizeable pause.
async function toMp3WithBreath(wavBuf) {
  const gaps = await findGaps(wavBuf);
  if (!gaps.length) return toMp3(wavBuf);
  const dur = '0.18';
  const args = ['-hide_banner', '-loglevel', 'error', '-f', 'wav', '-i', 'pipe:0'];
  for (let i = 0; i < gaps.length; i++) args.push('-f', 'lavfi', '-t', dur, '-i', 'anoisesrc=c=pink:r=24000:a=0.02');
  const parts = [];
  const mixes = ['[0:a]'];
  gaps.forEach(([s, e], i) => {
    const src = 1 + i;
    const at = Math.round((s + 0.05) * 1000);
    const gain = Math.min(0.6, 0.35 + (e - s) * 0.25).toFixed(2);
    parts.push(`[${src}:a]highpass=f=800,lowpass=f=2800,afade=t=in:st=0:d=0.05,afade=t=out:st=0.10:d=0.08,volume=${gain}[g${i}]`);
    parts.push(`[g${i}]adelay=${at}|${at}[d${i}]`);
    mixes.push(`[d${i}]`);
  });
  parts.push(`${mixes.join('')}amix=inputs=${mixes.length}:duration=longest:normalize=0[mix]`);
  args.push('-filter_complex', parts.join(';'), '-map', '[mix]', '-f', 'mp3', '-b:a', '96k', 'pipe:1');

  return new Promise((resolve, reject) => {
    const p = spawn(FFMPEG, args, { stdio: ['pipe', 'pipe', 'pipe'] });
    const out = [];
    const err = [];
    p.stdout.on('data', (c) => out.push(c));
    p.stderr.on('data', (c) => err.push(c));
    p.on('error', reject);
    p.on('close', (code) => {
      if (code === 0 && out.length) resolve(Buffer.concat(out));
      else reject(new Error('ffmpeg breath ' + code + ' ' + Buffer.concat(err).toString('utf8').slice(0, 200)));
    });
    p.stdin.end(wavBuf);
  });
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const parts = [];
    req.on('data', (c) => parts.push(c));
    req.on('end', () => resolve(Buffer.concat(parts).toString('utf8')));
    req.on('error', reject);
  });
}

// Synthesize every piece, at most PIECE_CONCURRENCY in flight, keep the order.
async function synthAll(pieces) {
  const wavs = new Array(pieces.length);
  let next = 0;
  async function worker() {
    while (next < pieces.length) {
      const i = next++;
      wavs[i] = await synthWav(pieces[i]);
    }
  }
  const workers = [];
  for (let k = 0; k < Math.min(PIECE_CONCURRENCY, pieces.length); k++) workers.push(worker());
  await Promise.all(workers);
  if (wavs.length === 1) return wavs[0];
  return wavWrap(Buffer.concat(wavs.map((w) => pcmData(w))));
}

let queue = Promise.resolve();
let orderCounter = 0;
function serial(fn) {
  const run = queue.then(fn, fn);
  queue = run.then(() => {}, () => {});
  return run;
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'GET' && (req.url === '/v1/models' || req.url === '/health')) {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ object: 'list', data: [{ id: 'breeze-tts-2', object: 'model' }] }));
    return;
  }
  if (req.method !== 'POST') { res.writeHead(405); res.end(); return; }
  try {
    const raw = await readBody(req);
    let body = {};
    try { body = JSON.parse(raw || '{}'); } catch {}
    const text = String(body.input || body.text || '').trim();
    if (!text) {
      res.writeHead(400, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ error: 'text required' }));
      return;
    }
    const t0 = Date.now();
    const seq = ++orderCounter;
    const pieces = splitText(text);
    log('synth', seq, text.length, 'pieces', pieces.length, 'lens', pieces.map((p) => p.length).join(','), JSON.stringify(text.slice(0, 30)));
    const ok = await ensureBreeze();
    if (!ok) throw new Error('breeze not ready');
    const wav = await synthAll(pieces);
    const mp3 = await toMp3WithBreath(wav);
    log('done bytes', mp3.length, 'pieces', pieces.length, 'ms', Date.now() - t0);
    if (res.destroyed || req.aborted) { log('client-gone', seq); return; }
    res.writeHead(200, { 'content-type': 'audio/mpeg', 'content-length': mp3.length });
    res.end(mp3);
  } catch (e) {
    log('error', e && e.message);
    res.writeHead(500, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ error: String((e && e.message) || e) }));
  }
});

// 端口被占（2026-12-13）：说明已经有另一个桥在服务了——
// 壳和宿主里的语音宿主插件都可能拉它。两个同时起，第二个会 EADDRINUSE 崩掉。
// 这里改成安静退掉：已经在服务就够了，别把日志糊成一片红。
server.on('error', (e) => {
  if (e && e.code === 'EADDRINUSE') {
    log('bridge port busy, another instance is serving', BRIDGE_PORT)
    process.exit(0)
  }
  log('bridge error', e && e.message)
  process.exit(1)
})
server.listen(BRIDGE_PORT, '127.0.0.1', () => log('bridge listening', BRIDGE_PORT));
