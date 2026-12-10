import { parseTime } from './时间词.mjs';
const cases = ['上周三你说的那个','前天那件事','11月3日聊的','三个月前','前几天说的','这周','昨天','上个月','5天前'];
for (const c of cases) {
  const r = parseTime(c, new Date('2026-11-04T18:30:00+08:00'));
  console.log(c, '=>', r ? `${r.label} ${r.from}~${r.to} (${r.precision})` : 'null');
}
