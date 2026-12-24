// 派活卡的任务解析（2026-12-24）
//
// 为什么单独一个文件：派活卡老显示「（没写任务）」，用户骂这是黑箱。
// 病根有两处：后端把工具参数砍到 90 字符（已修，循环.js），前端只认完整 JSON。
// 这一层做成纯函数，是为了能直接测——「派了什么活」不能再是黑箱。
// 宁可给半截，也不能给「没写任务」：黑箱比半截更糟。

/** 从参数里抠出任务文本。参被截断导致 JSON 解析不了时，用正则兜底。 */
export function 抠任务(参) {
  const 原 = String(参 ?? '')
  try {
    const 解 = JSON.parse(原)
    if (解 && typeof 解 === 'object') {
      const t = 解.任务 ?? 解.task ?? ''
      if (typeof t === 'string' && t !== '') return t
    }
  } catch { /* 参被截断了，走正则 */ }
  // 宽松版：不要结尾那个引号——参被截断的时候根本没有结尾引号
  const m = /"(?:task|任务)"\s*:\s*"((?:[^"\\]|\\.)*)/.exec(原)
  if (!m) return ''
  try { return JSON.parse('"' + m[1] + '"') } catch { return m[1] }
}

/** 从参数里抠出派给谁（角色名）。 */
export function 抠派给(参) {
  const 原 = String(参 ?? '')
  try {
    const 解 = JSON.parse(原)
    if (解 && typeof 解 === 'object') {
      const n = 解.名 ?? 解.role ?? ''
      if (typeof n === 'string' && n !== '') return n
    }
  } catch { /* 参被截断了，走正则 */ }
  const m = /"(?:名|role)"\s*:\s*"((?:[^"\\]|\\.)*)/.exec(原)
  if (!m) return ''
  try { return JSON.parse('"' + m[1] + '"') } catch { return m[1] }
}

/** 从工具结果尾巴里抠出用时（工具会写「（成功 · 用了 12 秒）」）。 */
export function 抠用时(文) {
  const m = /用了\s*(\d+)\s*秒/.exec(String(文 ?? ''))
  return m ? Number(m[1]) : 0
}
