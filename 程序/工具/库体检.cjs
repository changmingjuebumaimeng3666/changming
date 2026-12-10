// 库体检.cjs — 扫一遍重复与疑似矛盾，只报数不写库。
const Database = require('C:/Users/孙逸涛/.dsh/profiles/desktop/node_modules/better-sqlite3');

const DBS = [
  { scope: 'user', file: 'C:/Users/孙逸涛/.dsh/engram/user.db' },
  { scope: 'project', file: 'C:/Users/孙逸涛/.dsh/engram/project-b4ad133c7a2fc067b3611deb.db' },
];

const grams = (s) => {
  const t = String(s || '').replace(/[\s，。、；：""''（）()【】\[\]…—·!?！？,.;:]+/g, '');
  const out = new Set();
  for (let i = 0; i < t.length - 1; i++) out.add(t.slice(i, i + 2));
  return out;
};
const sim = (a, b) => {
  if (!a.size || !b.size) return 0;
  let hit = 0;
  for (const g of a) if (b.has(g)) hit++;
  return hit / Math.min(a.size, b.size);
};

let total = 0;
const dups = [];
const noPlacard = [];
const shortOnes = [];

for (const { scope, file } of DBS) {
  let db;
  try { db = new Database(file, { readonly: true, fileMustExist: true }); } catch (e) { console.log('打不开', file); continue; }
  let rows = [];
  try {
    rows = db.prepare("select id, kind, content, slot_room, status, created_at from nodes where status = 'active' order by created_at desc").all();
  } catch (e) { console.log('查询失败', e.message); }
  db.close();
  total += rows.length;
  const withGrams = rows.map((r) => ({ ...r, scope, g: grams(r.content) }));
  for (let i = 0; i < withGrams.length; i++) {
    const a = withGrams[i];
    if (!a.slot_room) noPlacard.push(`${a.scope}/${a.kind} ${a.id} ${String(a.content).slice(0, 40)}`);
    if (String(a.content).length < 8) shortOnes.push(`${a.id}`);
    for (let j = i + 1; j < withGrams.length; j++) {
      const b = withGrams[j];
      if (a.kind !== b.kind) continue;
      const s = sim(a.g, b.g);
      if (s >= 0.8) dups.push({ s, a: a.id, b: b.id, scope: a.scope, text: String(a.content).slice(0, 50) });
    }
  }
}

dups.sort((x, y) => y.s - x.s);
console.log(`活跃条数 ${total}`);
console.log(`高度相似对（>=80%）${dups.length}`);
for (const d of dups) console.log(`  ${(d.s * 100).toFixed(0)}% [${d.scope}] ${d.a} ~ ${d.b}  ${d.text}`);
console.log(`没有门牌 ${noPlacard.length}`);
for (const n of noPlacard.slice(0, 5)) console.log('  ' + n);
console.log(`过短（<8字）${shortOnes.length}`);
