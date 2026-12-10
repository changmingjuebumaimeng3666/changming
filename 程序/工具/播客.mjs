// 播客：搜节目、读节目单
// 用法：
//   node 播客.mjs search "忽左忽右"        搜节目，给出 RSS 地址
//   node 播客.mjs list <feedUrl> [条数]     列最近几期的标题、日期、导语
//   node 播客.mjs ep <feedUrl> <序号>       看某一期的完整 show notes（序号从 1 开始，1 是最新）
// 原理：苹果播客的公开搜索接口给出 feed；小宇宙节目的 RSS 在 feed.xyzfm.space 上，直连可读。
// 只读公开内容，不登录、不下载音频。

const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";

const [cmd, a1, a2] = process.argv.slice(2);

const clean = (s) =>
  String(s || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();

function pick(block, tag) {
  const cdata = new RegExp(`<${tag}><!\\[CDATA\\[([\\s\\S]*?)\\]\\]></${tag}>`).exec(block);
  if (cdata) return cdata[1];
  const plain = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`).exec(block);
  return plain ? plain[1] : "";
}

async function getFeed(feedUrl) {
  const res = await fetch(feedUrl, {
    headers: { "user-agent": UA, accept: "application/rss+xml,application/xml,text/xml,*/*" },
    redirect: "follow",
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const xml = await res.text();
  const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((m) => m[1]);
  const channelTitle = clean(pick((xml.match(/<channel>([\s\S]*?)<\/channel>/) || [])[1] || "", "title"));
  return { channelTitle, items };
}

if (!cmd) {
  console.error("用法：search <关键词> | list <feedUrl> [条数] | ep <feedUrl> <序号>");
  process.exit(2);
}

if (cmd === "search") {
  if (!a1) {
    console.error("缺少关键词");
    process.exit(2);
  }
  const url =
    "https://itunes.apple.com/search?media=podcast&entity=podcast&limit=8&country=cn&term=" +
    encodeURIComponent(a1);
  const res = await fetch(url, { headers: { "user-agent": UA } });
  const j = await res.json();
  if (!j.resultCount) {
    console.log("没搜到。换个说法再试。");
    process.exit(0);
  }
  for (const it of j.results) {
    console.log(`- ${it.collectionName}｜${it.artistName}`);
    console.log(`  ${it.feedUrl || "(没有公开 feed)"}`);
  }
} else if (cmd === "list") {
  const feedUrl = a1;
  const n = Number(a2 || 10);
  const { channelTitle, items } = await getFeed(feedUrl);
  console.log(`# ${channelTitle}｜共 ${items.length} 期`);
  for (const [i, it] of items.slice(0, n).entries()) {
    const title = clean(pick(it, "title"));
    const pub = clean(pick(it, "pubDate"));
    const desc = clean(pick(it, "description")).slice(0, 200);
    console.log(`\n[${i + 1}] ${title}\n    ${pub}\n    ${desc}`);
  }
} else if (cmd === "ep") {
  const feedUrl = a1;
  const idx = Number(a2 || 1);
  const { items } = await getFeed(feedUrl);
  const it = items[idx - 1];
  if (!it) {
    console.error(`只有 ${items.length} 期`);
    process.exit(1);
  }
  console.log(`# ${clean(pick(it, "title"))}`);
  console.log(clean(pick(it, "pubDate")));
  console.log(clean(pick(it, "description")).slice(0, 4000));
} else {
  console.error("未知命令：" + cmd);
  process.exit(2);
}
