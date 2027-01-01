// 发送（2026-12-01 从 App.jsx 抽出来）：一轮对话的全部流程。
// 它只管「把话发出去、把流接回来、把条子改对」；壳给它状态，它给壳结果。
import { useCallback } from 'react'
import { 接口 } from './接口.js'
import { 流 } from './流缓冲.js'
import { 建装配器 } from './流装配.js'
import { 流块类, 换流块 } from './消息块.js'
import { 记派活, 记子事件, 读过程 } from './派活过程.js'
import { 发检查点事件 } from './检查点数据.js'
import { 静默 } from './静默.js'

/** 这一轮念到第几个字了（边写边念用）。只在这条流程里用。 */
let 念到哪个字 = 0

/**
 * 这一轮请求的中断器（2026-12-11）。
 * 以前界面根本没有 abort，点停止只发一个 /stop，前端要等流自己收尾，
 * 页面一直转圈。现在按住这个能当场把连接断掉。
 */
let 本轮控 = null

/** 叫停：当场断掉这一轮的网络请求（服务端那边由 /stop 负责松手）。 */
export function 中断本轮() {
  try { 本轮控?.abort() } catch {
    // 已经断了就算了
  }
}

export function use发送({ 改末条, 滚到底, 设用量, 设框, 设提醒, 设压缩态,
  条们, 设条们, 忙, 设忙, 输入, 设输入, 图片们, 设图片们, 文件们, 设文件们, 通知状态, 刷新, 自动念, 排队念, 切句, 干活档, 目标档, 设检查点询问,
}) {

  const 发 = useCallback(async (覆盖文) => {
    const 文 = String(覆盖文 ?? 输入 ?? '').trim()
    const 有附件 = 图片们.length > 0 || 文件们.length > 0
    if ((文 === '' && !有附件) || 忙) return
    // 先把图留住：气泡要立刻带上它，不然要等这一轮结束、刷新历史才看得到（2026-12-02）
    const 图们 = [...图片们]
    设输入('')
    设图片们([])
    设文件们([])
    设忙(true)
    // 状态只在真的变了才往上通知（2026-12-02）：以前每来一个字都调一次，
    // 上层 state 一变就整页重渲染，流式的时候卡就卡在这儿。
    let 上次状态 = ''
    const 报状态 = (新) => {
      const v = String(新 ?? '')
      if (v === 上次状态) return
      上次状态 = v
      通知状态(v)
    }
    报状态('在想')

    const 我条 = {
      id: 'u' + Date.now(),
      role: 'me',
      时间: Date.now(),
      parts: [
        ...(文 === '' ? [] : [{ type: 'text', text: 文 }]),
        ...图们.map((x) => ({ type: 'image', path: x.路径 })),
      ],
      流式: false,
    }
    const 它条 = { id: 'a' + Date.now(), role: 'you', parts: [], 流式: true, 时间: Date.now() }
    const 它id = 它条.id
    设条们((旧) => [...旧, 我条, 它条])
    try { 滚到底(true) } catch (e) { 静默(e, '发送') }

    // 输入里写到的路径也当附件带上（2026-12-02）：不用再单独拖一次
    const 输入里的路径 = (String(文).match(/[A-Za-z]:\\[^\s"'<>|]+/g) ?? [])
    let 推过 = 0
    // 正文攒在流缓冲里（React 外面），只在「落点」收一次（2026-12-02）：
    // 每 140 毫秒刷 state 会让整列跟着 diff，社区的做法都是缓冲区 + rAF。
    流.清空()
    // 2026-12-03 照 DSH 分工：
    // 流式期间「正文」只活在缓冲里、由尾巴组件用 React 元素逐字画（不换 innerHTML，不闪）；
    // 消息体（parts）只在最后落一次，避免同一段字出现两遍。
    // 收流（2026-12-03）：装配器说现在有哪些块，消息体照着换一份。
    // 块形状和界面一致；顺序由装配器保证，同一段字只画一次。
    // 2026-12-11 修（复审 P0-1）：只换「从流里来的」三类块——正文、思考、工具。
    // 其余块（note 提示、approval 审批卡、heartbeat 心跳标记）是别处塞进来的，
    // 这里整份替换会把它们抹掉：出错提示闪一下就没、审批卡还没点就自己消失。
    // 2026-12-13 修：换的时候只就地换流里来的三类，别处的留在原位（见 ./消息块.js）。
    const 收流 = () => {
      const 块们 = 装配.快照().map((x) => {
        if (x.kind === 'tool') {
          return { type: 'tool', 名: x.name, 参: x.args, 出: x.result, 态: x.state, 失败: x.failed === true, 进展: x.进展 ?? null, 图们: x.图们 ?? [], id: x.callId ?? '', 过程: 读过程(x.callId) ?? null }
        }
        return { type: x.kind === 'think' ? 'think' : 'text', text: x.text }
      })
      改末条(它id, (条) => {
        // 就地替换（2026-12-13）：流里来的三类块按顺序换成新的，
        // 别处塞进来的（审批卡、提示、心跳标记）留在原来的位置。
        // 以前是把它们全推到末尾重排——审批卡会随着长命继续说话被挤到最后，
        // 用户看着就像「卡飘走了、还多了一张」（用户 20:08 重启后实测）。
        条.parts = 换流块(条.parts, 块们)
      })
    }
    // 冲刷节拍已停（2026-12-10 阶段 3C）：以前每三帧收流一次，每次都换掉整页 state，
    // 实测每秒 19.4 次整页重渲染、150 次 marked.parse、150 次工具卡重画。
    // 现在正文只活在流缓冲里，由流尾巴自己订阅着画；
    // 消息体（parts）只在出工具、工具出结果、这一轮结束时落一次。
    const 装配 = 建装配器()
    let 本轮正文 = ""
    念到哪个字 = 0
    // 这一轮的网络请求挂上中断器（2026-12-11）：点停止能当场断，界面不用等服务端收尾
    本轮控 = typeof AbortController === 'function' ? new AbortController() : null
    try {
      const res = await fetch(接口('/chat'), {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        signal: 本轮控?.signal,
        body: JSON.stringify({ messages: [{ role: 'user', content: 文 === '' ? '（看附件）' : 文 }], 图片们: [...图片们.map((x) => x.路径), ...文件们.map((x) => x.路径), ...输入里的路径], mode: 干活档 ? 'work' : 'chat', 目标: 目标档 === true }),
      })
      if (!res.ok || !res.body) {
        // 409 是「上一轮还在收尾」，不是连不上（2026-12-11）：把服务端那句话原样给人看。
        let 话 = '连不上：' + res.status
        if (res.status === 409) {
          话 = '上一轮还在收尾，等它落地再发'
          try {
            const 体 = await res.json()
            if (体 && typeof 体.错误 === 'string' && 体.错误 !== '') 话 = 体.错误
          } catch { /* 读不出就用默认那句 */ }
        }
        if (res.status === 429) {
          // 429 是预算闸（2027-01-01）：今天花超了，模型一次都不许调。
          话 = '今天的额度用完了，不许再调模型（预算闸拦下的）'
          try {
            const 体 = await res.json()
            if (体 && typeof 体.错误 === 'string' && 体.错误 !== '') 话 = 体.错误
          } catch { /* 读不出就用默认那句 */ }
        }
        改末条(它id, (条) => { 条.流式 = false; 条.parts.push({ type: 'error', text: 话, 原话: 文 }) })
        return
      }
      const 读 = res.body.getReader()
      const 解 = new TextDecoder()
      let 缓 = ''
      while (true) {
        const { done, value } = await 读.read()
        if (done) break
        缓 += 解.decode(value, { stream: true })
        const 段们 = 缓.split('\n\n')
        缓 = 段们.pop() ?? ''
        for (const 段 of 段们) {
          const 行 = 段.trim()
          if (!行.startsWith('data:')) continue
          const 载 = 行.slice(5).trim()
          if (载 === '[DONE]') continue
          let obj
          try { obj = JSON.parse(载) } catch { continue }
          if (obj.kind === 'error') {
            改末条(它id, (条) => { 条.流式 = false; 条.parts.push({ type: 'error', text: '出错了：' + obj.delta, 原话: 文 }) })
          } else if (obj.源) {
            // 子代理内部的事件（2026-12-24）：不进主流，归到对应委派卡的「过程」里。
            // 为什么先判 源：子代理的工具事件跟主脑的长得一样（kind:'tool'），
            // 不先拦一道，装配器会把它当成主脑的工具，在主流里多画一张卡。
            记子事件(obj.id, obj)
            收流()
          } else if (obj.kind === 'agent') {
            // 派活生命周期（2026-12-24）：后端早就在推，前端以前收到就丢。
            记派活(obj.id, obj)
            收流()
          } else if (obj.kind === 'goal') {
            // 目标模式（2026-12-24）：攒成一张目标卡，放在这条消息的最前面。
            // 目标卡不是流里来的块（消息块.js 的 流块类 不认它），所以 收流 不会把它冲掉。
            改末条(它id, (条) => {
              let 卡 = 条.parts.find((p) => p.type === 'goal')
              if (卡 === undefined) {
                卡 = { type: 'goal', 事件们: [] }
                条.parts.unshift(卡)
              }
              卡.事件们.push(obj)
            })
          } else if (obj.kind === 'reason') {
            报状态('在想')
            流.写思(obj.delta)
            装配.思考(obj.delta)
          } else if (obj.kind === 'text') {
            本轮正文 += String(obj.delta ?? "")
            报状态('在写')
            // 边写边念：从「念到哪个字」往后看，凑出整句就先送合成（2026-12-01）
            if (自动念) {
              // 攒够再念（2026-12-03 修碎句）：以前每来一小段就合成一句，
              // 听着是一截一截的。现在至少攒到 60 字，或者凑够一个长句（>=20 字带句末标点）才送。
              const 没念过的 = 本轮正文.slice(念到哪个字)
              // 位置按原文算（2026-12-06）：以前 念到哪个字 += 攒.length，
              // 可切句会去空格、并短句，字数对不上，偏移往回飘，末尾就念两遍。
              const { 整句们, 位置们 } = 切句(没念过的)
              const 起点 = 念到哪个字
              let 攒 = ''
              for (let i = 0; i < 整句们.length; i += 1) {
                const 句 = 整句们[i]
                攒 += 句
                const 收得住 = /[。！？!?…]$/.test(句.trim())
                if (收得住 || 攒.length >= 160) {
                  排队念(攒)
                  念到哪个字 = 起点 + 位置们[i]
                  攒 = ''
                }
              }
            }
            推过 += String(obj.delta ?? '').length
            流.写文(obj.delta)
            装配.正文(obj.delta)
          } else if (obj.kind === 'tool') {
            // 前面那段话落进消息体，尾巴清空（清空会通知订阅者，尾巴立刻收掉，两边不重复）
            收流()
            流.清空()
            // 工具一开，说明前面那段话说完了：把剩下没念的念掉（2026-12-01）
            if (自动念) {
              const 剩 = 本轮正文.slice(念到哪个字).trim()
              if (剩 !== '') { 排队念(剩); 念到哪个字 = 本轮正文.length }
            }
            报状态('在调 ' + obj.名)
            装配.开始工具(obj.名, obj.参, obj.id)
            收流()
          } else if (obj.kind === 'tool进度') {
            // 长命令跑着时的实时进展（2026-12-22）：只更新当前这张卡，不新开一张。
            装配.工具进度(obj)
            收流()
          } else if (obj.kind === 'tool结果') {
            装配.工具结果(obj.出, obj.失败 === true, obj.id, obj.名, obj.图们)
            收流()
          } else if (obj.kind === 'ask') {
            // 2026-12-25：跟审批卡一样，不再走 App 的整屏弹框（设框）——
            // 收进这条消息的 parts，由 对话.jsx 的弹层画在输入框上面，一个位置两种卡。
            改末条(它id, (条) => {
              条.parts.push({
                type: 'ask',
                id: obj.id,
                问题: obj.问题 ?? '',
                选项们: Array.isArray(obj.选项们) ? obj.选项们 : [],
              })
            })
            滚到底()
          } else if (obj.kind === 'approval') {
            // 审批不弹窗（2026-12-02 照 DSH）：直接作为一条卡片长在对话里
            改末条(它id, (条) => {
              条.parts.push({
                type: 'approval',
                id: obj.id,
                工具: obj.工具,
                路径们: Array.isArray(obj.路径) ? obj.路径 : [],
                原因: obj.原因 ?? '',
              })
            })
            滚到底()
          } else if (obj.kind === 'tools') {
            // 工具有装卸（2026-12-07）：提示一下，让人点刷新；不自动重载，怕冲掉正在打的字。
            通知状态('工具有变动（' + String(obj.动作 ?? '') + ' ' + String(obj.名 ?? '') + '），点侧栏顶上那个刷新')
          } else if (obj.kind === 'nudge') {
            设提醒(obj)
          } else if (obj.kind === 'compact') {
            if (obj.阶段 === '状态') {
              if (设压缩态) 设压缩态(obj.压缩态 ?? null)
            } else {
              if (obj.归档) {
                改末条(它id, (条) => { 条.parts.push({ type: 'note', 级: 'cut', text: `（压缩了一段：${obj.条} 条 → 归档 ${obj.归档}）` }) })
              }
              if (obj.压缩态 !== undefined && 设压缩态) 设压缩态(obj.压缩态 ?? null)
            }
          } else if (obj.kind === 'checkpoint') {
            // 自动点/手动点/退回完成：刷新检查点页和对话条，不进消息。
            发检查点事件(obj)
          } else if (obj.kind === 'checkpoint询问') {
            // 主脑调 checkpoint_restore：挂在壳根的确认框。超时只让已弹出的那张失效。
            if (设检查点询问) {
              if (obj.过期) {
                设检查点询问((旧) => (旧 && String(旧.令牌 ?? 旧.token ?? '') === String(obj.令牌 ?? '') ? { ...旧, 过期: true } : 旧))
              } else {
                设检查点询问({ ...obj })
              }
            }
          } else if (obj.kind === 'heartbeat') {
            改末条(它id, (条) => { 条.parts.unshift({ type: 'heartbeat', ...obj }) })
          } else if (obj.kind === 'prompt') {
            改末条(它id, (条) => { 条.注入 = obj.清单 ?? [] })
          } else if (obj.kind === 'usage') {
            设用量(obj)
          } else if (obj.kind === 'cut') {
            改末条(它id, (条) => { 条.parts.push({ type: 'note', 级: 'cut', text: obj.delta }) })
          }
          滚到底()
        }
      }
      if (推过 === 0) 改末条(它id, (条) => { 条.parts.push({ type: 'note', 级: 'cut', text: '这一轮没有正文出来。' }) })
    } catch (e) {
      // 自己点停的那一下不算出错（2026-12-11）：abort 会以 AbortError 冒出来
      if (e?.name === 'AbortError') {
        改末条(它id, (条) => { 条.流式 = false; 条.parts.push({ type: 'note', 级: 'cut', text: '（你叫停了，这一轮停在这儿）' }) })
      } else {
        改末条(它id, (条) => { 条.流式 = false; 条.parts.push({ type: 'error', text: '断了：' + (e?.message ?? e), 原话: 文 }) })
      }
    } finally {
      本轮控 = null
      // 收尾前先把流缓冲里剩下的落进消息（2026-12-02），不然最后那截会丢
      装配.收尾()
      收流()
      流.清空()
      // 这一轮跑了多久（2026-12-24）：历史那条路后端算好了「秒」，正在跑的这一轮没有，
      // 界面以前只能拿「消息时间 − 用户开口」兜底——那是响应延迟，恒等于 1 秒。
      // 这里自己算整轮时长：用户开口 → 这一轮收尾。
      const 整轮秒 = Math.round((Date.now() - Number(我条.时间 ?? Date.now())) / 1000)
      改末条(它id, (条) => { 条.流式 = false; 条.秒 = 整轮秒 > 0 ? 整轮秒 : 0 })
      设忙(false)
      报状态('')
      滚到底()
      // 一轮完了不再整页重建（2026-12-03）：重建会把纯文本换成 markdown 渲染，行高变，
      // 就是你看到的「最后跳一下」。seq 先不补，等下次切会话或刷新页面时再带上。
      // 自动念：不用再点那个喇叭（2026-11-30 用户要的）
      // 收尾：最后那截补念，已经念过的不重念
      if (自动念 && 本轮正文.trim() !== '') {
        const 剩 = 本轮正文.slice(念到哪个字).trim()
        if (剩 !== '') { 排队念(剩); 念到哪个字 = 本轮正文.length }
      }
    }
    }, [输入, 忙, 图片们, 文件们, 条们, 设条们, 设忙, 通知状态, 刷新, 自动念, 排队念, 切句, 改末条, 滚到底, 设检查点询问])

  return 发
}


