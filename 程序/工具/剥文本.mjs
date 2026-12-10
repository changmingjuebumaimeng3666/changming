import fs from 'node:fs';

const f = process.argv[2];
const html = fs.readFileSync(f, 'utf8');
// 去掉 script/style，再去标签
const body = html
  .replace(/<script[\s\S]*?<\/script>/gi, ' ')
  .replace(/<style[\s\S]*?<\/style>/gi, ' ')
  .replace(/<[^>]+>/g, '\n')
  .replace(/&nbsp;/g, ' ')
  .replace(/&ldquo;|&rdquo;/g, '“')
  .replace(/&[a-z]+;/g, ' ')
  .split('\n')
  .map((s) => s.trim())
  .filter((s) => s.length > 0);

const text = body.join('\n');
const i = text.indexOf('天心第一');
const start = i > 0 ? i : 0;
console.log(text.slice(start, start + 3000));
