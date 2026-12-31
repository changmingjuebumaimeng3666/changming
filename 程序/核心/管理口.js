// 管理口（2026-12-31）：工具跑的命令不许直连长命自己的管理端口。
//
// 为什么要紧：宿主的管理接口（/sandbox/token、/sandbox/mode、/config、/approve…）只验 Host/Origin、
// 不带令牌。模型自己发个 HTTP 就能领到切档令牌、把沙箱关掉、把审批卡答了。
//
// 以前只有 run_command 里一条写死 8123 的正则：run_background 完全没有这道闸，
// 而且变量拼接（$p=8123）、子表达式（$(8123)）、相邻串拼接（"81""23"）、前导零端口（:08123）都能绕。
// 现在统一成一个判据，run_command / run_background / 工作台 run 三条路都用它，端口跟着配置走。
//
// 这仍是文字闸：把端口用算术算出来（8122+1）这类它挡不住。真要断根得在执行器层断回环网。

let 管理端口 = Number(process.env.小宿主端口) || 8123

export function 设管理端口(口) {
  const n = Number(口)
  if (Number.isInteger(n) && n > 0 && n < 65536) 管理端口 = n
  return 管理端口
}

export function 看管理端口() { return 管理端口 }

const 回环们 = ['127.0.0.1', 'localhost', '0.0.0.0', '[::1]', '::1']
const 转义 = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/**
 * 文本里有没有在打本机管理口。
 * @param {string} 文本 命令原文
 * @param {number} [端口] 不传就用设过的管理端口
 * @returns {string|null} 命中返回一句人话，不命中返回 null
 */
export function 碰管理口(文本, 端口 = 管理端口) {
  const 原 = String(文本 ?? '')
  if (原.trim() === '') return null
  const 口 = Number(端口)
  if (!Number.isInteger(口) || 口 <= 0) return null
  // 去掉引号、反引号、空白和续行符再找：把 "81""23"、换行拆开、`8123` 这类拼接粘回原文。
  const 净 = 原.replace(/[`'"\s\\]/g, '').toLowerCase()
  if (!回环们.some((名) => 净.includes(名))) return null
  // 端口数字，允许前导零；后面不能再跟数字，免得把 81234 认成 8123。
  if (new RegExp('(^|[^0-9])0*' + 口 + '(?![0-9])').test(净)) {
    return `本机管理端口（${口}）不许工具自己访问，要改设置请在界面上点。`
  }
  // 端口是拼出来的：回环名后面跟着冒号和 $ / $( / % / { 之类。
  if (new RegExp('(' + 回环们.map(转义).join('|') + ')[:：][$%{(]').test(净)) {
    return `命令在拼本机管理端口（${口}）的地址，不许工具自己访问，要改设置请在界面上点。`
  }
  return null
}
