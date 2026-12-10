// 时间词.mjs — 把中文里的相对时间说法，解析成日期范围。
// 用法：node 时间词.mjs "上周三你说的那个"  → 打印 JSON
// 也可以被别的脚本 import：import { parseTime } from './时间词.mjs'
// 只做解析，不读库不改任何东西。

const DAY = 24 * 3600 * 1000;
const p = (n) => String(n).padStart(2, '0');
const fmt = (d) => `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const weekdayCn = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 日: 7, 天: 7 };

// 中文数字转阿拉伯数字，支持 一 ~ 九十九
const cnNum = { 一: 1, 二: 2, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, 十: 10 };
function toNum(s) {
  if (/^\d+$/.test(s)) return Number(s);
  if (s === '十') return 10;
  if (!s.includes('十')) return cnNum[s] ?? NaN;
  const [a, b] = s.split('十');
  const tens = a ? cnNum[a] : 1;
  const ones = b ? cnNum[b] : 0;
  return tens * 10 + ones;
}
const NUM = '(\\d{1,3}|[一二两三四五六七八九十]{1,3})';

function weekStart(d) {
  // 周一为一周开始
  const s = startOfDay(d);
  const w = (s.getDay() + 6) % 7;
  return addDays(s, -w);
}

export function parseTime(query, now = new Date()) {
  const q = String(query || '');
  const today = startOfDay(now);
  const mk = (label, from, to, precision) => ({ label, from: fmt(from), to: fmt(to), precision });

  let m;
  // 具体日期：11月3日 / 11-03 / 11/3
  if ((m = q.match(/(\d{1,2})\s*月\s*(\d{1,2})\s*[日号]/)) || (m = q.match(/\b(\d{1,2})[-/](\d{1,2})\b/))) {
    const mo = Number(m[1]), da = Number(m[2]);
    if (mo >= 1 && mo <= 12 && da >= 1 && da <= 31) {
      const y = now.getFullYear();
      const d = new Date(y, mo - 1, da);
      if (d.getTime() > today.getTime()) d.setFullYear(y - 1);
      return mk('具体某天', d, d, 'day');
    }
  }
  // 上周三 / 这周三 / 本周一
  if ((m = q.match(/(上上|上|这|本|下)?\s*周\s*([一二三四五六日天])/))) {
    const which = m[1] || '这';
    const target = weekdayCn[m[2]];
    let base = weekStart(now);
    if (which === '上') base = addDays(base, -7);
    if (which === '上上') base = addDays(base, -14);
    if (which === '下') base = addDays(base, 7);
    const d = addDays(base, target - 1);
    return mk('某一周的某天', d, d, 'day');
  }
  if (/(大前天)/.test(q)) return mk('大前天', addDays(today, -3), addDays(today, -3), 'day');
  if (/(前天)/.test(q)) return mk('前天', addDays(today, -2), addDays(today, -2), 'day');
  if (/(昨天|昨日)/.test(q)) return mk('昨天', addDays(today, -1), addDays(today, -1), 'day');
  if (/(今天|今日)/.test(q)) return mk('今天', today, today, 'day');
  if (/(明天)/.test(q)) return mk('明天', addDays(today, 1), addDays(today, 1), 'day');

  // N天前 / N 周前 / N 个月前
  if ((m = q.match(/(\d{1,3}|[一二两三四五六七八九十]{1,3})\s*天\s*(前|以前|之前)/))) {
    const n = toNum(m[1]);
    return mk(`${n} 天前`, addDays(today, -n), addDays(today, -n), 'day');
  }
  if ((m = q.match(/(\d{1,2}|[一二两三四五六七八九十]{1,3})\s*(周|星期)\s*(前|以前|之前)/))) {
    const n = toNum(m[1]) * 7;
    return mk(`${m[1]} 周前`, addDays(today, -n), addDays(today, -n), 'day');
  }
  if ((m = q.match(/(\d{1,2}|[一二两三四五六七八九十]{1,3})\s*个?\s*月\s*(前|以前|之前)/))) {
    const n = toNum(m[1]);
    const d = new Date(now.getFullYear(), now.getMonth() - n, 1);
    const e = new Date(d.getFullYear(), d.getMonth() + 1, 0);
    return mk(`${n} 个月前`, d, e, 'month');
  }

  // 区间类
  if (/(上上周|上上个?星期)/.test(q)) {
    const s = addDays(weekStart(now), -14);
    return mk('上上周', s, addDays(s, 6), 'week');
  }
  if (/(上周|上星期)/.test(q)) {
    const s = addDays(weekStart(now), -7);
    return mk('上周', s, addDays(s, 6), 'week');
  }
  if (/(这周|本周|这一周)/.test(q)) {
    const s = weekStart(now);
    return mk('这周', s, addDays(s, 6), 'week');
  }
  if (/(上个月|上月)/.test(q)) {
    const s = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const e = new Date(now.getFullYear(), now.getMonth(), 0);
    return mk('上个月', s, e, 'month');
  }
  if (/(这个月|本月)/.test(q)) {
    const s = new Date(now.getFullYear(), now.getMonth(), 1);
    const e = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    return mk('这个月', s, e, 'month');
  }
  if (/(前几天|前些天|前阵子)/.test(q)) return mk('前几天', addDays(today, -7), addDays(today, -1), 'range');
  if (/(最近|这两天|这几天)/.test(q)) return mk('最近', addDays(today, -3), today, 'range');

  return null;
}

// CLI
import { pathToFileURL } from 'node:url';
const isMain = process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url;
if (isMain) {
  const q = process.argv.slice(2).join(' ');
  if (!q) {
    console.log('用法: node 时间词.mjs "上周三你说的那个"');
    process.exit(0);
  }
  console.log(JSON.stringify({ query: q, time: parseTime(q) }, null, 2));
}
