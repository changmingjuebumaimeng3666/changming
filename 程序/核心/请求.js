// 请求（2026-12-10）
// 当前这一轮的全局编号：串起日志、花费、账本、审计。
// 服务一次只跑一轮（串行），所以用模块变量存「当前轮」是安全的。
//
// 用法：一轮开始开一轮()，结束关一轮()；日志.js、花费.js 自动带上当前编号。

let 当前 = null

/** 开一轮，生成唯一编号并设为当前。返回这个编号。 */
export function 开一轮() {
  当前 = 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
  return 当前
}

/** 读当前轮编号；没有就 null。 */
export function 当前轮() {
  return 当前
}

/** 关一轮，清掉当前编号。 */
export function 关一轮() {
  当前 = null
}
