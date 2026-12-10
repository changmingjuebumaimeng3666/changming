# -*- coding: utf-8 -*-
"""
seq 锚定：拿判断库每条 quote 回茅房单元索引里子串匹配，找到它出自哪条原文，回填 seqFrom/seqTo。
纯代码，不调模型，零 API 成本（2026-11-27 实测：218 条 1 秒跑完）。

⚠️ 索引重建后要重跑一遍：单元.jsonl 的 s 字段在「砍三天 / 会话手术」重建后会漂，
   seqFrom/seqTo 会失效，跑一遍这个脚本就能重新锚回。
   （C1「seq 上哈希」暂不做，等小宿主按原文内容哈希定位时一起做；现在靠重锚定兜底。）

用法：python seq锚定.py --dry   （只报告）
      python seq锚定.py --apply （写回，先备份）
"""
import json, re, sys, bisect, shutil, time, os

JUDGE = r"D:\deepseek工作区\记忆\人格\判断.jsonl"
UNITS = r"D:\deepseek工作区\记忆\茅房索引\单元.jsonl"

def norm(s):
    return re.sub(r"\s+", "", str(s or ""))

def main():
    apply = "--apply" in sys.argv
    t0 = time.time()

    units = []
    for line in open(UNITS, encoding="utf-8"):
        line = line.strip()
        if not line:
            continue
        try:
            u = json.loads(line)
        except Exception:
            continue
        s = int(u.get("s", -1))
        x = norm(u.get("x", ""))
        if s >= 0 and x:
            units.append((s, x))

    big_parts, start_positions, seqs = [], [], []
    pos = 0
    for s, text in units:
        start_positions.append(pos)
        seqs.append(s)
        big_parts.append(text)
        pos += len(text) + 1
    big = "\x00".join(big_parts)
    print(f"单元 {len(units)} 条，拼接 {len(big)} 字")

    rows = []
    for line in open(JUDGE, encoding="utf-8"):
        line = line.strip()
        if line:
            rows.append(json.loads(line))

    matched = 0
    already = 0
    miss = []
    for j in rows:
        if j.get("seqFrom") is not None:
            already += 1
            continue
        q = norm(j.get("quote", ""))
        if len(q) < 8:
            miss.append((j.get("kind"), (j.get("quote") or "")[:20], "quote太短"))
            continue
        idx = big.find(q)
        if idx < 0 and len(q) > 40:
            idx = big.find(q[:40])
        if idx < 0 and len(q) > 20:
            idx = big.find(q[:20])
        if idx < 0:
            miss.append((j.get("kind"), (j.get("quote") or "")[:20], "没找到"))
            continue
        k = bisect.bisect_right(start_positions, idx) - 1
        j["seqFrom"] = seqs[k]
        j["seqTo"] = seqs[k]
        matched += 1

    dur = round(time.time() - t0, 1)
    print(f"判断 {len(rows)} 条｜已有指针 {already}｜本次锚定 {matched}｜锚不上 {len(miss)}｜用时 {dur}s")
    for m in miss[:8]:
        print("  锚不上：", m)

    if apply:
        bak = JUDGE + ".bak-锚定-" + time.strftime("%Y%m%d-%H%M%S")
        shutil.copyfile(JUDGE, bak)
        with open(JUDGE, "w", encoding="utf-8", newline="\n") as f:
            for j in rows:
                f.write(json.dumps(j, ensure_ascii=False) + "\n")
        print("已写回，备份：", os.path.basename(bak))
    else:
        print("（dry run，没写回）")

main()
