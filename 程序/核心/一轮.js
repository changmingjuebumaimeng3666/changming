// 内核的一轮（2026-11-29）
// 会话 → 两个水合 → 尾巴 → 调模型（带工具循环）→ 存回复 → 后置（压 / 掐 / 折）
// 每一段都单独 try：后置哪一步失败，都不许把这一轮带走。

import { 当前轮 } from './请求.js'
import { 后置四件 } from './后置.js'
import { 双水合 } from './水合.js'
import { 装提示词 } from './装配.js'
import { 跑工具循环 } from './循环.js'
import { 设修剪 } from './配平.js'
import { 应用待压 } from './压缩.js'

/**
 * 跑一轮。
 * @param {object} 参数
 * @param {object} 参数.会话 原生会话
 * @param {string} 参数.你说 用户这句话
 * @param {function} 参数.调模型 async (messages, tools) => { content, tool_calls }
 * @param {function} [参数.判模型] async (system, user) => 文本
 * @param {object} 参数.选项 archiveRoot 等
 * @param {function} [参数.log]
 */
export async function 跑一轮(ctx, { 你说, 附件们 = [], 来源 = '', 调模型, 调模型静, 判模型, 选项, log = () => {}, 通知 = null, 该停 = null }) {
  const 会话 = ctx?.session
  if (会话 === undefined) throw new Error('根上没有 session，跑不了一轮')
  const archiveRoot = 选项.archiveRoot
  // 修剪工具结果的开关（照 DSH：只在到线时、或手动收时修，2026-12-02）
  设修剪(选项.手动 === true
    || (Number(选项.实测提示) > 0 && Number(选项.实测提示) >= (Number(选项.thresholdTokens) || 550000)))
  // 上一轮到线时只挂了账、主脑写好了摘要稿；这一轮开头先过账，让这一轮看到的就是它上一轮写的摘要。
  let 过账 = null
  try { 过账 = await 应用待压(会话, 选项, log, 判模型 ? (s, u) => 判模型(s, u, 20000) : null) } catch (e) { log('warn', '过账失败：' + (e?.message ?? e)) }

  // 一、收话
  // 带图的就把图块一起存进账本（存路径，不存图，不然账本会爆）
  const 用户块 = [{ type: 'text', text: 你说 }]
  for (const p of (Array.isArray(附件们) ? 附件们 : []).slice(0, 6)) {
    if (typeof p !== 'string' || p === '') continue
    const 像图 = /\.(png|jpe?g|webp|gif)$/i.test(p)
    用户块.push(像图 ? { type: 'image', path: p } : { type: 'file', path: p })
  }
  const 收话 = 会话.append('user/message', { message: { content: 用户块 }, ...(来源 !== '' ? { 来源 } : {}), ...(当前轮() !== null ? { 轮: 当前轮() } : {}) })
  // 2026-12-25：用户这句话先落盘。以前账本一轮结束才写一次——
  // 中间宿主被重启或崩了，这句话和已经跑出来的回复全丢，重开只剩空气。
  try { 选项?.存账本?.() } catch (e) { log('warn', '用户消息落盘失败：' + (e?.message ?? e)) }

  // 二、两个水合：抽到 水合.js（2026-12-23），一轮只拿结果
  const { 判断块, 原文块 } = await 双水合({ 你说, 会话, 选项, ctx, 判模型, log, 通知 })

  // 三、提示词装配：抽到 装配.js（2026-12-23），一轮只拿骨架
  const { 稳定, 带用法, 提示清单 } = 装提示词({ 会话, 选项, ctx, 判断块, 原文块, log })

  // 四、调模型（带工具循环）：抽到 循环.js（2026-12-23），一轮只拿回复
  const { 回复, 圈数, 接不上 } = await 跑工具循环({ 会话, 稳定, 带用法, 选项, ctx, 你说, archiveRoot, 调模型, 通知, 该停, log, 检查点轮: 收话.seq })

  // 叫停后不再跑压缩/折叠/天摘要；锁要尽快松开，剩下的下一轮再算。
  if (typeof 该停 === 'function' && 该停()) {
    log('info', '用户叫停，跳过这一轮的后置压缩/折叠/天摘要')
    return { 回复, 判断块, 原文块, 尾巴长: 带用法.length, 圈数, 压果: 过账, 掐果: null, 折果: null, 天果: null, 提示清单, 叫停: true }
  }

  // 五、后置：抽到 后置.js（2026-12-23），每一步单独兜住
  const 后置 = await 后置四件({ 会话, 选项, ctx, 判模型, 调模型静, 稳定, archiveRoot, log, 通知, 该停 })
  const 掐果 = null

  return { 回复, 判断块, 原文块, 尾巴长: 带用法.length, 圈数, 压果: 过账 ?? 后置.压果, 掐果, 折果: 后置.折果, 天果: 后置.天果, 提示清单, 接不上: 接不上 === true }
}
