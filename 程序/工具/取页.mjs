// 取页：把网页抓成文字
// 用法：
//   node 取页.mjs https://example.com           只看标题+开头
//   node 取页.mjs https://example.com --full    全文
//   node 取页.mjs https://example.com --json    输出 {url,status,title,text}
// 规则：只读公开页面；带浏览器 UA；去脚本样式；压缩空白；按 --full 截断到 20000 字。

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";

const url = process.argv[2];
const full = process.argv.includes("--full");
const asJson = process.argv.includes("--json");

if (!url) {
  console.error("用法：node 取页.mjs <url> [--full] [--json]");
  process.exit(2);
}

function strip(html) {
  let s = html;
  s = s.replace(/<script[\s\S]*?<\/script>/gi, " ");
  s = s.replace(/<style[\s\S]*?<\/style>/gi, " ");
  s = s.replace(/<noscript[\s\S]*?<\/noscript>/gi, " ");
  s = s.replace(/<!--[\s\S]*?-->/g, " ");
  s = s.replace(/<\/(p|div|li|h[1-6]|tr|br)>/gi, "\n");
  s = s.replace(/<br\s*\/?>/gi, "\n");
  s = s.replace(/<[^>]+>/g, " ");
  const entities = {
    "&nbsp;": " ",
    "&amp;": "&",
    "&lt;": "<",
    "&gt;": ">",
    "&quot;": '"',
    "&#39;": "'",
    "&mdash;": "—",
    "&hellip;": "…",
  };
  for (const [k, v] of Object.entries(entities)) s = s.split(k).join(v);
  s = s.replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)));
  s = s.replace(/[ \t\u00a0]+/g, " ");
  s = s.replace(/\n{2,}/g, "\n");
  return s.trim();
}

function title(html) {
  const m =
    html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i) ||
    html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  return m ? strip(m[1]) : "";
}

try {
  const res = await fetch(url, {
    headers: {
      "user-agent": UA,
      accept: "text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8",
      "accept-language": "zh-CN,zh;q=0.9,en;q=0.6",
    },
    redirect: "follow",
  });
  const ct = res.headers.get("content-type") || "";
  const body = await res.text();
  let text;
  if (ct.includes("json")) {
    text = body;
  } else {
    text = strip(body);
  }
  if (!full) text = text.slice(0, 1200);
  else text = text.slice(0, 20000);
  const out = { url, status: res.status, contentType: ct, title: title(body), chars: text.length, text };
  if (asJson) console.log(JSON.stringify(out, null, 2));
  else {
    console.log(`# ${out.title || "(无标题)"}`);
    console.log(`# ${res.status} ${ct} ${out.chars} 字`);
    console.log(text);
  }
} catch (e) {
  console.error("抓取失败：" + (e && e.message ? e.message : e));
  process.exit(1);
}
