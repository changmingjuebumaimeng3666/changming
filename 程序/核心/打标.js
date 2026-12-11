// 归档打标（2026-11-30 接回新内核）
// 压缩落地、原文归进茅房之后，把新落进来的句子用 flash 逐条判一个标签：
// 经历 / 技术 / 闲聊 / 其他。存进 茅房索引\标签.json（按内容哈希）。
//
// 为什么要它：水合粗筛靠标签砍——技术类不浮，经历类优先。没有标，就只剩规则硬筛。
// 失败只记日志，绝不拖累压缩。

import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { 标签文件, 索引目录 } from './路径.js'
import { 静默 } from './日志.js'

/** 内容哈希（FNV-1a 32 位），跟水合.js 那边同一套，标签才对得上。 */
function 哈希(文) {
  let h = 0x811c9dc5
  for (let i = 0; i < 文.length; i += 1) {
    h ^= 文.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return (h >>> 0).toString(16)
}

const 四种 = ['经历', '技术', '闲聊', '其他']

/** 读标签表：{ 哈希: 标签 }。读不到就当空的。 */
export function 读标签(archiveRoot) {
  try {
    const j = JSON.parse(readFileSync(标签文件(archiveRoot), 'utf8'))
    return j && typeof j === 'object' ? j : {}
  } catch {
    return {}
  }
}

export function 写标签(archiveRoot, 表) {
  try {
    mkdirSync(索引目录(archiveRoot), { recursive: true })
    writeFileSync(标签文件(archiveRoot), JSON.stringify(表), 'utf8')
  } catch (e) { 静默(e, '打标') }
}

/** 从归档文件的一行事件里抠出正文。 */
function 取正文(e) {
  const 块 = e?.data?.message?.content ?? e?.data?.content ?? []
  if (!Array.isArray(块)) return ''
  return 块.map((b) => String(b?.text ?? '')).join('')
}

/**
 * 给一个归档文件里没打过标的句子打标。
 * @param {string} 归档文件 茅房里的 .jsonl
 * @param {string} archiveRoot
 * @param {function} log 日志
 * @param {function|null} 判模型 (system, user) => 文本
 * @returns {Promise<{新增:number, 跳过:number}>}
 */
export async function 打标归档(归档文件, archiveRoot, log = () => {}, 判模型 = null) {
  try {
    if (!existsSync(归档文件)) return { 新增: 0, 跳过: 0 }
    const 行们 = readFileSync(归档文件, 'utf8').split('\n').filter((l) => l.trim() !== '')
    const 句子们 = []
    for (const l of 行们) {
      let e
      try { e = JSON.parse(l) } catch { continue }
      const 文 = 取正文(e).replace(/\s+/g, ' ').trim()
      if (文.length >= 12) 句子们.push(文)
    }
    if (句子们.length === 0) return { 新增: 0, 跳过: 0 }

    const 表 = 读标签(archiveRoot)
    const 待打 = []
    for (const 文 of 句子们) {
      const k = 哈希(文)
      if (表[k] === undefined) 待打.push({ k, 文 })
    }
    if (待打.length === 0) return { 新增: 0, 跳过: 句子们.length }
    if (typeof 判模型 !== 'function') {
      log('warn', `归档打标跳过：没给模型（${待打.length} 条待打）`)
      return { 新增: 0, 跳过: 句子们.length }
    }

    const 系统 = '给下面每条打一个标签，只能从这四个里选一个：经历（两人之间的经历、决定、偏好、情绪时刻）、技术（技术干活、报错、调试、文档、代码）、闲聊（寒暄、废话、天气）、其他。每行输出「编号 标签」，一行一条，不要别的。'
    let 新增 = 0
    const 批 = 100
    for (let 起 = 0; 起 < 待打.length; 起 += 批) {
      const 这批 = 待打.slice(起, 起 + 批)
      const 用户 = 这批.map((x, i) => `${i}. ${x.文.slice(0, 200)}`).join('\n\n')
      let 回 = ''
      try {
        回 = String((await 判模型(系统, 用户)) ?? '')
      } catch (e) {
        log('warn', `归档打标模型失败：${e?.message ?? e}`)
        break
      }
      let 认了 = 0
      for (const 行 of 回.split('\n')) {
        const m = 行.match(/^\s*(\d+)[\s.:：、\-]+(\S+)/)
        if (m === null) continue
        const i = Number(m[1])
        if (i < 0 || i >= 这批.length) continue
        let 标 = m[2].slice(0, 6)
        if (!四种.includes(标)) {
          // 模型偶尔回个近义词，就近归一类
          if (/经历|情绪|偏好|决定/.test(标)) 标 = '经历'
          else if (/技术|代码|报错|调试/.test(标)) 标 = '技术'
          else if (/闲聊|寒暄|天气/.test(标)) 标 = '闲聊'
          else 标 = '其他'
        }
        表[这批[i].k] = 标
        认了 += 1
        新增 += 1
      }
      if (认了 === 0 && 回.trim() !== '') log('warn', `归档打标：这批 ${这批.length} 条一条都没认出来，回的是「${回.slice(0, 60)}」`)
      写标签(archiveRoot, 表)
    }
    log('info', `归档打标：${归档文件.split('\\').pop()} 打了 ${新增} 条（原文件 ${句子们.length} 句）`)
    return { 新增, 跳过: 句子们.length - 待打.length }
  } catch (e) {
    log('warn', `归档打标挂了：${e?.message ?? e}`)
    return { 新增: 0, 跳过: 0 }
  }
}
