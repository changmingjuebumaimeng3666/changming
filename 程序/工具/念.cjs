// 念.cjs：订阅 voice-mode 的 SSE，把 audio 事件用 ffplay 播出来。
// 0.4：不依赖 netstat（沙箱里子进程管道会被拦），直接扫 49000-65535 找 voice-mode。
const http = require('node:http');
const { spawn } = require('node:child_process');
const { writeFileSync, mkdtempSync, unlinkSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');

const FFPLAY = 'C:\\Users\\孙逸涛\\.dsh\\tools\\ffmpeg\\bin\\ffplay.exe';
const dir = mkdtempSync(join(tmpdir(), 'tts-'));
let n = 0;
const queue = [];
let playing = false;

function play(file) {
  queue.push(file);
  if (playing) return;
  playing = true;
  const next = () => {
    const f = queue.shift();
    if (!f) { playing = false; return; }
    const p = spawn(FFPLAY, ['-autoexit', '-nodisp', '-loglevel', 'quiet', f], { stdio: 'ignore' });
    p.on('exit', () => { try { unlinkSync(f); } catch {} next(); });
  };
  next();
}

function probe(port) {
  return new Promise((resolve) => {
    const req = http.get({ host: '127.0.0.1', port, path: '/voice-mode/status' }, (res) => {
      let b = '';
      res.on('data', (d) => (b += d));
      res.on('end', () => resolve(b.includes('dsh-voice-mode')));
    });
    req.on('error', () => resolve(false));
    req.setTimeout(200, () => { req.destroy(); resolve(false); });
  });
}

async function findPort() {
  const from = 49000, to = 65535, batch = 400;
  for (let start = from; start <= to; start += batch) {
    const ports = [];
    for (let p = start; p < Math.min(start + batch, to + 1); p++) ports.push(p);
    const hits = await Promise.all(ports.map(async (p) => ((await probe(p)) ? p : 0)));
    const good = hits.filter(Boolean);
    if (good.length) { console.log(new Date().toISOString(), 'found', good.join(',')); return good[0]; }
  }
  return null;
}

function listen(port) {
  const req = http.get({ host: '127.0.0.1', port, path: `/voice-mode/stream?tabId=cli-${Date.now()}` }, (res) => {
    console.log(new Date().toISOString(), 'connected', port, res.statusCode);
    // 这条流可能被半路掐断而不报错，60 秒主动换一条新的
    const rotate = setTimeout(() => { try { req.destroy(); } catch {} setTimeout(loop, 300); }, 60000);
    let buf = '';
    res.setEncoding('utf8');
    res.on('data', (d) => {
      buf += d;
      const parts = buf.split('\n\n');
      buf = parts.pop() ?? '';
      for (const block of parts) {
        const evLine = block.split('\n').find((l) => l.startsWith('event:'));
        const dataLine = block.split('\n').find((l) => l.startsWith('data:'));
        if (!evLine || !dataLine) continue;
        const ev = evLine.slice(6).trim();
        if (ev !== 'audio') { if (process.env.NIAN_DEBUG) console.log('ev', ev, dataLine.slice(5, 160)); continue; }
        if (ev !== 'audio') continue;
        try {
          const o = JSON.parse(dataLine.slice(5).trim());
          if (!o.audio) continue;
          const file = join(dir, `s${n++}.wav`);
          writeFileSync(file, Buffer.from(o.audio, 'base64'));
          play(file);
        } catch {}
      }
    });
    res.on('end', () => { console.log('stream end'); setTimeout(loop, 1500); });
  });
  req.on('error', () => setTimeout(loop, 3000));
  req.setTimeout(0);
}

async function loop() {
  const port = await findPort();
  if (!port) { console.log('no port, retry'); setTimeout(loop, 5000); return; }
  listen(port);
}

loop();
