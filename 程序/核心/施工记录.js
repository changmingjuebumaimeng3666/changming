// 施工记录（2026-12-23）
// 角色型的账本：把每次派活的结果追加成一页 md，落在 施工\ 目录下。
// 跟主脑的原生会话不一样——原生会话是纯内存、主脑有压缩/折叠/水合那一整套；
// 角色型要的是「长期积累、派活时回看、冻结后还能捞回来」，所以落盘、只追加、不压缩。
// 判断权不落这儿：施工记录记的是「活」，不是「关于你」。
import { appendFileSync, mkdirSync, readdirSync, readFileSync, existsSync, statSync } from 'node:fs'
import { join } from 'node:path'

/** 施工目录：角色库根下的 施工\。角色库根 = 角色卡所在目录（家\角色型\<名>）。 */
export function 施工目录(库根) {
  return join(String(库根), '施工')
}

/** 时间戳文件名：YYYYMMDD-HHmm-任务名.md，任务名太长截断、去非法字符。 */
function 文件名(任务) {
  const d = new Date()
  const 日 = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`
  const 时 = `${String(d.getHours()).padStart(2, '0')}${String(d.getMinutes()).padStart(2, '0')}`
  const 名 = String(任务 ?? '').trim().replace(/[\\/:*?"<>|\r\n]+/g, ' ').slice(0, 24).trim() || '活'
  return `${日}-${时}-${名}.md`
}

/**
 * 追加一页施工记录。同名文件存在就往后追加，不覆盖。
 * @returns {{文件:string}} 落在哪
 */
export function 追加施工记录(库根, { 任务 = '', 结果 = '', 教训 = '' } = {}) {
  const 目录 = 施工目录(库根)
  mkdirSync(目录, { recursive: true })
  const 文件 = join(目录, 文件名(任务))
  const 块 = [
    `## ${String(任务 ?? '').trim() || '（没写任务）'}`,
    `> 时间：${new Date().toISOString()}`,
    '',
    '### 结果',
    String(结果 ?? '').trim() || '（没记结果）',
  ]
  if (String(教训 ?? '').trim() !== '') {
    块.push('', '### 教训', String(教训).trim())
  }
  块.push('', '---', '')
  appendFileSync(文件, 块.join('\n'), 'utf8')
  return { 文件 }
}

/** 列施工记录：按修改时间倒序，最新在前（同名文件追加会更新 mtime，仍排最前）。 */
export function 列施工记录(库根) {
  const 目录 = 施工目录(库根)
  if (!existsSync(目录)) return []
  return readdirSync(目录)
    .filter((名) => 名.endsWith('.md'))
    .map((名) => {
      const 文件 = join(目录, 名)
      let 改 = 0
      try { 改 = statSync(文件).mtimeMs } catch { /* 读不到按 0 */ }
      return { 名, 文件, 改 }
    })
    .sort((a, b) => b.改 - a.改)
    .map(({ 名, 文件 }) => ({ 名, 文件 }))
}

/**
 * 读尾部：派活时给角色型一点连续性，只取最近 N 页的前面一小段（别把整本账塞进上下文）。
 * @returns {string} 拼接后的片段；没记录返回空串
 */
export function 读施工尾部(库根, 页数 = 2, 每页字 = 800) {
  const 记录们 = 列施工记录(库根)
  if (记录们.length === 0) return ''
  const 段 = []
  for (const 记 of 记录们.slice(0, Math.max(1, Number(页数) || 2))) {
    try {
      const 文 = readFileSync(记.文件, 'utf8')
      // 只取正文，砍掉重复的「结果/教训」标题前的空行不算，直接截字数
      段.push(文.slice(0, Math.max(1, Number(每页字) || 800)))
    } catch { /* 读不到跳过 */ }
  }
  return 段.join('\n\n…\n\n').trim()
}
