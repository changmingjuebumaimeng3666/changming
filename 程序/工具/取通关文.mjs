import fs from 'node:fs';

const outDir = 'D:/deepseek工作区/书/通关文';
fs.mkdirSync(outDir, { recursive: true });

function strip(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, '\n')
    .replace(/&nbsp;/g, ' ')
    .replace(/&[a-z]+;/g, ' ')
    .split('\n').map((s) => s.trim()).filter(Boolean).join('\n');
}

let ok = 0;
for (let i = 1; i <= 50; i++) {
  const n = String(i).padStart(2, '0');
  const url = `https://quanxue.cn/ct_daojia/tongguan/tongguan${n}.html`;
  try {
    const r = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0' } });
    if (!r.ok) { console.log(i, r.status); continue; }
    const html = Buffer.from(await r.arrayBuffer()).toString('utf8');
    const text = strip(html);
    const i0 = text.indexOf('关');
    const file = `${outDir}/ch${n}.txt`;
    fs.writeFileSync(file, text, 'utf8');
    ok++;
  } catch (e) { console.log(i, 'ERR', e.message); }
  await new Promise((s) => setTimeout(s, 250));
}
console.log('ok', ok);
