// 宿主 · 位置（2026-12-04 从 server.js 抽出来）
// 只干一件事：算出这间屋子在哪儿、配置写了什么。不碰任何业务。
import { readFileSync } from 'node:fs'
import { join, dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { 报一次 } from '../../程序/核心/日志.js'

export const ROOT = dirname(dirname(fileURLToPath(import.meta.url)))

// 配置根（2027-01-01）：默认就是 ROOT（自己那份 配置.json）。
// DSH_HOST_ROOT 指到别处时，那儿才是「这间屋子的配置」——隔离实例用得上：
// 端口、可写根、审批策略、沙箱档、每日上限全跟生产那份脱钩。
// 钥匙不在这儿：.env 仍在 ROOT，钥匙是机器的，不是这间屋子的。
export const 配置根 = process.env.DSH_HOST_ROOT && String(process.env.DSH_HOST_ROOT) !== ''
  ? resolve(String(process.env.DSH_HOST_ROOT))
  : ROOT

/**
 * 位置全从 配置.json 读。以前写死在代码里，搬盘要一条条改，准漏。
 * 整份透传：配置里写什么，外面就能读到什么。
 */
export function 读位置() {
  const 默认 = {
    记忆根: join(ROOT, '..', '记忆'),
    搬家根: join(ROOT, '..', '程序'),
    地盘: join(ROOT, '..', '工作篮'),
    允许根: join(ROOT, '..'),
    端口: 8123,
  }
  let 位置 = 默认
  let 配置坏了 = false
  try {
    const 原文 = readFileSync(join(配置根, '配置.json'), 'utf8').replace(/^\uFEFF/, '')
    const 原始 = JSON.parse(原文)
    位置 = { ...默认, ...原始, 端口: Number(原始.端口) || 默认.端口 }
  } catch (e) {
    位置 = 默认
    // 文件不存在是首启的正常情况；存在却读不懂 = 配置坏了（2026-12-31）。
    // 默认里沙箱是关的、允许根是整个项目根——悄悄回退等于把安全档位悄悄降了，必须留信号。
    if (e?.code !== 'ENOENT') {
      配置坏了 = String(e?.message ?? e)
      报一次(e, '位置-配置.json')
    }
  }
  位置.__配置坏了 = 配置坏了
  return 加环境覆盖(位置)
}

/**
 * 环境变量覆盖（2026-12-12）：给自动化测试用。
 * 让宿主能起在临时目录里——真家、真账本、真茅房一个都不碰。
 * 没设这些变量时，行为跟以前一模一样（配置.json 说算）。
 *   DSH_MEM_ROOT     记忆根（家\记忆）
 *   DSH_WORK_ROOT    地盘（工作篮）
 *   DSH_ALLOW_ROOT   允许根
 *   DSH_HEARTBEAT=0  关掉心跳（心跳会真跑一轮对话，真花钱）
 *   DSH_SANDBOX=0    关掉沙箱（不碰容器）
 */
function 加环境覆盖(位置) {
  const 出 = { ...位置 }
  const 覆盖们 = { 记忆根: 'DSH_MEM_ROOT', 地盘: 'DSH_WORK_ROOT', 允许根: 'DSH_ALLOW_ROOT' }
  const 管着的 = []
  for (const [键, 名] of Object.entries(覆盖们)) {
    const 值 = process.env[名]
    if (typeof 值 === 'string' && 值 !== '') { 出[键] = 值; 管着的.push(键) }
  }
  // 2026-12-13：记下哪些键是环境变量管的。首启自举不能重设这些键——
  // 那是测试和演练的根，自动重设会把演练写进真家。
  出.__环境覆盖 = 管着的
  if (process.env.DSH_HEARTBEAT === '0') 出.心跳开关 = false
  if (process.env.DSH_SANDBOX === '0') 出.沙箱开 = false
  // 2026-12-25：'1' = 明确要开着沙箱。测试要跟 配置.json 里那一档脱钩——
  // 「完全权限」（沙箱开=false）现在守门不问，审批那几条端到端得站在「工作区档」上验。
  if (process.env.DSH_SANDBOX === '1') 出.沙箱开 = true
  return 出
}
