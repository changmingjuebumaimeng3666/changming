// 补丁 v2：盲搜兜底改成「按语义重排」——房间扫出来的候选不再打五五折沉底，
// 而是把候选（第一遍 + 各房间第一条）合起来按向量相似度重排，再取前几条。
import { readFileSync, writeFileSync, existsSync } from "node:fs";

const P = "C:\\Users\\孙逸涛\\.dsh\\profiles\\desktop\\node_modules\\@kenz1117\\dsh-engram\\lib\\index.js";
let src = readFileSync(P, "utf8");

const start = src.indexOf("// ROOM_SWEEP");
const endMark = "async searchOnce(query, queryVector) {";
const end = src.indexOf(endMark);
if (start < 0 || end < 0 || end < start) {
  console.log("markers missing start=" + start + " end=" + end);
  process.exit(1);
}

const BLOCK = `// ROOM_SWEEP: 盲搜兜底。不指定房间时，第一遍可能被截断而漏掉某些房间；
		// 这里按房间各捞一条补进来，候选合起来按语义相似度重排（没有向量就按原分）。
		async search(query, queryVector) {
			const first = await this.searchOnce(query, queryVector);
			const hasRooms = Array.isArray(query.rooms) && query.rooms.length > 0;
			if (hasRooms) return first;
			try {
				const rooms = sqlSlotCounts.all().map((r) => r.room).filter((r) => typeof r === "string" && r.length > 0).slice(0, 60);
				if (rooms.length === 0) return first;
				const merged = /* @__PURE__ */ new Map();
				for (const h of first.hits) merged.set(h.record.id, h);
				let degraded = first.degraded;
				for (const room of rooms) {
					const part = await this.searchOnce({
						...query,
						rooms: [room],
						limit: 2
					}, queryVector);
					if (part.degraded) degraded = true;
					for (const h of part.hits) if (!merged.has(h.record.id)) merged.set(h.record.id, h);
				}
				const limit = query.limit ?? 5;
				const scored = [];
				for (const h of merged.values()) {
					let sim = -1;
					if (queryVector !== void 0) try {
						const row = getRow(h.record.id);
						if (row !== void 0 && row.embedding !== null && row.embedding !== void 0) sim = cosine(queryVector, blobToVec(row.embedding));
					} catch (error) {
						sim = -1;
					}
					scored.push({
						h,
						sim
					});
				}
				scored.sort((a, b) => b.sim - a.sim || b.h.score - a.h.score);
				return {
					hits: scored.slice(0, limit).map((x) => x.h),
					degraded
				};
			} catch (error) {
				return first;
			}
		},
		`;

src = src.slice(0, start) + BLOCK + src.slice(end);
writeFileSync(P, src, "utf8");
console.log("v2 written, ROOM_SWEEP=" + (src.split("ROOM_SWEEP").length - 1) + " searchOnce=" + (src.split("async searchOnce(").length - 1));
