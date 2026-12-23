// 干活（任务闭环）入口 B（2026-12-23）：和一轮.js 同骨架，只换收工判定。
// 对话轮 = 闭嘴即收工；干活轮 = 闭嘴 + 改文件必验证（阶段1）+ critic 收口（阶段2）。
// 干活不水合（用户定 2026-12-23）：任务闭环只对着眼前这件活，过去的记忆/原文是噪音。
// 这一条是主脑「干活档位」、蜂群（任务型）、角色型三样共用的母版。
import { 当前轮 } from './请求.js'
import { 后置四件 } from './后置.js'
import { 装提示词 } from './装配.js'
import { 跑工具循环 } from './循环.js'
import { 设修剪 } from './配平.js'

// 改文件 = 动过这些写文件的工具；验证 = 成功跑过命令（退出码 0）。
const 改文件工具 = new Set(['edit_file', 'write_file'])
const 验证工具 = new Set(['run_command'])
// 有副作用 = 真的干了活（写文件、跑命令、交付）。纯读（read_file 之类）不算干过活，
// critic 只为「干过活」的轮跑，别为一次纯查询多花一次模型调用。
const 有副作用工具 = new Set(['edit_file', 'write_file', 'run_command', 'run_background'])

/**
 * critic：验收员拿验收标准审这轮的收工回复，只回 PASS / FAIL。
 * 纯函数可测（阶段2）。调模型静 = 无工具、不走页面流的模型通道。
 */
export async function 过critic({ 内容, 验收标准, 你说, 调模型静, log = () => {} } = {}) {
  let 答 = ''
  try {
    答 = String(await 调模型静([
      { role: 'system', content: '你是验收员。按验收标准审这份活干没干完。只看结果，别客气，也别吹毛求疵。' },
      { role: 'user', content: `验收标准：${验收标准}\n用户原话：${你说}\n这轮的收工回复：${内容}\n\n只回一个词：PASS 或 FAIL。FAIL 的话，词后面跟一句为什么（哪里没干完、哪里会出问题）。` },
    ], []) ?? '')
  } catch (e) {
    log('warn', `critic 没接上：${e?.message ?? e}`)
    // 失败不堵活：审不了就放行，别因为验收员掉线把活卡死。
    return { 过: true, 为什么: 'critic 没接上，按过处理' }
  }
  const 过 = !/^\s*FAIL/i.test(答)
  const 为什么 = 过 ? '' : 答.replace(/^\s*FAIL\s*[:：]?\s*/i, '').trim()
  return { 过, 为什么 }
}

/**
 * 干活轮的收工判定：闭嘴 + 改文件必验证（阶段1）+ critic（阶段2）。
 * 改过文件却一次验证都没成功过，就拦下来塞一句「先验证」（最多两次）。
 * 干过活的轮，收工前过 critic，FAIL 重开（最多三次），过了就放行。
 */
export function 造干活收工判定({ log = () => {}, 验收标准, 你说, 调模型静 } = {}) {
  let 拦次数 = 0
  let critic次数 = 0
  return async ({ 内容, 调用, 工具记录 }) => {
    if (调用.length !== 0) return { 收工: false }
    const 改过 = 工具记录.some((r) => 改文件工具.has(r.名))
    const 验过 = 工具记录.some((r) => 验证工具.has(r.名) && !r.失败)
    if (改过 && !验过 && 拦次数 < 2) {
      拦次数 += 1
      log('info', `改文件必验证：拦下第 ${拦次数} 次收工`)
      return { 收工: false, 注入: '（你这一轮改过文件，还没验证。先跑个命令确认没改坏，再收工。）', 为什么: '改文件必验证' }
    }
    const 干过 = 工具记录.some((r) => 有副作用工具.has(r.名))
    if (干过 && critic次数 < 3) {
      const 判 = await 过critic({ 内容, 验收标准, 你说, 调模型静, log })
      critic次数 += 1
      if (判.过 !== true) {
        log('info', `critic 否决（第 ${critic次数} 次）：${判.为什么}`)
        return { 收工: false, 注入: `（验收员说还没干完：${判.为什么}。接着干，别停。）`, 为什么: 'critic 否决' }
      }
      log('info', 'critic 通过，放行收工')
    }
    return { 收工: true, 回复: 内容 }
  }
}

/**
 * 干活。
 * @param {object} ctx 根（ctx.session / ctx.tools / ctx.compaction / ctx.persona）
 * @param {object} 参数 同 跑一轮（少用 判模型/调模型静：判模型提炼验收标准，调模型静过 critic）
 */
export async function 干活(ctx, { 你说, 附件们 = [], 来源 = '', 调模型, 调模型静, 判模型, 选项, log = () => {}, 通知 = null, 该停 = null }) {
  const 会话 = ctx?.session
  if (会话 === undefined) throw new Error('根上没有 session，干不了活')
  const archiveRoot = 选项.archiveRoot
  log('info', '【干活档】这一轮走任务闭环（改文件必验证 + critic）')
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

  // 二、提炼验收标准（阶段2）：一句「怎么算干完」，critic 拿它审。提炼失败用原话兜底。
  let 验收标准 = 你说
  try {
    const 提炼 = typeof 判模型 === 'function'
      ? await 判模型('从用户这句话里提炼一句「验收标准」：这件事怎么才算干完了。只要一句，直接说，别解释。', 你说)
      : null
    // 判模型常自带「验收标准：」前缀，剥掉，留一句干净的
    if (typeof 提炼 === 'string' && 提炼.trim() !== '') 验收标准 = 提炼.trim().replace(/^验收标准\s*[:：]?\s*/i, '')
  } catch (e) {
    log('warn', `提炼验收标准没成，用原话兜底：${e?.message ?? e}`)
  }
  log('info', `验收标准：${String(验收标准).slice(0, 80)}`)

  // 三、提示词装配（干活不水合：判断块/原文块都空；子代理走极简，不注人格）
  const { 稳定, 带用法, 提示清单 } = 装提示词({ 会话, 选项, ctx, 判断块: null, 原文块: '', log, 极简: 选项.极简 === true })

  // 四、跑工具循环（干活收工判定：改文件必验证 + critic）
  const { 回复, 圈数 } = await 跑工具循环({ 会话, 稳定, 带用法, 选项, ctx, 你说, archiveRoot, 调模型, 通知, 该停, log, 收工判定: 造干活收工判定({ log, 验收标准, 你说, 调模型静 }) })

  // 叫停后不再跑压缩/折叠/天摘要；锁要尽快松开
  if (typeof 该停 === 'function' && 该停()) {
    log('info', '用户叫停，跳过这一轮的后置压缩/折叠/天摘要')
    return { 回复, 判断块: null, 原文块: '', 尾巴长: 带用法.length, 圈数, 压果: null, 掐果: null, 折果: null, 天果: null, 提示清单, 叫停: true }
  }

  // 五、后置
  const 后置 = await 后置四件({ 会话, 选项, ctx, 判模型, 调模型静, 稳定, archiveRoot, log, 通知, 该停 })
  const 掐果 = null

  return { 回复, 判断块: null, 原文块: '', 尾巴长: 带用法.length, 圈数, 压果: 后置.压果, 掐果, 折果: 后置.折果, 天果: 后置.天果, 提示清单 }
}
