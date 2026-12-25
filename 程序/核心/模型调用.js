// 模型调用（2026-12-10 从 server.js 拆出来）
// 管四件事：真流式调模型、重试、判模型、查真余额。
// 依赖由宿主用工厂函数注入（读配置、取根、用量），不直接碰宿主变量。

import { 复读闸, 思考退化闸 } from './防退化.js'
import { 静默, 取原因 } from './日志.js'

/**
 * @param {object} 依赖
 * @param {function} 依赖.读配置 读 config.json 的函数
 * @param {function} 依赖.取根 拿当前根（ctx）的函数
 * @param {object} 依赖.用量 累计用量对象（引用传递，改了宿主能看见）
 */
export function 造模型调用({ 读配置, 取根, 用量 }) {
  /** 这一轮是不是被用户叫停了（fetch 取消、上游断开都走这里）。 */
  function 是叫停(e, signal) {
    return e?.叫停 === true || e?.name === 'AbortError' || signal?.aborted === true
  }
  function 叫停错() {
    const e = new Error('用户叫停')
    e.叫停 = true
    return e
  }
  /**
   * 调模型：真流式。思考走 onDelta('reason', …)，正文走 onDelta('text', …)。
   * 返回整条的 { content, tool_calls, reasoning }。
   */
  async function 调模型(messages, tools, maxTokens = 2000, onDelta = () => {}, signal = null, 选项 = null) {
    const 配置 = 读配置()
    // 2026-12-24：地址和钥匙跟着配置走（配置里是接口清单那条），
    // 不再写死在代码里——换一家服务商不用改代码。环境变量仍然优先（那是运行时的真相）。
    const 端点 = String(配置.地址 ?? process.env.DEEPSEEK_BASE_URL ?? 'https://api.deepseek.com/v1').replace(/\/$/, '')
    const 钥匙 = String(配置.钥匙 ?? process.env.DEEPSEEK_API_KEY ?? '')
    // 请求体交给适配器（2026-12-03）：内核只说「要不要想、多少字」，不写字段名
    const 适配 = 取根()?.适配器?.取 ? 取根().适配器.取(配置) : null
    if (适配 === null) throw new Error('适配器插件没挂上：根上没有 适配器.取')
    const body = 适配.拼请求({ 模型: 配置.model, 历史: messages, 工具: tools, 字数: maxTokens, 想思考: 配置.思考 === true })

    if (signal?.aborted === true) throw 叫停错()
    // 2026-12-25：连响应头都等不到的时候也要断。
    // 以前只有「流里没数据」有说法，连接挂在那儿一声不吭，整轮就卡死在这。
    const 头超时毫秒 = Math.max(1000, Number(选项?.空闲超时 ?? 120000))
    let res
    try {
      let 头闹钟 = null
      const 头限时 = new Promise((_, 拒) => { 头闹钟 = setTimeout(() => 拒(new Error('响应头超时')), 头超时毫秒) })
      头限时.catch(() => {})
      try {
        res = await Promise.race([
          fetch(端点 + '/chat/completions', {
            method: 'POST',
            headers: { 'content-type': 'application/json', authorization: `Bearer ${钥匙}` },
            body: JSON.stringify(body),
            ...(signal ? { signal } : {}),
          }),
          头限时,
        ])
      } finally {
        if (头闹钟 !== null) clearTimeout(头闹钟)
      }
    } catch (e) {
      if (String(e?.message ?? e) === '响应头超时') {
        const 错 = new Error('模型接口 ' + Math.round(头超时毫秒 / 1000) + ' 秒没有回话，这一轮断了')
        错.状态 = 408
        throw 错
      }
      if (是叫停(e, signal)) throw 叫停错()
      // 连不上要带底层原因（2026-12-11）：以前只剩一句 fetch failed，是 DNS、证书还是断网全靠猜。
      const 因 = 取原因(e)
      throw new Error('连不上模型接口' + (因 !== '' ? '：' + 因 : '：' + String(e?.message ?? e)))
    }
    if (!res.ok) {
      // 状态码带上：重试的时候要分得清「限流了等一等」和「参数错了别再试」。
      const 错 = new Error(`接口 ${res.status}：${(await res.text()).slice(0, 200)}`)
      错.状态 = res.status
      const 等 = Number(res.headers?.get?.('retry-after') ?? '')
      if (Number.isFinite(等) && 等 > 0) 错.等多久 = Math.min(30000, 等 * 1000)
      throw 错
    }

    const reader = res.body.getReader()
    const decoder = new TextDecoder()
    let buf = ''
    let 正文 = ''
    let 思考 = ''
    const 调用 = []
    const 正文闸 = new 复读闸()
    const 思考闸 = new 思考退化闸()
    let 掐了 = ''

    // 2026-12-25：上游挂着不吭声时，reader.read() 以前会永远等下去——
    // 整轮就卡在那儿：不落盘、界面不动，用户只能重启宿主。
    // 现在加一个「多久没新数据就算断」的空闲超时；断了当 408，不重试，直接明说。
    const 空闲超时毫秒 = Math.max(1000, Number(选项?.空闲超时 ?? 120000))
    const 读一块 = async () => {
      let 闹钟 = null
      const 限时 = new Promise((_, 拒) => { 闹钟 = setTimeout(() => 拒(new Error('流空闲超时')), 空闲超时毫秒) })
      限时.catch(() => {})
      try { return await Promise.race([reader.read(), 限时]) }
      finally { if (闹钟 !== null) clearTimeout(闹钟) }
    }
    while (true) {
      if (signal?.aborted === true) throw 叫停错()
      let 一块
      try {
        一块 = await 读一块()
      } catch (e) {
        if (String(e?.message ?? e) === '流空闲超时') {
          const 错 = new Error('模型接口 ' + Math.round(空闲超时毫秒 / 1000) + ' 秒没有新数据，这一轮断了')
          错.状态 = 408
          throw 错
        }
        throw e
      }
      const { done, value } = 一块
      if (done) break
      buf += decoder.decode(value, { stream: true })
      const lines = buf.split('\n')
      buf = lines.pop() ?? ''
      for (const line of lines) {
        const t = line.trim()
        if (!t.startsWith('data:')) continue
        const payload = t.slice(5).trim()
        if (payload === '[DONE]') continue
        let obj
        try {
          obj = JSON.parse(payload)
        } catch {
          continue
        }
        // 用量的那一包没有正文，只有 usage
        if (obj?.usage) {
          const u = obj.usage
          用量.提示 += Number(u.prompt_tokens) || 0
          用量.完成 += Number(u.completion_tokens) || 0
          用量.命中 += Number(u.prompt_cache_hit_tokens) || Number(u.prompt_tokens_details?.cached_tokens) || 0
          用量.未中 += Number(u.prompt_cache_miss_tokens) || 0
          用量.调用 += 1
          // 末次提示 = 主对话这一次真正带进去的上下文大小（2026-12-02 修）。
          // 2026-12-25：只有主对话的调用才许改它（选项.记末次）。
          // 判模型 / critic / 写摘要这些小调用一写，水位就被 520 这种数字顶掉，
          // 系数跟着变 0.001，压一轮永远「没到线」——再也不压了。
          if (选项?.记末次 === true) {
            用量.末次提示 = Number(u.prompt_tokens) || 用量.末次提示
            用量.末次命中 = Number(u.prompt_cache_hit_tokens) || Number(u.prompt_tokens_details?.cached_tokens) || 0
          }
        }
        const d = obj?.choices?.[0]?.delta
        if (d === undefined) continue
        // 增量也交给适配器读（2026-12-03）：字段名不写在核心里
        const 增 = 适配.读增量(d)
        if (增.思考 !== '') {
          思考 += 增.思考
          onDelta('reason', 增.思考)
          if (思考闸.喂(增.思考)) { 掐了 = '思考段复读'; break }
        }
        if (增.正文 !== '') {
          正文 += 增.正文
          onDelta('text', 增.正文)
          if (正文闸.喂(增.正文)) { 掐了 = '正文复读'; break }
        }
        if (Array.isArray(增.工具们)) {
          for (const piece of d.tool_calls) {
            const i = Number(piece.index) || 0
            if (调用[i] === undefined) 调用[i] = { id: '', type: 'function', function: { name: '', arguments: '' } }
            if (piece.id) 调用[i].id = piece.id
            if (piece.function?.name) 调用[i].function.name += piece.function.name
            if (piece.function?.arguments) 调用[i].function.arguments += piece.function.arguments
          }
        }
      }
    }

    if (掐了 === '') {
      思考闸.收尾()
      正文闸.收尾()
      if (思考闸.触发) 掐了 = '思考段复读（收尾时才够数）'
      else if (正文闸.触发) 掐了 = '正文复读（收尾时才够数）'
    }
    if (掐了 !== '') {
      const 前 = 正文.length
      正文 = 正文闸.截断(正文)
      try { reader.cancel() } catch (e) { 静默(e, '模型调用') }
      console.log(`[防退化] ${掐了}：正文 ${前} 字截到 ${正文.length} 字`)
      onDelta('cut', `（${掐了}，掐断了）`)
    }

    return {
      content: 正文,
      思考,
      掐了,
      tool_calls: 调用.length > 0 ? 调用.filter(Boolean) : undefined,
    }
  }

  /** 调模型 + 重试：网络抽风很常见，别一次失败就放弃。两种失败都重试：抛错、或接上了但正文和工具都空。叫停不重试。 */
  async function 调模型稳(messages, tools, maxTokens, onDelta, signal = null, 选项 = null) {
    let 最后错 = null
    for (let 次 = 1; 次 <= 4; 次 += 1) {
      if (signal?.aborted === true) throw 叫停错()
      try {
        const 果 = await 调模型(messages, tools, maxTokens, onDelta, signal, 选项)
        const 有正文 = String(果?.content ?? "").trim() !== ""
        const 有调用 = Array.isArray(果?.tool_calls) && 果.tool_calls.length > 0
        const 有思考 = String(果?.思考 ?? 果?.reasoning ?? "").trim() !== ""
        if (有正文 || 有调用) return 果
        最后错 = new Error(有思考 ? "只出了思考，正文和工具都是空的" : "回了个空的")
        console.log(`[重试] 第 ${次} 次${有思考 ? "空回（只有思考）" : "空回"}`)
      } catch (e) {
        if (是叫停(e, signal)) throw 叫停错()
        // 2026-12-24：4xx（除 429）是「请求本身不对」，再试一百遍也一样——
        // 立刻抛出去，别把用户的额度耗在重试上。429 是限流，要等。
        const 状态 = Number(e?.状态 ?? 0)
        if (状态 >= 400 && 状态 < 500 && 状态 !== 429) {
          console.log(`[模型] 接口 ${状态}，不重试：${String(e?.message ?? e)}`)
          throw e
        }
        最后错 = e
        console.log(`[重试] 第 ${次} 次失败：${String(e?.message ?? e)}`)
      }
      if (次 < 4) {
        // 退避改成指数（2026-12-24）：以前是 0.6/1.2/1.8 秒，撞上服务商的
        // 每分钟限额（MiniMax 200 RPM / 1000 万 TPM）根本缓不过来。
        // 服务商给了 Retry-After 就听它的。
        const 指数 = Math.min(8000, 600 * (2 ** (次 - 1)))
        const 等 = Math.max(指数, Number(最后错?.等多久 ?? 0))
        await new Promise((r) => setTimeout(r, 等 + Math.random() * 400))
      }
    }
    throw 最后错
  }

  const 判模型 = async (system, user, 额度 = 1200) => {
    const r = await 调模型([
      { role: 'system', content: system },
      { role: 'user', content: user },
    ], null, Math.max(800, Number(额度) || 1200)) // 判断给 1200；写摘要要更多（思考会吃额度）
    return r.content
  }

  /**
   * 查真余额：官方 /user/balance。查不到就回 null。
   * 2026-12-24：只有 deepseek 这类接口有这个接口（余额挂在它自家平台上）。
   * 换成别家就回 null——面板显示「查不了」，比报一个错数字诚实。
   */
  async function 查余额() {
    try {
      const 配 = 取根()?.models?.读 ? 取根().models.读() : { 接口们: [] }
      const 名 = 配?.默认 ?? ""
      const 条 = (配?.接口们 ?? []).find((x) => x.名 === 名) ?? (配?.接口们 ?? [])[0]
      const 钥匙 = String(条?.钥匙 ?? process.env.DEEPSEEK_API_KEY ?? "")
      if (钥匙 === "") return null
      const 基 = String(条?.地址 ?? 'https://api.deepseek.com/v1').replace(/\/v1\/?$/, '')
      if (!/deepseek/i.test(基)) return null   // 这家没有 /user/balance，查了也是白查
      const r = await fetch(基 + "/user/balance", { headers: { authorization: "Bearer " + 钥匙 }, signal: AbortSignal.timeout(12000) })
      if (!r.ok) return null
      const j = await r.json()
      const 币 = (j?.balance_infos ?? [])[0] ?? {}
      return Number(币?.total_balance ?? NaN)
    } catch {
      return null
    }
  }

  return { 调模型, 调模型稳, 判模型, 查余额 }
}
