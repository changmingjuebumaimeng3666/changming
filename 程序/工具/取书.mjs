import fs from 'node:fs';

const titles = [
  ['無根樹解', '无根树解'],
  ['太乙金華宗旨', '太乙金华宗旨'],
  ['修道五十關', '修道五十关'],
  ['養真集', '养真集'],
];

const outDir = 'D:/deepseek工作区/书';
fs.mkdirSync(outDir, { recursive: true });

for (const [t, name] of titles) {
  const url = `https://zh.wikisource.org/w/index.php?title=${encodeURIComponent(t)}&action=raw`;
  try {
    const r = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0' } });
    const txt = await r.text();
    console.log(name, r.status, txt.length);
    if (r.ok && txt.length > 500) {
      fs.writeFileSync(`${outDir}/${name}.wiki.txt`, txt, 'utf8');
    }
  } catch (e) {
    console.log(name, 'ERR', e.message);
  }
}
