// 请求（2026-12-10）
// 当前这一轮的全局编号：串起日志、花费、账本、审计。
//
// 2026-12-11 改（复审 P1）：以前是一个模块变量「当前」，服务一次只跑一轮的时候够用，
// 但心跳醒来会自己开一轮——它一开，正在对话的那一轮编号就被顶掉，
// 账本、花费、日志全串到别人名下。现在改用 AsyncLocalStorage：每条异步链各记各的，
// 谁开的轮谁用，调用方的签名一个字没动。

import { AsyncLocalStorage } from 'node:async_hooks'

const 仓库 = new AsyncLocalStorage()

/** 开一轮，生成唯一编号并设进当前这条异步链。返回这个编号。 */
export function 开一轮(来源 = '对话') {
  const 号 = 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
  仓库.enterWith({ 号, 来源: String(来源 ?? '对话') })
  return 号
}

/** 读当前这条异步链的轮编号；没开过就是 null。 */
export function 当前轮() {
  const 存 = 仓库.getStore()
  return 存?.号 ?? null
}

/** 读当前这条异步链是谁开的：对话、心跳、自检…；没开过就是空串。 */
export function 当前来源() {
  const 存 = 仓库.getStore()
  return 存?.来源 ?? ''
}

/** 关一轮：清掉当前这条异步链的编号，别的链不受影响。 */
export function 关一轮() {
  仓库.enterWith(undefined)
}
