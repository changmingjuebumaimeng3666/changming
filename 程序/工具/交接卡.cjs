// 交接卡.cjs — 每段活收尾留一张卡，供下一段或下一轮直接接手。
// 用法：node 交接卡.cjs "在弄什么" "做到哪" "下一步" "卡在哪" "从哪儿退回"
// 参数可留空字符串。只写文件，不读库、不改任何配置。
const fs = require('fs');
const path = require('path');

const DIR = 'D:\\deepseek工作区\\记忆\\交接';
const [doing, done, next, stuck, rollback] = process.argv.slice(2);

if (!doing) {
  console.log('用法: node 交接卡.cjs "在弄什么" "做到哪" "下一步" "卡在哪" "从哪儿退回"');
  process.exit(0);
}

const now = new Date();
const p = (n) => String(n).padStart(2, '0');
const date = `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}`;
const time = `${p(now.getHours())}:${p(now.getMinutes())}`;
const file = path.join(DIR, `${date}.md`);

fs.mkdirSync(DIR, { recursive: true });
if (!fs.existsSync(file)) {
  fs.writeFileSync(file, `# 交接卡 ${date}\n\n`, 'utf8');
}

const card = [
  `## ${time}`,
  `- 在弄什么：${doing || '—'}`,
  `- 做到哪：${done || '—'}`,
  `- 下一步：${next || '—'}`,
  `- 卡在哪：${stuck || '—'}`,
  `- 从哪儿退回：${rollback || '—'}`,
  '',
].join('\n');

fs.appendFileSync(file, card, 'utf8');
console.log(file);
