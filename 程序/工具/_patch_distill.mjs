// 给 engram_distill 换机制：失败就二分重试，单条仍失败则跳过并记账，不再整轮抛错
import { readFileSync, writeFileSync, copyFileSync, existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const LIB = 'C:/Users/孙逸涛/.dsh/profiles/desktop/node_modules/@kenz1117/dsh-engram/lib/index.js';
const BAK = LIB + '.bak-distill-20261105';
const DB_DIR = 'C:/Users/孙逸涛/.dsh/engram';
const DB_BAK = 'D:/deepseek工作区/备份/engram-20261105';

mkdirSync(DB_BAK, { recursive: true });
for (const f of ['user.db', 'shared.db', 'project-b4ad133c7a2fc067b3611deb.db', 'project-ac50c2677404e1ee1bc00fc2.db']) {
  const src = join(DB_DIR, f);
  if (existsSync(src)) copyFileSync(src, join(DB_BAK, f));
}

if (!existsSync(BAK)) copyFileSync(LIB, BAK);

let code = readFileSync(LIB, 'utf8');
const startMarker = 'for (let start = 0; start < rows.length; start += DISTILL_CHUNK) {';
const i = code.indexOf(startMarker);
if (i < 0) { console.log('MARKER_NOT_FOUND'); process.exit(2); }
const j = code.indexOf('if (Array.isArray(items)) parsed.push(...items);', i);
if (j < 0) { console.log('INNER_NOT_FOUND'); process.exit(2); }
const close = code.indexOf('}', j) + 1;

const replacement = `const distillSkipped = [];
		const runSafe = async (list) => {
			try {
				return await runOnce(list);
			} catch (error) {
				if (list.length <= 1) {
					distillSkipped.push(String(list[0]?.id ?? "?"));
					return [];
				}
				const mid = Math.ceil(list.length / 2);
				const left = await runSafe(list.slice(0, mid));
				const right = await runSafe(list.slice(mid));
				return [...(left || []), ...(right || [])];
			}
		};
		for (let start = 0; start < rows.length; start += DISTILL_CHUNK) {
			const chunk = rows.slice(start, start + DISTILL_CHUNK);
			const items = await runSafe(chunk);
			if (Array.isArray(items)) parsed.push(...items);
		}
		if (distillSkipped.length > 0) deps.logRequest({
			route: deps.route,
			scope: deps.scope,
			userText: \`[distill-skip] 输出超预算、已跳过的条目：\${distillSkipped.join(", ")}\`,
			maxTokens: 0
		});`;

code = code.slice(0, i) + replacement + code.slice(close);
writeFileSync(LIB, code, 'utf8');
console.log('PATCHED ok, skipped-marker:', code.includes('distillSkipped'));
