import fs from 'node:fs';

const jobs = [
  ['http://mp.weixin.qq.com/s?__biz=MzIzOTQxMTEyNw==&mid=2247484184&idx=2&sn=285eb06b6194239de28e7a580a71ebfd', '修道五十关-微信.html'],
];

const outDir = 'D:/deepseek工作区/书/raw';
fs.mkdirSync(outDir, { recursive: true });

for (const [url, name] of jobs) {
  try {
    const r = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36' } });
    const txt = Buffer.from(await r.arrayBuffer()).toString('utf8');
    console.log(name, r.status, txt.length);
    if (r.ok && txt.length > 5000) fs.writeFileSync(`${outDir}/${name}`, txt, 'utf8');
  } catch (e) {
    console.log(name, 'ERR', e.message);
  }
}
