// 调模型带工具循环（2026-12-23 从 一轮.js 抽出）：长任务一路跑，不按圈数刹车，
// 由模型自己判断什么时候收尾。收工信号 = 模型不再要工具。
// 一轮（对话）和干活（任务闭环）共用这一段；干活在此基础上再套验证和 critic。
import { search, searchArchive, renderHits } from '../dsh-metabolism/recall.js'
import { cleanHits } from '../dsh-metabolism/水合.js'
import { 工具声明, 执行工具 } from './工具.js'
import { 展开标记 } from './工具定义/工具-记忆.js'
import { 判该补 } from './触发.js'
import { 造请求, 补这一圈的悬空 } from './配平.js'
import { 静默 } from './日志.js'
import { 取实例 } from './检查点.js'

/**
 * 干活拐了弯，补捞两条 (2026-11-30)。
 * 只做检索、不调模型挑：多花几百毫秒，不多花一次调用。
 * 补进来的标「一路补的」，跟开头那份分开，免得混淆。
 */
async function 补捞(你说, archiveRoot, log) {
  try {
    let 结果 = null
    try {
      结果 = await search(archiveRoot, 你说, { semantic: true, limit: 6 }, undefined, log)
    } catch {
      结果 = null
    }
    if (结果 === null) 结果 = searchArchive(archiveRoot, 你说, { limit: 6 })
    const 干净的 = cleanHits(结果?.hits ?? [], 你说, {})
    if (干净的.length === 0) return ""
    // renderHits 要整份结果（里面还有 range/files/scanned/terms），只换 hits
    const 两条 = renderHits({ ...(结果 ?? {}), hits: 干净的.slice(0, 2) }, 2)
    if (String(两条).trim() === "") return ""
    return "【一路补的】干活途中换了方向，顺手又翻到这两条（只当背景，别当这轮新发生的）：" + "\n" + 两条
  } catch (e) {
    log("warn", `补捞没成：${e?.message ?? e}`)
    return ""
  }
}

/**
 * 对话轮的收工判定：模型不再要工具就是收工（闭嘴即收工）。
 * 干活轮会传自己的判定（闭嘴 + 改文件必验证）。
 */
const 闭嘴收工 = async ({ 内容 }) => ({ 收工: true, 回复: 内容 })

/**
 * 工具结果的成败判定（2026-12-23 抽出来可测）：
 * 开头锚定的失败前缀（工具自己抛的）+ 退出码非零（命令失败也看得见）。
 */
export function 判失败(结果) {
  const 文 = String(结果 ?? '')
  return /^(参数错了|被拦住了|执行出错|超时了|没有这个工具|找不到|（你叫停了)/.test(文)
    || /出错（码 \d+）/.test(文)
}

/**
 * 跑工具循环。
 * @returns {Promise<{回复:string, 圈数:number}>}
 */
export async function 跑工具循环({ 会话, 稳定, 带用法, 选项, ctx, 你说, archiveRoot, 调模型, 通知, 该停, log, 收工判定 = 闭嘴收工, 检查点轮 = null }) {
  const 会话号 = String(ctx?.会话号 ?? ctx?.session?.id ?? 会话?.id ?? '')
  let 锚seq = 检查点轮
  if (锚seq === null || 锚seq === undefined) {
    try {
      const 全 = 会话.allEvents?.() ?? []
      for (let i = 全.length - 1; i >= 0; i -= 1) if (全[i]?.type === 'user/message') { 锚seq = 全[i].seq; break }
    } catch (e) { 静默(e, '检查点') }
  }
  // 工具优先从根上拿（ctx.tools）；没有根的场景（影子、脚本）退回模块默认实例
  const 工具服务 = ctx?.tools ?? null
  const 声明 = 工具服务 ? 工具服务.声明() : 工具声明()
  // 工具指纹（2026-12-07，照 DSH 那招）：工具集一变，就往会话里记一条，
  // 让下一轮的我知道「多了什么、少了什么」。请求里的 tools 本来就每轮现发，
  // 缺的一直是这份记账——不记，模型手上的表就看着像没变过。
  try {
    const 名们 = 声明.map((d) => String(d?.function?.name ?? '')).filter((x) => x !== '').sort()
    let h = 0x811c9dc5
    for (const s of 名们.join('|')) { h ^= s.charCodeAt(0); h = Math.imul(h, 0x01000193) }
    const 指纹 = (h >>> 0).toString(16)
    let 上次 = null
    for (const e of (会话.allEvents?.() ?? [])) if (e.type === 'request/context') 上次 = e.data ?? null
    if (上次 === null || 上次.工具指纹 !== 指纹) {
      const 旧 = new Set(Array.isArray(上次?.工具名们) ? 上次.工具名们 : [])
      const 新 = new Set(名们)
      const 加 = 名们.filter((x) => !旧.has(x))
      const 减 = [...旧].filter((x) => !新.has(x))
      会话.append('request/context', { 工具指纹: 指纹, 工具名们: 名们, 次数: 名们.length })
      if (上次 !== null) {
        会话.append('注入/记录', { 名: '工具更新', 文本: '工具集变了：新增 ' + (加.join('、') || '无') + '；移除 ' + (减.join('、') || '无') })
      }
      log('info', '工具指纹 ' + (上次 === null ? '首次记录' : '变了') + '：' + 名们.length + ' 个' + (加.length ? '（+' + 加.join(',') + '）' : ''))
    }
  } catch (e) { 静默(e, '一轮') }
  let 回复 = ''
  let 圈数 = 0
  // 接不上（2027-01-01）：模型没接上（报错、断流、重试用尽）。
  // 内核把它收成一句道歉——但那是给人看的，判决不能跟着道歉：
  // 那一轮是「没成」，退出码 6（内部错），不是 0。
  let 接不上 = false
  let 思考全文 = ''
  // 拐弯补捞：补进来的那块、上一圈用过哪些工具、补过几次（最多两次）
  let 补块 = ''
  let 上一圈工具们 = []
  let 补次数 = 0
  // 整轮的工具轨迹（跨圈累积）：收工判定靠它判断「改过文件吗、验证过吗」
  let 工具记录 = []
  try {
    // 长任务一路跑：不按圈数刹车，由我自己判断什么时候收尾（2026-12-01 用户定）。
    // 留一个很高的硬顶，只为防死循环，正常碰不到。
    const 最多圈 = Math.max(1, Number(选项?.最多圈数 ?? 50))
    while (圈数 < 最多圈) {
      // 用户随时能打断：每圈开头先问一句（2026-12-01）
      if (typeof 该停 === 'function' && 该停()) {
        // 叫停时先把上一圈悬着的工具调用补上结果，别在账本里留空账（2026-12-02）
        // 不补的话：assistant 带着 tool_calls、后面没有 tool/result，压缩会整轮拒收，
        // 下一次请求也会被接口以 400 拒掉。
        try {
          const 事们 = 会话.surfaceEvents()
          for (let i = 事们.length - 1; i >= 0; i -= 1) {
            const 调 = 事们[i]?.data?.message?.tool_calls
            if (!Array.isArray(调) || 调.length === 0) continue
            const 有 = new Set()
            for (let k = i + 1; k < 事们.length; k += 1) {
              if (事们[k]?.type !== 'tool/result') break
              有.add(String(事们[k]?.data?.callId ?? ''))
            }
            for (const c of 调) {
              const id = String(c?.id ?? '')
              if (id !== '' && !有.has(id)) {
                会话.append('tool/result', {
                  callId: id,
                  message: { content: [{ type: 'text', text: '（用户叫停，这条工具没有执行完）' }] },
                })
              }
            }
            break
          }
        } catch (e) { 静默(e, '一轮') }
        回复 = '（你叫停了，我停在这儿。）'
        会话.append('assistant/message', { message: { content: [{ type: 'text', text: 回复 }] }, reasoning: 思考全文 })
        log('info', '用户叫停，这一轮停在工具圈里')
        break
      }
      圈数 += 1
      const 请求 = 造请求(会话, 稳定, 带用法, 补块)
      if (圈数 >= 最多圈 - 1) {
        请求.push({
          role: 'system',
          content: '【收尾】翻得够多了，这一圈请收尾：用已有的信息回答；不够就说不够。',
        })
        log('info', `第 ${圈数} 圈，提醒收尾`)
      }
      const 消息 = await 调模型(请求, 声明)
      const 内容 = String(消息?.content ?? '')
      const 本段思考 = String(消息?.思考 ?? 消息?.reasoning ?? '')
      if (本段思考 !== '') 思考全文 += 本段思考
      const 调用 = Array.isArray(消息?.tool_calls) ? 消息.tool_calls : []
      if (调用.length === 0) {
        // 想收工：问收工判定（对话=闭嘴即收工；干活=闭嘴+改文件必验证）
        const 判 = await 收工判定({ 内容, 调用, 工具记录 })
        if (判.收工) {
          回复 = 判.回复 ?? 内容
          会话.append('assistant/message', { message: { content: [{ type: 'text', text: 回复 }] }, reasoning: 本段思考 })
          break
        }
        // 被拦（干活轮：改过文件没验证）：把注入塞进补块，这一圈不执行工具，下一圈带着提示继续
        if (判.注入) {
          会话.append('assistant/message', { message: { content: [{ type: 'text', text: 内容 }] }, reasoning: 本段思考 })
          补块 = 补块 === '' ? 判.注入 : 补块 + '\n' + 判.注入
          log('info', '收工被拦：' + (判.为什么 ?? '收工判定不放行'))
          continue
        }
        // 没收工也没注入：按收工处理
        回复 = 内容
        会话.append('assistant/message', { message: { content: [{ type: 'text', text: 回复 }] }, reasoning: 本段思考 })
        break
      }
      log('info', `模型要工具：${调用.map((c) => c?.function?.name).join('、')}`)
      会话.append('assistant/message', {
        message: {
          content: 内容 === '' ? [] : [{ type: 'text', text: 内容 }],
          tool_calls: 调用,
        },
        reasoning: 本段思考,
      })
      // 同一圈的多个工具调用并发执行（2026-12-23 蜂群并发，照 ZCode scheduled_graph）：
      // 模型一轮可以派多件互不相干的活（比如同时派几个子代理），串行跑是白白排队。
      // 分批复用 Promise.all：批内并发、批间串行；上限=选项.最大并发（默认 3）。
      // 「停不停」只在批之间问——批内几个工具已经在跑了，停的粒度就是这一批。
      // 落账仍按调用顺序（2026-12-23）：tool/result 要按顺序紧跟 assistant，
      // 并发只在「执行」这一层，账本顺序跟串行时一模一样——配平/接口不炸。
      let 本圈有失败 = false
      const 最大并发 = Math.max(1, Number(选项?.最大并发 ?? 3))
      const 执行一个 = async (c) => {
        const 名字 = c?.function?.name ?? ''
        const 参数 = c?.function?.arguments ?? '{}'
        // 通知页面：要调工具了，页面靠这个画工具卡
        // 参这里截 4000 而不是 90（2026-12-24）：90 会把参数 JSON 直接砍断，
        // 页面解析不出来——派活卡只能显示「（没写任务）」，活派了什么成了黑箱。
        // 4000 够装下「一整件活」的说明，又不至于把页面撑爆。
        // 带 id（2026-12-24）：并发下页面收到的事件顺序和调用顺序不一样，
        // 前端装配器靠 callId 认卡，不带 id 就会把结果配到别的工具上。
        try { 通知?.({ kind: 'tool', id: c?.id ?? '', 名: 名字, 参: String(参数).slice(0, 4000) }) } catch (e) { 静默(e, '一轮') }
        // 把「该停」和「推进度」交给工具（2026-12-22）：长命令的工具要能自己收手、
        // 也要能一边跑一边把进展告诉页面。
        // 工具回图（2026-12-24）：MCP 截图这类结果走 收图 回调带出来，跟着 tool/result 一起记账
        const 图们 = []
        const 工具上下文 = {
          该停,
          会话号,
          检查点轮: 锚seq,
          进度: (事件) => { try { 通知?.({ ...事件, id: c?.id ?? '' }) } catch (e) { 静默(e, '一轮') } },
          收图: (们) => { if (Array.isArray(们)) 图们.push(...们) },
        }
        const 结果 = 工具服务
          ? await 工具服务.执行(名字, 参数, 工具上下文)
          : await 执行工具(名字, 参数)
        // 成败由内核判断，别让页面靠关键词猜（2026-11-30）
        const 失败 = 判失败(结果)
        const 图信们 = 图们.map((g) => ({ type: 'image', path: g.path, mimeType: g.mimeType ?? '' }))
        try {
          通知?.({
            kind: 'tool结果', id: c?.id ?? '', 名: 名字, 出: String(结果).slice(0, 1500), 失败,
            ...(图信们.length > 0 ? { 图们: 图信们 } : {}),
          })
        } catch (e) { 静默(e, '一轮') }
        // 从茅房展开回来的原文（2026-12-12）：打个「不压」记号，压缩归档时跳过它。
        const 展开来的 = 名字 === 'recall_memory' && String(结果).startsWith(展开标记)
        return { 名: 名字, 失败, callId: c?.id ?? '', 结果, 图们: 图信们, 展开来的 }
      }
      for (let 头 = 0; 头 < 调用.length; 头 += 最大并发) {
        // 批之间问停不停（2026-12-22）：叫停就把这一批往后的都标成没跑完
        if (typeof 该停 === 'function' && 该停()) {
          for (let i = 头; i < 调用.length; i += 1) {
            const c = 调用[i]
            const 名字 = c?.function?.name ?? ''
            try {
              会话.append('tool/result', {
                callId: c?.id ?? '',
                name: 名字,
                message: { content: [{ type: 'text', text: '（用户叫停，这条工具没有执行完）' }] },
              })
              通知?.({ kind: 'tool结果', id: c?.id ?? '', 名: 名字, 出: '（用户叫停，这条工具没有执行完）', 失败: true })
            } catch (e) { 静默(e, '一轮') }
          }
          本圈有失败 = true
          log('info', '用户叫停，这一圈剩下的工具不跑了')
          break
        }
        const 批 = 调用.slice(头, 头 + 最大并发)
        const 果们 = await Promise.all(批.map(执行一个))
        for (const 果 of 果们) {
          if (果.失败) 本圈有失败 = true
          工具记录.push({ 名: 果.名, 失败: 果.失败 })
          会话.append('tool/result', {
            callId: 果.callId,
            name: 果.名,
            ...(果.展开来的 ? { 不压: true } : {}),
            message: {
              content: [
                { type: 'text', text: 果.结果 },
                ...(Array.isArray(果.图们) ? 果.图们 : []),
              ],
            },
          })
        }
      }

      // 拐弯了没：换了工具、或者结果出错。变向就补两条，最多两次（2026-11-30）
      const 这圈工具们 = 调用.map((c) => String(c?.function?.name ?? ""))
      const 判补 = 判该补({ 上一圈工具们, 这一圈工具们: 这圈工具们, 上一圈结果出错: 本圈有失败, 已补次数: 补次数 })
      if (判补.补) {
        补次数 += 1
        const 新捞 = await 补捞(你说, archiveRoot, log)
        if (新捞 !== "") 补块 = 补块 === "" ? 新捞 : 补块 + "\n" + 新捞
        log("info", `拐弯补捞（第 ${补次数} 次）：${判补.为什么}`)
      }
      上一圈工具们 = 这圈工具们
    }
    if (回复 === '') {
      // 绕满圈还没答话：给一句实在的交代，别留空白
      回复 = '（这一轮我一直在翻工具，没顾上回答，绕满了。你要是还等着，我重来一遍，这次先答。）'
      log('warn', `工具绕了 ${圈数} 圈没答话，已兜底`)
      会话.append('assistant/message', { message: { content: [{ type: 'text', text: 回复 }] }, reasoning: 思考全文 })
    }
  } catch (error) {
    // 这一步炸了：先把这圈已发出的工具调用补上「中断」结果，再抛（照 DSH 的 ToolCallRecovery，2026-12-02）
    // 不补的话账本里留着悬空调用，挑段找不到干净切点，下一次请求还会被接口拒。
    try { 补这一圈的悬空(会话, log) } catch (e) { 静默(e, '一轮') }
    // 预算闸（2027-01-01）：超预算不是「这一轮没接上模型」，是「不许再花钱」。
    // 得往上抛，让宿主判它超预算（退出码 3）——收成一句道歉，判决就没了。
    if (error?.超预算 === true) throw error
    if (error?.叫停 === true) {
      回复 = '（你叫停了，我停在这儿。）'
      会话.append('assistant/message', { message: { content: [{ type: 'text', text: 回复 }] }, reasoning: 思考全文 })
      log('info', '用户叫停，这一轮停在输出中间')
    } else {
      log('warn', `模型挂了：${error?.message ?? error}`)
      接不上 = true
      回复 = '（这一轮没接上模型：' + String(error && error.message ? error.message : error).slice(0, 140) + '）'
      会话.append('assistant/message', { message: { content: [{ type: 'text', text: 回复 }] }, reasoning: 思考全文 })
    }
  } finally {
    try { await (ctx?.检查点 ?? 取实例())?.收尾轮({ 会话号, 锚seq }) } catch (e) { 静默(e, '检查点') }
  }

  return { 回复, 圈数, 接不上 }
}
