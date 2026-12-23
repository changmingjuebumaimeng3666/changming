// 干活（任务闭环）入口 B（2026-12-23）：和一轮.js 同骨架，只换收工判定。
// 对话轮 = 闭嘴即收工；干活轮 = 闭嘴 + 改文件必验证（阶段1）+ critic（阶段2）。
// 这一条是主脑「干活档位」、蜂群（任务型）、角色型三样共用的母版。
import { 当前轮 } from './请求.js'
import { 后置四件 } from './后置.js'
import { 双水合 } from './水合.js'
import { 装提示词 } from './装配.js'
import { 跑工具循环 } from './循环.js'
import { 设修剪 } from './配平.js'

// 改文件 = 动过这些写文件的工具；验证 = 成功跑过命令（退出码 0）。
const 改文件工具 = new Set(['edit_file', 'write_file'])
const 验证工具 = new Set(['run_command'])

/**
 * 干活轮的收工判定：闭嘴 + 改文件必验证。
 * 改过文件却一次验证都没成功过，就拦下来，塞一句「先验证」。
 * 最多拦两次（护栏），第三次放行——别为验证把人堵死。
 */
export function 造干活收工判定({ log = () => {} } = {}) {
  let 拦次数 = 0
  return async ({ 内容, 调用, 工具记录 }) => {
    if (调用.length !== 0) return { 收工: false }
    const 改过 = 工具记录.some((r) => 改文件工具.has(r.名))
    const 验过 = 工具记录.some((r) => 验证工具.has(r.名) && !r.失败)
    if (改过 && !验过 && 拦次数 < 2) {
      拦次数 += 1
      log('info', `改文件必验证：拦下第 ${拦次数} 次收工`)
      return { 收工: false, 注入: '（你这一轮改过文件，还没验证。先跑个命令确认没改坏，再收工。）', 为什么: '改文件必验证' }
    }
    return { 收工: true, 回复: 内容 }
  }
}

/**
 * 干活。
 * @param {object} ctx 根（ctx.session / ctx.tools / ctx.compaction / ctx.hydrate / ctx.persona）
 * @param {object} 参数 同 跑一轮
 */
export async function 干活(ctx, { 你说, 附件们 = [], 来源 = '', 调模型, 调模型静, 判模型, 选项, log = () => {}, 通知 = null, 该停 = null }) {
  const 会话 = ctx?.session
  if (会话 === undefined) throw new Error('根上没有 session，干不了活')
  const archiveRoot = 选项.archiveRoot
  log('info', '【干活档】这一轮走任务闭环（改文件必验证）')
  设修剪(选项.手动 === true
    || (Number(选项.实测提示) > 0 && Number(选项.实测提示) >= (Number(选项.thresholdTokens) || 550000)))

  // 一、收话
  const 用户块 = [{ type: 'text', text: 你说 }]
  for (const p of (Array.isArray(附件们) ? 附件们 : []).slice(0, 6)) {
    if (typeof p !== 'string' || p === '') continue
    const 像图 = /\.(png|jpe?g|webp|gif)$/i.test(p)
    用户块.push(像图 ? { type: 'image', path: p } : { type: 'file', path: p })
  }
  会话.append('user/message', { message: { content: 用户块 }, ...(来源 !== '' ? { 来源 } : {}), ...(当前轮() !== null ? { 轮: 当前轮() } : {}) })

  // 二、两个水合
  const { 判断块, 原文块 } = await 双水合({ 你说, 会话, 选项, ctx, 判模型, log, 通知 })

  // 三、提示词装配
  const { 稳定, 带用法, 提示清单 } = 装提示词({ 会话, 选项, ctx, 判断块, 原文块, log })

  // 四、跑工具循环（干活收工判定：改文件必验证）
  const { 回复, 圈数 } = await 跑工具循环({ 会话, 稳定, 带用法, 选项, ctx, 你说, archiveRoot, 调模型, 通知, 该停, log, 收工判定: 造干活收工判定({ log }) })

  // 叫停后不再跑压缩/折叠/天摘要；锁要尽快松开
  if (typeof 该停 === 'function' && 该停()) {
    log('info', '用户叫停，跳过这一轮的后置压缩/折叠/天摘要')
    return { 回复, 判断块, 原文块, 尾巴长: 带用法.length, 圈数, 压果: null, 掐果: null, 折果: null, 天果: null, 提示清单, 叫停: true }
  }

  // 五、后置
  const 后置 = await 后置四件({ 会话, 选项, ctx, 判模型, 调模型静, 稳定, archiveRoot, log, 通知, 该停 })
  const 掐果 = null

  return { 回复, 判断块, 原文块, 尾巴长: 带用法.length, 圈数, 压果: 后置.压果, 掐果, 折果: 后置.折果, 天果: 后置.天果, 提示清单 }
}
