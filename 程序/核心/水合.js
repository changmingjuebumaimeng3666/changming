// 一轮的两个水合（2026-12-23 从 一轮.js 抽出）：并行翻判断 + 翻原文，到点没回来就不等。
// 一轮和干活共用的开头段——给主脑「想起来了什么」，跟「怎么收工」无关。
import { hydratePersona } from '../dsh-study/lib/人格.js'
import { search, searchArchive } from '../dsh-metabolism/recall.js'
import { cleanHits, pickWorth, renderPicked } from '../dsh-metabolism/水合.js'
import { 判该捞 } from './触发.js'

/**
 * 双水合：判断 + 原文，并行跑，宽限到点没回来就不注（下一轮再算）。
 * @returns {Promise<{判断块:any, 原文块:string}>}
 */
export async function 双水合({ 你说, 会话, 选项, ctx, 判模型, log, 通知 }) {
  const archiveRoot = 选项.archiveRoot
  // 该不该捞：只有问过去、问我们之间、情绪明显这三种情况才跑（2026-11-30）
  // 以前每轮必跑，日志里一堆「命中几百条、浮出零条」的空转，白花一次判模型调用。
  const 该捞 = 判该捞(你说)
  let 判断块 = null
  let 原文块 = ''
  if (!该捞.捞) {
    log('info', `水合跳过：${该捞.为什么}`)
  } else {
    log('info', `水合开跑：${该捞.为什么}`)

    const 人格活 = (async () => {
      try {
        通知?.({ kind: 'status', 值: '在翻判断' })
        return ctx?.hydrate?.人格
          ? await ctx.hydrate.人格(会话, { personaHydrate: 选项.personaHydrate !== false }, log, 判模型 ?? null)
          : await hydratePersona(会话, { archiveRoot, personaHydrate: 选项.personaHydrate !== false }, log, 判模型 ?? null)
      } catch (error) {
        log('warn', `人格水合挂了：${error?.message ?? error}`)
        return null
      }
    })()

    const 原文活 = (async () => {
      try {
        通知?.({ kind: 'status', 值: '在翻原文' })
        if (ctx?.hydrate?.原文) return await ctx.hydrate.原文(你说, 判模型 ?? null, log)
        let 结果 = null
        try {
          结果 = await search(archiveRoot, 你说, { semantic: true, limit: 10 }, undefined, log)
        } catch (error) {
          log('warn', `向量检索没成，退回字面：${error?.message ?? error}`)
        }
        if (结果 === null) 结果 = searchArchive(archiveRoot, 你说, { limit: 10 })
        const cleaned = cleanHits(结果.hits, 你说, {})
        const picked = await pickWorth(你说, cleaned, 判模型 ?? null, log)
        return renderPicked(picked)
      } catch (error) {
        log('warn', `原文水合挂了：${error?.message ?? error}`)
        return ''
      }
    })()

    // 提前抓（2026-12-05 用户定）：两路水合已经在跑了，这里只给一个宽限，
    // 到点没回来就不等——这一轮不注，下一轮再算。别为配菜把主菜堵死。
    const 宽限毫秒 = Math.max(500, Number(选项.水合宽限毫秒) || 12000)
    const 起钟 = Date.now()
    const 宽限到 = new Promise((r) => setTimeout(() => r('宽限到了'), 宽限毫秒))
    const 果 = await Promise.race([Promise.all([人格活, 原文活]), 宽限到])
    if (Array.isArray(果)) {
      判断块 = 果[0]
      原文块 = 果[1]
      log('info', `水合赶上：${Date.now() - 起钟}ms（判断${String(判断块 ?? '').length}字，原文${String(原文块 ?? '').length}字）`)
    } else {
      log('warn', `水合没赶上（宽限 ${宽限毫秒}ms），这一轮不注，下一轮再算`)
    }
  }
  通知?.({ kind: 'status', 值: '想好了' })

  return { 判断块, 原文块 }
}
