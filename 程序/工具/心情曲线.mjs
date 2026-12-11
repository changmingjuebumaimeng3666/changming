// 心情曲线：只读。把每条记忆上的心情印记按天聚起来，给一句人话。
import { DatabaseSync } from "node:sqlite";
import { readdirSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { 静默 } from '../核心/日志.js'

const ROOT = "C:/Users/孙逸涛/.dsh/engram";
const OUT = "D:/deepseek工作区/记忆/心情曲线.json";
const DAYS = Number(process.argv[2] || 14);

const dbs = readdirSync(ROOT).filter((f) => f.endsWith(".db")).map((f) => join(ROOT, f));

const rows = [];
for (const db of dbs) {
  if (!existsSync(db)) continue;
  let conn;
  try {
    conn = new DatabaseSync(db, { readOnly: true });
    const has = conn.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='memory_affect'").get();
    if (!has) continue;
    const list = conn.prepare("SELECT node_id, p, a, d, energy, note, stamped_at FROM memory_affect").all();
    for (const r of list) rows.push({ ...r, db });
  } catch (e) {
    console.error("skip", db, e.message);
  } finally {
    try { conn?.close(); } catch (e) { 静默(e, '心情曲线') }
  }
}

const dayOf = (iso) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? null : `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const byDay = new Map();
for (const r of rows) {
  const day = dayOf(r.stamped_at);
  if (!day) continue;
  const hours = new Date(r.stamped_at).getHours();
  const cur = byDay.get(day) ?? { day, n: 0, p: 0, a: 0, d: 0, energy: 0, night: 0, notes: [] };
  cur.n += 1;
  cur.p += r.p ?? 0;
  cur.a += r.a ?? 0;
  cur.d += r.d ?? 0;
  cur.energy += r.energy ?? 0.5;
  if (hours >= 21 || hours < 3) cur.night += 1;
  if (typeof r.note === "string" && r.note.trim() !== "") cur.notes.push(r.note.trim());
  byDay.set(day, cur);
}

const days = [...byDay.values()]
  .map((d) => ({
    day: d.day,
    count: d.n,
    p: +(d.p / d.n).toFixed(3),
    a: +(d.a / d.n).toFixed(3),
    d: +(d.d / d.n).toFixed(3),
    energy: +(d.energy / d.n).toFixed(3),
    night: d.night,
    mood: (d.p / d.n) >= 0.35 && (d.d / d.n) >= 0.3 ? "松快" : (d.a / d.n) >= 0.3 && (d.d / d.n) < 0.3 ? "偏躁" : "稳",
    notes: d.notes.slice(0, 4),
  }))
  .sort((x, y) => (x.day < y.day ? 1 : -1))
  .slice(0, DAYS);

const level = (v) => (v >= 0.45 ? "高" : v >= 0.25 ? "中" : "低");
const phrase = (d) => {
  const mood = d.p >= 0.35 && d.d >= 0.3 ? "松快" : d.a >= 0.3 && d.d < 0.3 ? "上火" : d.p < 0.2 && d.a < 0.2 ? "平" : "紧";
  const density = d.count >= 8 ? "写得多" : d.count <= 2 ? "写得少" : "写得还行";
  const time = d.night >= d.count / 2 ? "夜里多" : "白天多";
  return `${d.day}：${mood}，${density}（${d.count} 条），${time}；愉悦${level(d.p)} 唤醒${level(d.a)} 掌控${level(d.d)}`;
};

const summary = days.slice(0, 7).map(phrase);
writeFileSync(OUT, JSON.stringify({ generatedAt: new Date().toISOString(), days, summary }, null, 2), "utf8");
console.log(summary.join("\n"));
console.log("---");
console.log("written", OUT, "days", days.length);
