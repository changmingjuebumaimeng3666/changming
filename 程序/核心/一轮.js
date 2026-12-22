// 内核的一轮（2026-11-29）
// 会话 → 两个水合 → 尾巴 → 调模型（带工具循环）→ 存回复 → 后置（压 / 掐 / 折）
// 每一段都单独 try：后置哪一步失败，都不许把这一轮带走。

import { 当前轮 } from './请求.js'
import { hydratePersona } from '../dsh-study/lib/人格.js'
import { search, searchArchive, renderHits } from '../dsh-metabolism/recall.js'
import { cleanHits, pickWorth, renderPicked } from '../dsh-metabolism/水合.js'
import { 压一轮 } from './压缩.js'
import { 折叠一轮 } from './折叠.js'
import { 补天摘要 } from './天摘要.js'
import { 工具声明, 执行工具, 工具用法 } from './工具.js'
import { 展开标记 } from './工具定义/工具-记忆.js'
import { 清空 as 清空提示词, 加段落, 加注入, 装配 } from './提示词.js'
import { 造主脑写摘要 } from './主脑摘要.js'
import { 候选清单 } from '../dsh-study/lib/判断库.js'
import { 判该捞, 判该补 } from './触发.js'
import { 读画像两份, 位置段, 地盘与许可 } from './画像.js'
import { 造请求, 补这一圈的悬空, 设修剪 } from './配平.js'
import { 静默 } from './日志.js'

const 说 = (text) => ({ message: { content: [{ type: 'text', text }] } })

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

  // 一、收话
  // 带图的就把图块一起存进账本（存路径，不存图，不然账本会爆）
  const 用户块 = [{ type: 'text', text: 你说 }]
  for (const p of (Array.isArray(附件们) ? 附件们 : []).slice(0, 6)) {
    if (typeof p !== 'string' || p === '') continue
    const 像图 = /\.(png|jpe?g|webp|gif)$/i.test(p)
    用户块.push(像图 ? { type: 'image', path: p } : { type: 'file', path: p })
  }
  会话.append('user/message', { message: { content: 用户块 }, ...(来源 !== '' ? { 来源 } : {}), ...(当前轮() !== null ? { 轮: 当前轮() } : {}) })

  // 二、两个水合（并行跑：一个查判断，一个查原文，互不依赖）
  // 2026-11-30 改：原来串着跑，一个四秒一个四秒，开头十秒页面什么都没有。
  // 并行之后取慢的那个，省一半。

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

  // 三、提示词装配（照 DSH）：稳定段落进前面吃缓存，动态注入跟尾巴走
  清空提示词()
  // 人格现在也从根上的服务取（2026-12-05）：服务没挂上才退回自己读文件。
  const { 宪法, 其余: 画像其余 } = (ctx?.persona?.读画像 ? ctx.persona.读画像(log) : 读画像两份(archiveRoot, log))
  // 宪法独占最前：它一年不动，前缀缓存全花在它身上最值
  加段落({ 名: '宪法', 序: 10, 文本: 宪法 })
  加段落({ 名: '工具用法', 序: 20, 文本: ctx?.tools ? ctx.tools.用法() : 工具用法() })
  // 地盘与许可：路径从选项来，策略也跟着来（2026-11-30）
  加段落({ 名: '地盘与许可', 序: 30, 文本: 地盘与许可(选项) })
  加段落({ 名: '我在哪', 序: 35, 文本: 位置段(选项) })
  // 画像（我、相处、签名）照 DSH：**每会话只注一次**，放在这一会话的第一轮。
  // 每轮念一遍条款，会把我念成一个照章办事的东西（2026-11-30 用户定）。
  // 取第一批 user 消息判断是不是第一轮：你说的话刚在开头 append 过，所以首轮 = 1。
  const 表 = 会话.surfaceEvents()
  // 轮数按账本算（2026-12-06）：表层会被压缩缩水，按它算十轮的线永远差一点。
  const 全部事件 = 会话.allEvents?.() ?? 表
  const 第几轮 = 全部事件.filter((e) => e.type === 'user/message').length
  // 什么时候该注画像：会话第一轮，或者上次压缩之后还没补过（压缩会把第一轮那段压走）
  let 最后压缩序 = 0
  let 最后注序 = 0
  for (const e of 表) {
    if (e.type === 'compact-checkpoint' || e.type === 'summary-fold' || e.type === 'summary-rehydrate' || e.type === 'compacted-summary') 最后压缩序 = e.seq
    if (e.type === '画像/注') 最后注序 = e.seq
  }
  // 每十轮补一次（2026-12-06 用户定）：以前只在开窗和压缩后注，中间几十轮它就忘了自己是谁。
  // 十轮是折中——二十轮太松，压缩随时可能把那份吞掉；多注一份一千多 token，在四十万里不算事。
  let 上次注轮 = -99
  for (const e of 全部事件) if (e.type === '画像/注') 上次注轮 = Number(e.data?.第几轮 ?? 0)
  const 该注画像 = 第几轮 <= 1
    || (第几轮 - 上次注轮 >= 10)
    || (最后压缩序 > 最后注序 && 最后压缩序 > 0)
  // 本回合起点：注入要挂到这一回合的回复上。必须在使用之前算出来，
  // 以前放在下面，前面引用它会抛 TDZ 错、被 try 吞掉，注入记录就悄悄不落盘（2026-12-05 修）。
  let 回合起 = 0
  try {
    for (const e of 会话.surfaceEvents()) if (e.type === 'user/message') 回合起 = e.seq
  } catch (e) { 静默(e, '一轮') }

  if (画像其余 !== '' && 该注画像) {
    加注入({ 名: '画像', 序: 5, 文本: 画像其余 })
    try { 会话.append('注入/记录', { 名: '画像', 文本: 画像其余, 回合: 回合起 }) } catch (e) { 静默(e, '一轮') }
    try { 会话.append('画像/注', { 第几轮, 因为压缩: 最后压缩序 > 最后注序 }) } catch (e) { 静默(e, '一轮') }
  }
  if (typeof 判断块 === 'string' && 判断块 !== '') {
    加注入({ 名: '判断水合', 序: 10, 文本: 判断块 })
    try { 会话.append('注入/记录', { 名: '判断水合', 文本: 判断块, 回合: 回合起 }) } catch (e) { 静默(e, '一轮') }
  }
  // 待审候选（2026-12-22）：后台蒸出来的还没生效，主脑得看见它、亲自定夺。
  // 挂在水合上不行——水合后面有「该不该翻旧账」那道闸，闸一关候选就送不到眼前，
  // 候选永远没人审，判断库就再也不长了。所以这里无条件注。
  const 待审块 = 候选清单(archiveRoot)
  if (待审块 !== '') {
    加注入({ 名: '待审候选', 序: 11, 文本: 待审块 })
    try { 会话.append('注入/记录', { 名: '待审候选', 文本: 待审块, 回合: 回合起 }) } catch (e) { 静默(e, '一轮') }
  }
  if (typeof 原文块 === 'string' && 原文块 !== '') {
    加注入({ 名: '原文水合', 序: 20, 文本: 原文块 })
    try { 会话.append('注入/记录', { 名: '原文水合', 文本: 原文块, 回合: 回合起 }) } catch (e) { 静默(e, '一轮') }
  }
  const 装好 = 装配()
  const 稳定 = 装好.稳定
  const 带用法 = 装好.动态
  // 清单里也把「中间那段历史」列出来，顺序才完整：
  // 稳定段落 → 历史 → 动态注入（2026-11-30）
  const 历史条们 = 会话.surfaceEvents()
  let 历史字 = 0
  for (const e of 历史条们) {
    const 块 = e.data?.content ?? e.data?.message?.content ?? []
    历史字 += 块.reduce((a, b) => a + String(b?.text ?? '').length, 0)
  }
  const 历史项 = {
    类: '历史',
    名: '对话历史',
    字: 历史字,
    文本: `这一轮带上了 ${历史条们.length} 条历史（正文合计约 ${历史字} 字），排在稳定段之后、注入之前。`,
  }
  const 提示清单 = [
    ...装好.清单.filter((x) => x.类 === '段落'),
    历史项,
    ...装好.清单.filter((x) => x.类 === '注入'),
  ]

  // 四、调模型（带工具循环，最多五圈；第三圈起给刹车）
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
  let 思考全文 = ''
  // 拐弯补捞：补进来的那块、上一圈用过哪些工具、补过几次（最多两次）
  let 补块 = ''
  let 上一圈工具们 = []
  let 补次数 = 0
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
      let 本圈有失败 = false
      for (const c of 调用) {
        const 名字 = c?.function?.name ?? ''
        const 参数 = c?.function?.arguments ?? '{}'
        // 圈里每个工具之前都问一句停不停（2026-12-22）：
        // 模型一轮可以发好几个工具调用，用户在第一个跑的时候按了停止，
        // 后面的就不该接着跑——以前只在圈开头问一次，圈里的第二个照样执行。
        if (typeof 该停 === 'function' && 该停()) {
          try {
            会话.append('tool/result', {
              callId: c?.id ?? '',
              name: 名字,
              message: { content: [{ type: 'text', text: '（用户叫停，这条工具没有执行完）' }] },
            })
            通知?.({ kind: 'tool结果', 名: 名字, 出: '（用户叫停，这条工具没有执行完）', 失败: true })
          } catch (e) { 静默(e, '一轮') }
          本圈有失败 = true
          log('info', '用户叫停，这一圈剩下的工具不跑了')
          break
        }
        // 通知页面：要调工具了，页面靠这个画工具卡
        try { 通知?.({ kind: 'tool', 名: 名字, 参: String(参数).slice(0, 90) }) } catch (e) { 静默(e, '一轮') }
        // 把「该停」和「推进度」交给工具（2026-12-22）：长命令的工具要能自己收手、
        // 也要能一边跑一边把进展告诉页面。以前工具执行期间这两样都是断的——
        // 所以命令跑起来是个黑盒，用户按停止也停不下来。
        const 工具上下文 = { 该停, 进度: (事件) => { try { 通知?.(事件) } catch (e) { 静默(e, '一轮') } } }
        const 结果 = 工具服务
          ? await 工具服务.执行(名字, 参数, 工具上下文)
          : await 执行工具(名字, 参数)
        // 成败由内核判断，别让页面靠关键词猜（2026-11-30）
        // 「被叫停」也算没成功（2026-12-22）：命令被掐断时返回的是一句人话，
        // 不加这条，卡片上会显示成绿的 ✓，看着像跑成功了。
        const 失败 = /^(参数错了|被拦住了|执行出错|超时了|没有这个工具|找不到|\(你叫停了)/.test(String(结果))
        if (失败) 本圈有失败 = true
        try { 通知?.({ kind: 'tool结果', 名: 名字, 出: String(结果).slice(0, 1500), 失败 }) } catch (e) { 静默(e, '一轮') }
        // 从茅房展开回来的原文（2026-12-12）：打个「不压」记号，压缩归档时跳过它，
        // 不然同一件事会在茅房里存两份（11-20 那次就剪掉过八千多条重复原文）。
        const 展开来的 = 名字 === 'recall_memory' && String(结果).startsWith(展开标记)
        会话.append('tool/result', {
          callId: c?.id ?? '',
          name: 名字,
          ...(展开来的 ? { 不压: true } : {}),
          message: { content: [{ type: 'text', text: 结果 }] },
        })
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
    if (error?.叫停 === true) {
      回复 = '（你叫停了，我停在这儿。）'
      会话.append('assistant/message', { message: { content: [{ type: 'text', text: 回复 }] }, reasoning: 思考全文 })
      log('info', '用户叫停，这一轮停在输出中间')
    } else {
      log('warn', `模型挂了：${error?.message ?? error}`)
    回复 = '（这一轮没接上模型：' + String(error && error.message ? error.message : error).slice(0, 140) + '）'
    会话.append('assistant/message', { message: { content: [{ type: 'text', text: 回复 }] }, reasoning: 思考全文 })
    }

  }

  // 叫停后不再跑压缩/折叠/天摘要；锁要尽快松开，剩下的下一轮再算。
  if (typeof 该停 === 'function' && 该停()) {
    log('info', '用户叫停，跳过这一轮的后置压缩/折叠/天摘要')
    return { 回复, 判断块, 原文块, 尾巴长: 带用法.length, 圈数, 压果: null, 掐果: null, 折果: null, 天果: null, 提示清单, 叫停: true }
  }

  // 五、后置：每一步都单独兜住
  let 压果 = null
  try {
    // 摘要额度抬到 20000（2026-12-06）：判模型默认给 1200，思考一吃就空，摘要只能留指针
    const 写摘要 = 判模型 ? (s, u) => 判模型(s, u, 20000) : null
    // 压缩那一刻让主脑自己写这段摘要：它带着自己的回合、工具轨迹和当时的思考来写，
    // 写出来的是「我经历过什么」，不是旁观者从文字里推出来的结论。
    // 走静默通道——摘要不是回复，不能流到页面上去。
    const 主脑写摘要 = 造主脑写摘要({ 调模型静, 稳定, archiveRoot, 通知, 该停 })
    压果 = ctx?.compaction?.压对话
      ? await ctx.compaction.压对话(会话, 选项, log, 写摘要, 主脑写摘要)
      : await 压一轮(会话, 选项, log, 写摘要, 主脑写摘要)
  } catch (error) {
    log('warn', `压缩挂了：${error?.message ?? error}`)
  }
  // 掐中段那一步撤了（2026-12-02 照 DSH）：截断只在工具出口做一次，
  // 超长的已经落盘、只带尾巴和路径回来，这里再掐就是多一刀、白丢信息。
  let 折果 = null
  const 掐果 = null
  try {
    // 折叠：总量满十二万才动，按层配额降级，降级调模型批量写
    折果 = await 折叠一轮(会话, 选项, log, 判模型 ?? null)
  } catch (error) {
    log('warn', `折叠挂了：${error?.message ?? error}`)
  }

  // 天摘要（2026-12-13）：把昨天及更早的 L1 事件摘要合成一天一条天摘要，写进时间线。
  // 跟折叠链是两码事：折叠管窗口里的摘要总量，天摘要管记忆页今天那条记什么。
  // 没有待补的天时这一步一步都不走（该补的天 只读两个文件，很便宜）。
  let 天果 = null
  try {
    if (选项?.天摘要 !== false) {
      天果 = await 补天摘要(选项, 判模型 ?? null, log)
    }
  } catch (error) {
    log('warn', `天摘要挂了：${error?.message ?? error}`)
  }

  return { 回复, 判断块, 原文块, 尾巴长: 带用法.length, 圈数, 压果, 掐果, 折果, 天果, 提示清单 }
}







