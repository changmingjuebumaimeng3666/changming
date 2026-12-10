const fs = require("node:fs");
const p = "C:\\Users\\孙逸涛\\.dsh\\profiles\\desktop\\node_modules\\@kenz1117\\dsh-engram\\lib\\index.js";
let s = fs.readFileSync(p, "utf8");

const oldFn = `function quotesDrawer(query) {
	try {
		const toks = (query.match(/[\\u4e00-\\u9fa5]{2,}|[A-Za-z]{3,}|\\d{2,}/g) || []).slice(0, 6);
		if (toks.length === 0) return [];
		const hits = [];
		for (let i = 0; i < 6; i += 1) {
			const day = dayOf(new Date(Date.now() - i * 864e5));
			const file = QUOTE_DIR + "\\\\" + day + ".md";
			if (!existsSync(file)) continue;
			const lines = readFileSync(file, "utf8").split("\\n");
			for (const line of lines) {
				const m = line.match(/^-\\s*(\\d{2}):(\\d{2})（[^）]*）(.+)$/);
				if (!m) continue;
				if (!toks.some((t) => m[3].includes(t))) continue;
				hits.push(day + " " + m[1] + ":" + m[2] + " " + truncateItem(m[3], 80));
				if (hits.length >= 3) return hits;
			}
		}
		return hits;
	} catch {
		return [];
	}
}`;

const newFn = `function quotesDrawer(query) {
	try {
		const raw = query.match(/[\\u4e00-\\u9fa5]{2,}|[A-Za-z]{3,}|\\d{2,}/g) || [];
		const toks = [...new Set(raw)].filter((t) => t.length >= 2).slice(0, 8);
		if (toks.length === 0) return [];
		const hits = [];
		for (let i = 0; i < 6; i += 1) {
			const day = dayOf(new Date(Date.now() - i * 864e5));
			const file = QUOTE_DIR + "\\\\" + day + ".md";
			if (!existsSync(file)) continue;
			const lines = readFileSync(file, "utf8").split("\\n");
			for (const line of lines) {
				const m = line.match(/^-\\s*(\\d{2}):(\\d{2})（[^）]*）(.+)$/);
				if (!m) continue;
				const text = m[3];
				let score = 0;
				for (const t of toks) if (text.includes(t)) score += t.length >= 3 ? 2 : 1;
				if (score === 0) continue;
				hits.push({ score, line: day + " " + m[1] + ":" + m[2] + " " + truncateItem(text, 80) });
			}
		}
		hits.sort((a, b) => b.score - a.score);
		return hits.slice(0, 3).map((h) => h.line);
	} catch {
		return [];
	}
}`;

if (!s.includes(oldFn)) { console.log("OLD_FN_MISSING"); process.exit(1); }
s = s.replace(oldFn, newFn);
fs.writeFileSync(p, s, "utf8");
console.log("PATCHED2");
