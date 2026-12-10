// 给 engram 插件加两样：检索的时间过滤、以及「按记忆 id 找原话」的新工具。
const fs = require('fs');

const P = 'C:\\Users\\孙逸涛\\.dsh\\profiles\\desktop\\node_modules\\@kenz1117\\dsh-engram\\lib\\index.js';
let src = fs.readFileSync(P, 'utf8');
const before = src.length;
const steps = [];
function must(cond, name) {
  if (!cond) { console.error('FAIL anchor: ' + name); process.exit(1); }
  steps.push(name);
}

const HELPERS = [
  '// ==== 补丁：时间过滤与原话回溯（2026-11-04） ====',
  'const QUOTE_DIR = "D:\\\\deepseek工作区\\\\记忆\\\\原话";',
  'function cnNumParse(s) {',
  '\tconst map = { 一: 1, 二: 2, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, 十: 10 };',
  '\tif (/^\\d+$/.test(s)) return Number(s);',
  '\tif (s === "十") return 10;',
  '\tif (!s.includes("十")) return map[s] ?? NaN;',
  '\tconst parts = s.split("十");',
  '\tconst tens = parts[0] ? map[parts[0]] : 1;',
  '\tconst ones = parts[1] ? map[parts[1]] : 0;',
  '\treturn tens * 10 + ones;',
  '}',
  'function dayOf(d) {',
  '\tconst p = (n) => String(n).padStart(2, "0");',
  '\treturn d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());',
  '}',
  'function parseQueryTime(query, now) {',
  '\tconst q = String(query || "");',
  '\tconst today = new Date(now.getFullYear(), now.getMonth(), now.getDate());',
  '\tconst add = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);',
  '\tconst one = (d) => ({ from: dayOf(d), to: dayOf(d) });',
  '\tlet m;',
  '\tif ((m = q.match(/(\\d{1,2})\\s*月\\s*(\\d{1,2})\\s*[日号]/))) {',
  '\t\tconst d = new Date(now.getFullYear(), Number(m[1]) - 1, Number(m[2]));',
  '\t\tif (d.getTime() > today.getTime()) d.setFullYear(now.getFullYear() - 1);',
  '\t\treturn one(d);',
  '\t}',
  '\tif (/(前天)/.test(q)) return one(add(today, -2));',
  '\tif (/(昨天|昨日)/.test(q)) return one(add(today, -1));',
  '\tif (/(今天|今日)/.test(q)) return one(today);',
  '\tif ((m = q.match(/(\\d{1,3}|[一二两三四五六七八九十]{1,3})\\s*天\\s*(前|以前|之前)/))) {',
  '\t\tconst n = cnNumParse(m[1]);',
  '\t\tif (!isNaN(n)) return one(add(today, -n));',
  '\t}',
  '\tif (/(前几天|前些天|前阵子)/.test(q)) return { from: dayOf(add(today, -7)), to: dayOf(add(today, -1)) };',
  '\tif (/(这周|本周)/.test(q)) {',
  '\t\tconst w = (today.getDay() + 6) % 7;',
  '\t\tconst s = add(today, -w);',
  '\t\treturn { from: dayOf(s), to: dayOf(add(s, 6)) };',
  '\t}',
  '\tif (/(上周|上星期)/.test(q)) {',
  '\t\tconst w = (today.getDay() + 6) % 7;',
  '\t\tconst s = add(add(today, -w), -7);',
  '\t\treturn { from: dayOf(s), to: dayOf(add(s, 6)) };',
  '\t}',
  '\tif (/(上个月|上月)/.test(q)) {',
  '\t\tconst s = new Date(now.getFullYear(), now.getMonth() - 1, 1);',
  '\t\tconst e = new Date(now.getFullYear(), now.getMonth(), 0);',
  '\t\treturn { from: dayOf(s), to: dayOf(e) };',
  '\t}',
  '\treturn null;',
  '}',
  'function quotesNear(createdAtMs, spanMinutes) {',
  '\ttry {',
  '\t\tconst path = require("node:path");',
  '\t\tconst day = dayOf(new Date(createdAtMs));',
  '\t\tconst file = path.join(QUOTE_DIR, day + ".md");',
  '\t\tif (!fs.existsSync(file)) return [];',
  '\t\tconst lines = fs.readFileSync(file, "utf8").split("\\n");',
  '\t\tconst dt = new Date(createdAtMs);',
  '\t\tconst want = dt.getHours() * 60 + dt.getMinutes();',
  '\t\tconst out = [];',
  '\t\tfor (const line of lines) {',
  '\t\t\tconst m = line.match(/^-\\s*(\\d{2}):(\\d{2})（[^）]*）(.+)$/);',
  '\t\t\tif (!m) continue;',
  '\t\t\tconst mins = Number(m[1]) * 60 + Number(m[2]);',
  '\t\t\tif (Math.abs(mins - want) <= spanMinutes) out.push(m[1] + ":" + m[2] + " " + m[3]);',
  '\t\t}',
  '\t\treturn out.slice(0, 4);',
  '\t} catch {',
  '\t\treturn [];',
  '\t}',
  '}',
  ''
].join('\n');

const anchorSearch = '\tconst search = defineTool({\n\t\tname: "engram_search",';
must(src.includes(anchorSearch), 'search tool');
src = src.replace(anchorSearch, HELPERS + anchorSearch);

const anchorMerged = '\t\t\tconst merged = mergeQueryResults(retrievals, limit, 60, Math.floor(Math.max(0, limit) / Math.max(1, rewrite.queries.length)));';
must(src.includes(anchorMerged), 'merged line');
src = src.replace(anchorMerged, [
  '\t\t\tlet merged = mergeQueryResults(retrievals, limit, 60, Math.floor(Math.max(0, limit) / Math.max(1, rewrite.queries.length)));',
  '\t\t\tlet timeNote = "";',
  '\t\t\t{',
  '\t\t\t\tconst guessed = parseQueryTime(input.query, new Date());',
  '\t\t\t\tif (guessed !== null) {',
  '\t\t\t\t\tconst fromMs = new Date(guessed.from + "T00:00:00").getTime();',
  '\t\t\t\t\tconst toMs = new Date(guessed.to + "T23:59:59").getTime();',
  '\t\t\t\t\tconst inRange = merged.filter((hit) => {',
  '\t\t\t\t\t\tconst t = hit.record.createdAt ?? 0;',
  '\t\t\t\t\t\treturn t >= fromMs && t <= toMs;',
  '\t\t\t\t\t});',
  '\t\t\t\t\tif (inRange.length > 0) {',
  '\t\t\t\t\t\tmerged = inRange;',
  '\t\t\t\t\t\ttimeNote = "[时间过滤] 认出了「" + input.query + "」，只看 " + guessed.from + " ~ " + guessed.to + "，命中 " + inRange.length + " 条。" + "\\n";',
  '\t\t\t\t\t} else {',
  '\t\t\t\t\t\ttimeNote = "[时间过滤] 认出了 " + guessed.from + " ~ " + guessed.to + "，那个范围里没有命中，下面是不过滤的结果。" + "\\n";',
  '\t\t\t\t\t}',
  '\t\t\t\t}',
  '\t\t\t}'
].join('\n'));

const anchorOut = '\t\t\t\ttext: renderMemoryPacket(`${prefix}${roomNote}${asOfNote}${lines.join("\\n") || message("tool.searchNoHits")}${batchNote}`, "tool_search", input.query)';
must(src.includes(anchorOut), 'search output');
src = src.replace(anchorOut, '\t\t\t\ttext: renderMemoryPacket(`${prefix}${roomNote}${asOfNote}${timeNote}${lines.join("\\n") || message("tool.searchNoHits")}${batchNote}`, "tool_search", input.query)');

const anchorFacts = '\tconst factsTool = defineTool({';
must(src.includes(anchorFacts), 'facts tool anchor');
const EVIDENCE_TOOL = [
  '\tconst evidenceTool = defineTool({',
  '\t\tname: "engram_evidence",',
  '\t\tdescription: "按记忆 id 回头找当时的原话。检索给出的常常是一句归纳过的结论，想核对原话、语气或上下文时用它：给出 id，它按那条记忆的创建时间，去当天的原话记录里找前后二十五分钟内你说的原话。",',
  '\t\tparameters: {',
  '\t\t\tid: {',
  '\t\t\t\ttype: "string",',
  '\t\t\t\trequired: true,',
  '\t\t\t\tdescription: "记忆 id（engram_search 每行末尾给出的那个 id）。"',
  '\t\t\t},',
  '\t\t\tspanMinutes: {',
  '\t\t\t\ttype: "number",',
  '\t\t\t\tdescription: "前后多少分钟算同时说的，默认 25。"',
  '\t\t\t}',
  '\t\t},',
  '\t\toutput: {',
  '\t\t\tschema: {',
  '\t\t\t\ttype: "object",',
  '\t\t\t\tadditionalProperties: false,',
  '\t\t\t\tproperties: {',
  '\t\t\t\t\ttext: { type: "string", required: true }',
  '\t\t\t\t}',
  '\t\t\t},',
  '\t\t\trender: (_args, value) => [{ type: "text", text: value.text }]',
  '\t\t},',
  '\t\tasync execute(args) {',
  '\t\t\tconst id = String(args.id || "").trim();',
  '\t\t\tconst span = Number.isFinite(args.spanMinutes) ? Math.max(1, Math.min(180, Number(args.spanMinutes))) : 25;',
  '\t\t\tconst scopes = scopesOf("all");',
  '\t\t\tlet record;',
  '\t\t\tfor (const scope of scopes) {',
  '\t\t\t\ttry {',
  '\t\t\t\t\tconst store = await deps.openStore(scope);',
  '\t\t\t\t\tconst got = await store.get(id);',
  '\t\t\t\t\tif (got !== void 0 && got !== null) { record = got; break; }',
  '\t\t\t\t} catch {}',
  '\t\t\t}',
  '\t\t\tif (record === void 0) return { text: "没找到 id=" + id + " 这条记忆（可能已被归档或删掉）。" };',
  '\t\t\tconst created = record.createdAt ?? 0;',
  '\t\t\tconst when = new Date(created).toLocaleString("zh-CN", { hour12: false });',
  '\t\t\tconst quotes = quotesNear(created, span);',
  '\t\t\tconst head = "记忆 " + id + "（" + record.kind + "，" + when + "）" + "\\n" + String(record.content).slice(0, 600);',
  '\t\t\tif (quotes.length === 0) return { text: head + "\\n\\n原话：当天前后 " + span + " 分钟的原话记录里没找着。可能那天没生成原话，或这条本来就是我归纳出来的。" };',
  '\t\t\treturn { text: head + "\\n\\n当天前后 " + span + " 分钟，你说的原话：\\n" + quotes.map((q, i) => (i + 1) + ". " + q).join("\\n") };',
  '\t\t}',
  '\t});',
  ''
].join('\n');
src = src.replace(anchorFacts, EVIDENCE_TOOL + anchorFacts);

fs.writeFileSync(P, src, 'utf8');
console.log('steps:', steps.join(' | '));
console.log('size', before, '->', src.length);
