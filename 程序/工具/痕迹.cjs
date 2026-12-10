// 痕迹.cjs —— 把「哪天动了什么、为什么、谁动的」记成一本账。
// 用法：
//   node 痕迹.cjs                 # 扫今天
//   node 痕迹.cjs --from 2026-11-09 --to 2026-11-11
//   node 痕迹.cjs --dry
//
// 原因与「谁」从 记忆\痕迹\附注\<日期>.json 取，格式：
//   {"工具\\痕迹.cjs": {"谁":"我","为什么":"建账本"}}
// 没写附注的记「原因待补」，方便以后补。

const fs = require('node:fs');
const path = require('node:path');

const ROOT = 'D:\\deepseek工作区';
const DSH = 'C:\\Users\\孙逸涛\\.dsh\\profiles\\desktop';
const OUT_DIR = path.join(ROOT, '记忆', '痕迹');
const NOTE_DIR = path.join(OUT_DIR, '附注');

const argv = process.argv.slice(2);
const dry = argv.includes('--dry');
const getArg = (k) => {
  const i = argv.indexOf(k);
  return i >= 0 ? argv[i + 1] : null;
};
const today = new Date().toISOString().slice(0, 10);
const from = getArg('--from') || today;
const to = getArg('--to') || today;

const WATCH = ['工具', '画', '论文', '书'].map((d) => path.join(ROOT, d));
const WATCH_FILES = [
  path.join(DSH, 'node_modules', '@kenz1117', 'dsh-engram', 'lib', 'index.js'),
  path.join(DSH, 'package.json'),
  path.join(DSH, 'cordis.patch.yml'),
  path.join(ROOT, '怎么样捞长命.txt'),
  path.join(ROOT, '记忆', '我.md'),
];
const SKIP = /node_modules|\.git|\\_tmp\\|\\临时\\|\.bak|\.tmp$|\.mp4$|\.wav$|\.jpg$|\.png$|\.ppm$|\.rgb$|\.f32$/i;

const [a, b] = [
  new Date(`${from}T00:00:00+08:00`).getTime(),
  new Date(`${to}T23:59:59.999+08:00`).getTime(),
];

function walk(dir, out) {
  let ents = [];
  try {
    ents = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const e of ents) {
    const p = path.join(dir, e.name);
    if (SKIP.test(p)) continue;
    if (e.isDirectory()) walk(p, out);
    else out.push(p);
  }
}

const rel = (p) =>
  p.startsWith(ROOT) ? path.relative(ROOT, p) : p.startsWith(DSH) ? 'dsh-profile\\' + path.relative(DSH, p) : p;

const loadNote = (day) => {
  try {
    return JSON.parse(fs.readFileSync(path.join(NOTE_DIR, `${day}.json`), 'utf8').replace(/^\uFEFF/, ''));
  } catch {
    return {};
  }
};

const hits = [];
for (const d of WATCH) {
  const files = [];
  walk(d, files);
  for (const f of files) {
    try {
      const st = fs.statSync(f);
      if (st.mtimeMs >= a && st.mtimeMs <= b) hits.push({ p: f, t: st.mtimeMs });
    } catch {}
  }
}
for (const f of WATCH_FILES) {
  try {
    const st = fs.statSync(f);
    if (st.mtimeMs >= a && st.mtimeMs <= b) hits.push({ p: f, t: st.mtimeMs });
  } catch {}
}
hits.sort((x, y) => x.t - y.t);

const note = loadNote(to);
const lines = hits.map((h) => {
  const r = rel(h.p);
  const n = note[r] || {};
  return `- ${new Date(h.t).toISOString().slice(0, 10)}｜${n['谁'] || '我'}｜${r}｜${n['为什么'] || '原因待补'}`;
});

if (!lines.length) {
  console.log(`${from}~${to} 没有白名单内的改动，没写账。`);
  process.exit(0);
}
if (dry) {
  console.log(`[dry] 会写进 记忆\\痕迹\\${to.slice(0, 4)}.md：`);
  console.log(lines.join('\n'));
  process.exit(0);
}

fs.mkdirSync(NOTE_DIR, { recursive: true });
const outFile = path.join(OUT_DIR, `${to.slice(0, 4)}.md`);
const header = `# 痕迹 ${to.slice(0, 4)}\n\n一行一条：日期｜谁｜动了什么｜为什么。\n\n`;
const body = fs.existsSync(outFile) ? fs.readFileSync(outFile, 'utf8').replace(/^\uFEFF/, '') : header;
const seen = new Set(body.split(/\r?\n/).map((s) => s.trim()));
const add = lines.filter((l) => !seen.has(l.trim()));
if (!add.length) {
  console.log('这些都已经记过了，没有新账。');
  process.exit(0);
}
fs.writeFileSync(outFile, body.replace(/\s*$/, '\n') + add.join('\n') + '\n', 'utf8');
console.log(`记了 ${add.length} 条 → ${outFile}`);
