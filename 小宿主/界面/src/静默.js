// 界面的静默（2026-12-11）
//
// 浏览器里没有服务端那套日志，所以这里做两件事：
//   1. 控制台留一句，开着开发者工具能看见；
//   2. 同一条报给宿主一次（去重，免得一个循环把服务刷爆）。
//
// 为什么要有：界面原来有四十多处空 catch，出事的时候什么都不留。
// 服务端那条已经有 静默()，界面也得有对应的出口，否则「不许空 catch」这条规矩在界面就落不了地。

const 已报过 = new Set()

export function 静默(e, 位置) {
  try {
    const 话 = String(e?.message ?? e ?? '')
    const 标 = String(位置 ?? '') + '｜' + 话
    console.warn('[静默] ' + String(位置 ?? '') + '：' + 话)
    if (已报过.has(标)) return
    已报过.add(标)
    void fetch('/ui-error', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ 消息: 话, 栈: String(e?.stack ?? ''), 地址: String(位置 ?? '') }),
    }).catch(() => { /* 报错这条路本身失败就算了，不再往上抛 */ })
  } catch { /* 静默自己绝不能抛 */ }
}
