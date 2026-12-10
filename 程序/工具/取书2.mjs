import fs from 'node:fs';

const jobs = [
  ['https://www.sdsdjxh.com/djxy/jwdj/824.html', '养真集.html'],
  ['https://www.shidianguji.com/book/SDZJ0498/chapter/1k9atc8696bd6', '太乙金华宗旨-天心第一.html'],
  ['https://www.shidianguji.com/zh/mid-page/7516286129033904138', '修道五十关.html'],
];

const outDir = 'D:/deepseek工作区/书/raw';
fs.mkdirSync(outDir, { recursive: true });

for (const [url, name] of jobs) {
  try {
    const r = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' } });
    const buf = Buffer.from(await r.arrayBuffer());
    const txt = buf.toString('utf8');
    console.log(name, r.status, buf.length);
    if (r.ok && buf.length > 2000) fs.writeFileSync(`${outDir}/${name}`, txt, 'utf8');
  } catch (e) {
    console.log(name, 'ERR', e.message);
  }
}
