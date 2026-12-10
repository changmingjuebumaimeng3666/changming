// 设定校：查「混设定」
// 用法：node D:\deepseek工作区\工具\设定校.cjs
// 规则：设定.md 的 TERMS 段里写「标准词|禁用的旧叫法」，脚本扫 写作\废土 下所有 md（不含设定.md），报出禁用词。

const fs = require('node:fs');
const path = require('node:path');

const ROOT = 'D:\\deepseek工作区\\写作\\废土';
const SETTING = path.join(ROOT, '设定.md');

function readTerms() {
  const src = fs.readFileSync(SETTING, 'utf8');
  const m = src.match(/<!-- TERMS([\s\S]*?)-->/);
  if (!m) return [];
  return m[1]
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#') && l.includes('|'))
    .map((l) => {
      const [good, bad] = l.split('|');
      return {
        good: good.trim(),
        bad: bad.split(/[,，、\s]+/).map((s) => s.trim()).filter(Boolean),
      };
    });
}

function listFiles(dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...listFiles(p));
    else if (e.name.endsWith('.md') && p !== SETTING) out.push(p);
  }
  return out;
}

const terms = readTerms();
if (!terms.length) {
  console.error('没读到 TERMS 段。');
  process.exit(1);
}

const files = listFiles(ROOT);
let hits = 0;

for (const f of files) {
  const lines = fs.readFileSync(f, 'utf8').split(/\r?\n/);
  lines.forEach((line, i) => {
    for (const t of terms) {
      for (const bad of t.bad) {
        if (line.includes(bad)) {
          hits++;
          console.log(`${path.relative(ROOT, f)}:${i + 1}  用了「${bad}」，应为「${t.good}」`);
          console.log(`    ${line.trim().slice(0, 60)}`);
        }
      }
    }
  });
}

console.log('');
console.log(`扫了 ${files.length} 个文件，${terms.length} 组术语，问题 ${hits} 处。`);
