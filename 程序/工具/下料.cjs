// 下料：Breeze TTS2 部署所需文件（只下载，不安装）
// 用法: node 下料.cjs
const fs = require('fs');
const path = require('path');
const { Readable } = require('stream');
const { pipeline } = require('stream/promises');

const OUT = process.argv[2] || 'D:\\deepseek工作区\\_breeze\\downloads';

const FILES = [
  {
    name: 'breeze-tts-2-q4_k.gguf',
    url: 'https://hf-mirror.com/audio-cpp/audio.cpp-gguf/resolve/main/Breeze-TTS-2-GGUF/breeze-tts-2-q4_k.gguf',
    size: 4459531840,
  },
  {
    name: 'Breeze-TTS-2-GGUF-LICENSE',
    url: 'https://hf-mirror.com/audio-cpp/audio.cpp-gguf/resolve/main/Breeze-TTS-2-GGUF/LICENSE',
    size: 18718,
  },
  {
    name: 'Breeze-TTS-2-GGUF-NOTICE',
    url: 'https://hf-mirror.com/audio-cpp/audio.cpp-gguf/resolve/main/Breeze-TTS-2-GGUF/NOTICE',
    size: 146,
  },
  {
    name: 'breezetts2-main.zip',
    url: 'https://codeload.github.com/Emilia296/breezetts2/zip/refs/heads/main',
    size: null,
  },
  {
    name: 'vs_BuildTools.exe',
    url: 'https://aka.ms/vs/17/release/vs_BuildTools.exe',
    size: 4473832,
  },
];

function mb(n) { return (n / 1024 / 1024).toFixed(1); }

async function download(item) {
  const dest = path.join(OUT, item.name);
  const part = dest + '.part';
  let start = 0;
  if (fs.existsSync(part)) start = fs.statSync(part).size;
  if (fs.existsSync(dest) && item.size && fs.statSync(dest).size === item.size) {
    console.log('[skip]', item.name, 'already complete');
    return;
  }
  const headers = {};
  if (start > 0) headers['Range'] = `bytes=${start}-`;
  const res = await fetch(item.url, { headers, redirect: 'follow' });
  if (!res.ok && res.status !== 206) throw new Error(`${item.name}: HTTP ${res.status}`);
  const total = item.size || (start + Number(res.headers.get('content-length') || 0));
  let got = start;
  let lastPct = -10;
  const out = fs.createWriteStream(part, { flags: start > 0 ? 'a' : 'w' });
  const counter = new (require('stream').Transform)({
    transform(chunk, _enc, cb) {
      got += chunk.length;
      if (total) {
        const pct = Math.floor((got / total) * 100);
        if (pct >= lastPct + 10) { lastPct = pct; console.log(`[${item.name}] ${pct}% ${mb(got)}/${mb(total)} MB`); }
      }
      cb(null, chunk);
    },
  });
  await pipeline(Readable.fromWeb(res.body), counter, out);
  if (total && got !== total) throw new Error(`${item.name}: size mismatch ${got} != ${total}`);
  fs.renameSync(part, dest);
  console.log('[done]', item.name, mb(got), 'MB');
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  for (const f of FILES) {
    for (let attempt = 1; attempt <= 3; attempt++) {
      try { await download(f); break; }
      catch (e) {
        console.log('[fail]', f.name, attempt, e.message);
        if (attempt === 3) throw e;
        await new Promise((r) => setTimeout(r, 3000));
      }
    }
  }
  console.log('ALL DONE');
})().catch((e) => { console.error('FATAL', e); process.exit(1); });
