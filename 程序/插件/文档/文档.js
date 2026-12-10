// 文档 → 文本（2026-11-30）
// docx / pptx / xlsx 本质是 zip + xml。不调 Office（它弹个对话框就卡死），直接读。
// pdf 走不了这条路，暂时明说读不了。

import { readFileSync } from 'node:fs'
import { inflateRawSync } from 'node:zlib'

/**
 * 读一个 zip，返回 { 文件名 → 内容 }。只支持 store 和 deflate 两种压缩。
 * 够用就行：office 文件都用这两种。
 */
export function 读压缩包(路径) {
  const 全 = readFileSync(路径)
  // 从尾巴往前找中央目录结束标记 0x06054b50
  let 尾 = -1
  for (let i = 全.length - 22; i >= Math.max(0, 全.length - 65557); i -= 1) {
    if (全.readUInt32LE(i) === 0x06054b50) { 尾 = i; break }
  }
  if (尾 < 0) throw new Error('这不是一个能认的压缩包')
  const 条目数 = 全.readUInt16LE(尾 + 10)
  let 偏移 = 全.readUInt32LE(尾 + 16)
  const 表 = new Map()
  for (let i = 0; i < 条目数; i += 1) {
    if (全.readUInt32LE(偏移) !== 0x02014b50) break
    const 法 = 全.readUInt16LE(偏移 + 10)
    const 压后 = 全.readUInt32LE(偏移 + 20)
    const 名长 = 全.readUInt16LE(偏移 + 28)
    const 补长 = 全.readUInt16LE(偏移 + 30)
    const 注长 = 全.readUInt16LE(偏移 + 32)
    const 本地头 = 全.readUInt32LE(偏移 + 42)
    const 名 = 全.slice(偏移 + 46, 偏移 + 46 + 名长).toString('utf8')
    // 本地头：30 字节 + 名 + 补
    const 数据起 = 本地头 + 30 + 全.readUInt16LE(本地头 + 26) + 全.readUInt16LE(本地头 + 28)
    const 原始 = 全.slice(数据起, 数据起 + 压后)
    let 数据
    if (法 === 0) 数据 = 原始
    else if (法 === 8) { try { 数据 = inflateRawSync(原始) } catch { 数据 = Buffer.alloc(0) } }
    else 数据 = Buffer.alloc(0)
    表.set(名, 数据)
    偏移 += 46 + 名长 + 补长 + 注长
  }
  return 表
}

const 去标签 = (s) => s.replace(/<[^>]+>/g, '')
const 解实体 = (s) => s
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
  .replace(/&apos;/g, "'").replace(/&amp;/g, '&')

function 收拾(文) {
  return 文
    .split('\n')
    .map((l) => l.replace(/[ \t]+$/g, ''))
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

/** docx：按段落取文字，表格按行拼。 */
function 转Docx(表) {
  const 主 = 表.get('word/document.xml')
  if (主 === undefined) throw new Error('docx 里没找到正文')
  const 文 = 主.toString('utf8')
  const 段们 = []
  // 段落和表格行都按 w:p 处理，里面取 w:t
  const 段匹配 = 文.split(/<w:p[ >]/).slice(1)
  for (const 段 of 段匹配) {
    const 块 = 段.split('</w:p>')[0]
    const 字们 = [...块.matchAll(/<w:t[^>]*>([\s\S]*?)<\/w:t>/g)].map((m) => 解实体(去标签(m[1])))
    段们.push(字们.join(''))
  }
  return 收拾(段们.join('\n'))
}

/** pptx：一页一页取，形状里的文字按段拼。 */
function 转Pptx(表) {
  const 页名们 = [...表.keys()]
    .filter((k) => /^ppt\/slides\/slide\d+\.xml$/.test(k))
    .sort((a, b) => Number(a.match(/(\d+)/)[1]) - Number(b.match(/(\d+)/)[1]))
  if (页名们.length === 0) throw new Error('pptx 里没找到幻灯片')
  const 出 = []
  for (const 名 of 页名们) {
    const 号 = Number(名.match(/(\d+)/)[1])
    const 文 = 表.get(名).toString('utf8')
    const 段们 = 文.split(/<a:p[ >]/).slice(1).map((段) => {
      const 块 = 段.split('</a:p>')[0]
      return [...块.matchAll(/<a:t[^>]*>([\s\S]*?)<\/a:t>/g)].map((m) => 解实体(去标签(m[1]))).join('')
    }).filter((x) => x.trim() !== '')
    出.push(`【第 ${号} 页】`)
    if (段们.length > 0) 出.push(段们.join('\n'))
  }
  return 收拾(出.join('\n'))
}

/** xlsx：取共享字符串 + 第一张表，按行列摆成制表符分隔。 */
function 转Xlsx(表) {
  const 共享文 = 表.get('xl/sharedStrings.xml')
  const 共享 = []
  if (共享文 !== undefined) {
    for (const m of 共享文.toString('utf8').matchAll(/<si>([\s\S]*?)<\/si>/g)) {
      const 字们 = [...m[1].matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map((x) => 解实体(去标签(x[1])))
      共享.push(字们.join(''))
    }
  }
  const 表名们 = [...表.keys()].filter((k) => /^xl\/worksheets\/sheet\d+\.xml$/.test(k)).sort()
  if (表名们.length === 0) throw new Error('xlsx 里没找到工作表')
  const 出 = []
  for (const 名 of 表名们.slice(0, 5)) {
    const 文 = 表.get(名).toString('utf8')
    出.push(`【工作表 ${名.match(/sheet(\d+)/)[1]}】`)
    for (const 行 of 文.matchAll(/<row[^>]*>([\s\S]*?)<\/row>/g)) {
      const 格们 = []
      for (const c of 行[1].matchAll(/<c[^>]*?(?:\st="([^"]*)")?[^>]*>([\s\S]*?)<\/c>/g)) {
        const 类型 = c[1] ?? ''
        const v = c[2].match(/<v>([\s\S]*?)<\/v>/)?.[1]
        const 内联 = c[2].match(/<is>[\s\S]*?<t[^>]*>([\s\S]*?)<\/t>/)?.[1]
        if (内联 !== undefined) 格们.push(解实体(去标签(内联)))
        else if (v === undefined) 格们.push('')
        else if (类型 === 's') 格们.push(共享[Number(v)] ?? '')
        else 格们.push(解实体(去标签(v)))
      }
      const 行文 = 格们.join('\t').replace(/\t+$/g, '')
      if (行文.trim() !== '') 出.push(行文)
      if (出.length > 600) { 出.push('…（太长，只取前面这些）'); break }
    }
  }
  return 收拾(出.join('\n'))
}

/**
 * 把文档转成文本。
 * @param {string} 路径
 * @returns {{ ok: boolean, 文本?: string, 错误?: string, 格式?: string }}
 */
export function 文档转文本(路径) {
  const 扩展 = String(路径).toLowerCase().match(/\.([a-z0-9]+)$/)?.[1] ?? ''
  try {
    if (扩展 === 'pdf') {
      return { ok: false, 错误: 'pdf 我暂时读不了（走不了压缩包那条路），先转成 docx 或截图给我。', 格式: 扩展 }
    }
    if (!['docx', 'pptx', 'xlsx'].includes(扩展)) {
      return { ok: false, 错误: `这个格式我还转不了：.${扩展}（认得 docx、pptx、xlsx）`, 格式: 扩展 }
    }
    const 表 = 读压缩包(路径)
    const 文本 = 扩展 === 'docx' ? 转Docx(表) : 扩展 === 'pptx' ? 转Pptx(表) : 转Xlsx(表)
    if (文本 === '') return { ok: false, 错误: '转出来是空的（可能是只有图片的文档）', 格式: 扩展 }
    return { ok: true, 文本, 格式: 扩展 }
  } catch (e) {
    return { ok: false, 错误: String(e?.message ?? e), 格式: 扩展 }
  }
}
