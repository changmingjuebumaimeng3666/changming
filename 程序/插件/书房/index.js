// 插件 · 书房（2026-12-07）
// 干什么：扫茅房目录里新落下的归档，把里面的话蒸成判断和关系史。
// 为什么这么写：小宿主没有事件总线，听不到「压缩落地」；
//   所以不监听，改成自己看归档目录——有新的就蒸，没有就睡。
// 崩了会怎样：只少蒸一次，内核和页面都不受影响；游标没动，下次接着来。
import { readFileSync, writeFileSync, readdirSync, statSync, mkdirSync, appendFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { 静默 } from '../../核心/日志.js'

export const 名 = '书房'
export const 说明 = '把新归档蒸成判断和关系史（定时扫 + 手动补蒸）'

// 位置从自己的字节推（2026-12-11）：插件不该知道自己在哪个盘。
const 长命根 = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..')
const 程序根 = join(长命根, '程序')
/** 动态导入库文件：路径自己算，别写 file:///E:/… 这种。 */
function 导库(名) {
  return import(pathToFileURL(join(程序根, 'dsh-study', 'lib', 名)).href + '?v=' + Date.now())
}
// 家（2027-01-01）：跟着记忆根走。以前写死生产家——隔离实例的归档会写回真家，
// 临时家跟真家两头留着同一份东西。宿主那边的记忆根由 DSH_MEM_ROOT 指。
const 家 = process.env.DSH_MEM_ROOT && String(process.env.DSH_MEM_ROOT) !== ''
  ? String(process.env.DSH_MEM_ROOT)
  : join(长命根, '家', '记忆')
// 茅房根（2026-12-07 修）：工具要的是「茅房」这一层，不是「记忆」。
// 给错一级，它会在旁边另建 家\人格、家\茅房索引，写进去也不报错——昨天就是这么漏的。
const 茅房根 = 家 + '\\茅房'
const 游标路 = join(家, '代谢日志', '蒸游标.json')
const 日志路 = join(家, '代谢日志', '书房.log')
const 检查间隔毫秒 = 30 * 60 * 1000

function 记一行(文) {
  try {
    mkdirSync(join(家, '代谢日志'), { recursive: true })
    appendFileSync(日志路, new Date().toISOString() + ' ' + 文 + '\n', 'utf8')
  } catch (e) { 静默(e, '插件') }
}

function 读游标() {
  try { return JSON.parse(readFileSync(游标路, 'utf8')) } catch { return { 已蒸: {} } }
}
function 写游标(v) {
  try { writeFileSync(游标路, JSON.stringify(v, null, 2), 'utf8') } catch (e) { 静默(e, '插件') }
}

function 列归档() {
  const 根 = join(家, '茅房')
  const 出 = []
  let 日子们 = []
  try { 日子们 = readdirSync(根) } catch { return 出 }
  for (const 日 of 日子们) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(日)) continue
    const 目 = join(根, 日)
    let 名们 = []
    try { 名们 = readdirSync(目) } catch { continue }
    for (const 名 of 名们) {
      if (!名.endsWith('.jsonl')) continue
      const 全 = join(目, 名)
      try { 出.push({ 全, 名, 时: statSync(全).mtimeMs }) } catch (e) { 静默(e, '插件') }
    }
  }
  return 出.sort((a, b) => a.时 - b.时)
}

function 掏句子(文件) {
  const 出 = []
  let 行们 = []
  try { 行们 = readFileSync(文件, 'utf8').split('\n') } catch { return 出 }
  for (const 行 of 行们) {
    if (行.trim() === '') continue
    let o
    try { o = JSON.parse(行) } catch { continue }
    const 块 = o?.data?.message?.content ?? o?.data?.content ?? []
    const 文 = (Array.isArray(块) ? 块 : []).map((b) => String(b?.text ?? '')).join('').trim()
    if (文 !== '') 出.push(文)
  }
  return 出
}

function 造调模型(models) {
  const 配置 = models?.读?.() ?? {}
  const 们 = Array.isArray(配置?.接口们) ? 配置.接口们 : (Array.isArray(配置) ? 配置 : [])
  const 接口 = 们.find((x) => x?.用途 === '判模型') ?? 们.find((x) => x?.默认 === true) ?? 们[0]
  if (!接口) return null
  const 地址 = String(接口.地址 ?? '').replace(/\/$/, '')
  return async (系统, 用户) => {
    const r = await fetch(地址 + '/chat/completions', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: 'Bearer ' + 接口.钥匙 },
      body: JSON.stringify({
        model: 接口.模型,
        messages: [{ role: 'system', content: 系统 }, { role: 'user', content: 用户 }],
        max_tokens: 2000,
        temperature: 0,
      }),
    })
    if (!r.ok) throw new Error('HTTP ' + r.status)
    const j = await r.json()
    return String(j?.choices?.[0]?.message?.content ?? '')
  }
}

/** 蒸一份归档：判断 + 关系史。返回一句话结果。 */
async function 蒸一份(件, 调模型) {
  const [{ extractJudgments, appendJudgments }, { extractRelationship, appendRelationship }] = await Promise.all([
    导库('判断库.js'),
    导库('关系史.js'),
  ])
  const 句子们 = 掏句子(件.全)
  if (句子们.length === 0) return '这份归档里没掏出句子'
  // 补打标（2026-12-07）：压缩那一下打标失败过，空着的标签没人补。
  // 扫到归档就先补一遍，再蒸；标签齐了，水合粗筛才有依据。
  try {
    const { 打标归档 } = await import(pathToFileURL(join(程序根, '核心', '打标.js')).href + '?v=' + Date.now())
    const 标 = await 打标归档(件.全, 茅房根, (lv, m) => 记一行('[打标] ' + m), 调模型)
    记一行('打标：新增 ' + (标?.新增 ?? 0) + '，跳过 ' + (标?.跳过 ?? 0))
  } catch (e) {
    记一行('打标失败：' + String(e?.message ?? e))
  }
  记一行('开始蒸：' + 件.名 + '（' + 句子们.length + ' 句）')
  const 判断 = await extractJudgments(句子们, 调模型, (lv, m) => 记一行('[判断] ' + m), 茅房根)
  // 后台是旁观者：它蒸出来的判断只能当候选，主脑点头才算数（2026-12-22）。
  if (判断.length > 0) appendJudgments(茅房根, 判断, '书房候选 ' + 件.名, 'candidate')
  记一行('判断 +' + 判断.length)
  const 关系 = await extractRelationship(句子们, 调模型, (lv, m) => 记一行('[关系] ' + m), 茅房根)
  if (关系.length > 0) appendRelationship(茅房根, 关系, '书房候选 ' + 件.名, 'candidate')
  记一行('关系史 +' + 关系.length)
  return '蒸完：判断 +' + 判断.length + '，关系史 +' + 关系.length + '（' + 件.名 + '）'
}

let 追加判断 = () => {}
let 追加关系 = () => {}

async function 蒸一轮(models) {
  const 调模型 = 造调模型(models)
  if (调模型 === null) { 记一行('跳过：没有可用的模型接口'); return }
  const 游标 = 读游标()
  游标.已蒸 = 游标.已蒸 ?? {}
  const 归档们 = 列归档()
  if (Object.keys(游标.已蒸).length === 0) {
    for (const x of 归档们) 游标.已蒸[x.全] = Math.floor(x.时)
    写游标(游标)
    记一行('首次运行：把现有 ' + 归档们.length + ' 份归档记成已处理，不补蒸；以后新落的才蒸')
    return
  }
  const 待蒸 = 归档们.filter((x) => Number(游标.已蒸[x.全] ?? 0) < Math.floor(x.时))
  if (待蒸.length === 0) return
  for (const 件 of 待蒸) {
    try {
      await 蒸一份(件, 调模型)
      游标.已蒸[件.全] = Math.floor(件.时)
      写游标(游标)
    } catch (e) {
      记一行('失败：' + 件.名 + ' —— ' + String(e?.message ?? e))
      break
    }
  }
}

export default {
  inject: ['models', 'tools'],
  apply(ctx, config = {}) {
    const 记 = typeof config?.记 === 'function' ? config.记 : (m) => console.log('[书房] ' + m)

    // 把“追加”这两个动作缓存住，蒸一份里直接用（避免每份都重新 import）
    导库('判断库.js').then((m) => { 追加判断 = m.appendJudgments }).catch(() => {})
    导库('关系史.js').then((m) => { 追加关系 = m.appendRelationship }).catch(() => {})

    let 跑着 = false
    const 试 = async () => {
      if (跑着) return
      跑着 = true
      try { await 蒸一轮(ctx.models) } catch (e) { 记一行('这一轮挂了：' + String(e?.message ?? e)) } finally { 跑着 = false }
    }
    setTimeout(试, 60 * 1000)
    setInterval(试, 检查间隔毫秒).unref?.()

    // 手动补蒸：挑最新的一份（不管游标），蒸完把游标更新掉
    try {
      ctx.tools?.注册?.(
        {
          name: 'distill_now',
          description: '手动补蒸：挑最新的一份归档蒸成判断和关系史（会花一次模型钱）。',
          parameters: {
            type: 'object',
            properties: { file: { type: 'string', description: '指定归档文件名；不填就取最新一份' } },
            required: [],
          },
        },
        async ({ file: 文件 }) => {
          const 调模型 = 造调模型(ctx.models)
          if (调模型 === null) return '没有可用的模型接口，蒸不了。'
          const 归档们 = 列归档()
          if (归档们.length === 0) return '茅房里没有归档。'
          const 要 = String(文件 ?? '').trim()
          // 不给文件名就挑「还没蒸过的最近一份」（2026-12-07 改）：以前无脑拿最新那份，
          // 蒸过的还会再蒸一遍，白花钱——余额只剩十块的时候这很要命。
          const 游标现 = 读游标()
          const 未蒸 = 归档们.filter((x) => Number(游标现?.已蒸?.[x.全] ?? 0) < Math.floor(x.时))
          const 件 = 要 === '' ? 未蒸[未蒸.length - 1] : 归档们.find((x) => x.名 === 要 || x.全.endsWith(要))
          if (!件) return 要 === '' ? '没有还没蒸过的归档（都处理过了）' : ('没找到这份归档：' + 要)
          try {
            const 话 = await 蒸一份(件, 调模型)
            const 游标 = 读游标()
            游标.已蒸 = 游标.已蒸 ?? {}
            游标.已蒸[件.全] = Math.floor(件.时)
            写游标(游标)
            return 话
          } catch (e) {
            记一行('手动补蒸失败：' + String(e?.message ?? e))
            return '补蒸失败：' + String(e?.message ?? e)
          }
        },
        // 蒸一份要调好几次模型，给足时间，不然又是十五秒被掐
        { 用法: '要补蒸归档时用 distill_now；不给文件名就蒸最新一份。', 超时: 300000 },
      )
      记('书房已挂上：每半小时扫一次茅房，另有 distill_now 可手动补蒸')
    } catch (e) {
      记('书房挂上了，但 distill_now 没注册成：' + String(e?.message ?? e))
    }
  },
}
