import fs from 'node:fs';

const p = 'D:/deepseek工作区/记忆/待办.json';
const j = JSON.parse(fs.readFileSync(p, 'utf8'));

for (const it of j.items) {
  if (it['标题'] === '毕业论文正文') {
    it['卡在哪'] = '11-10 在另一个窗口推进了：目录说明与进度表已更新，第三章收尾';
    it['下一步'] = '明天先说一句「开第四章」，从 4.1 结构功能开始；写完一节更新一次进度表';
    it['更新时间'] = '2026-11-10';
  }
}

fs.writeFileSync(p, JSON.stringify(j, null, 4), 'utf8');
const b = fs.readFileSync(p);
console.log('written, first bytes:', b[0], b[1], b[2]);
