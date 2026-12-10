// 查重.cjs — 写库前先看一眼有没有说过同样的话。
// 用法：node 查重.cjs "要写的内容" [kind]
// 输出：库里最像的三条（同 kind 优先），带 id 与相似度，方便改成 update。
// 只读库，不写。

const path = require('path');
const Database = require('C:/Users/孙逸涛/.dsh/profiles/desktop/node_modules/better-sqlite3');

const DBS = [
  { scope: 'user', file: 'C:/Users/孙逸涛/.dsh/engram/user.db' },
  { scope: 'project', file: 'C:/Users/孙逸涛/.dsh/engram/project-b4ad0b31.db' },
];

const text = String(process.argv[2] || '').trim();
const kind = String(process.argv[3] || '').trim();
if (!text) { console.log('用法：node 查重.cjs "内容" [kind]'); process.exit(1); }

const grams = (s) => {
  const t = s.replace(/[\s，。、；：""''（）()【】\[\]…—·!?！？,.;:]+/g, '');
  const out = new Set();
  for (let i = 0; i < t.length - 1; i++) out.add(t.slice(i, i + 2));
  return out;
};
const mine = grams(text);
const sim = (a) => {
  if (!mine.size) return 0;
  const b = grams(a);
  if (!b.size) return 0;
  let hit = 0;
  for (const g of mine) if (b.has(g)) hit++;
  return hit / Math.min(mine.size, b.size);
};

const rows = [];
for (const { scope, file } of DBS) {
  let db;
  try { db = new Database(file, { readonly: true, fileMustExist: true }); } catch { continue; }
  try {
    const sql = kind
      ? `select id, kind, content, created_at, status from nodes where kind = ? and status != 'archived' order by created_at desc limit 400`
      : `select id, kind, content, created_at, status from nodes where status != 'archived' order by created_at desc limit 600`;
    const st = db.prepare(sql);
    for (const r of (kind ? st.all(kind) : st.all())) rows.push({ ...r, scope });
  } catch (e) {
    console.log('查询失败', file, e.message);
  }
  db.close();
}

const ranked = rows
  .map((r) => ({ ...r, s: sim(r.content) }))
  .filter((r) => r.s >= 0.45)
  .sort((a, b) => b.s - a.s)
  .slice(0, 3);

if (!ranked.length) {
  console.log('没找到像的，可以新建。');
} else {
  for (const r of ranked) {
    console.log(`${(r.s * 100).toFixed(0)}%  [${r.scope}/${r.kind}] ${r.id}`);
    console.log(`     ${String(r.content).replace(/\s+/g, ' ').slice(0, 90)}`);
  }
  console.log('\n像到这个程度的，先用 engram_update 改旧条，别另起一条。');
}
