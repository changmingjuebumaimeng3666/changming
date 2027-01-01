// 配置（2026-12-10 从 server.js 拆出来；2026-12-13 M3 配置合一）
//
// 现在只管两份：配置.json（位置/授权/模型/思考/接口清单）、.env（钥匙）。
// 原来的 config.json（模型+思考）和 模型.json（接口清单）在 2026-12-13 合并进 配置.json，
// 旧文件由 配置迁移.js 读到就迁移、迁移完归档。

import { readFileSync, watch, existsSync, copyFileSync } from 'node:fs'
import { join } from 'node:path'
import { 静默, 报一次 } from './日志.js'
import { 原子写 } from './落盘.js'
import { 读模型配置, 写模型配置 } from './模型配置.js'

// 2026-12-24：模型名不再有一张写死的白名单。
// 以前是 ['deepseek-flash','deepseek-v4-pro']，写别的名字会被丢回默认——
// 换个模型服务商都换不了。现在真值是「接口清单里各接口的模型名」，
// 下面这两个只是「清单读不出来时」的兜底。
const 兜底模型们 = ['deepseek-flash', 'deepseek-v4-pro']
let 兜底默认 = process.env.DEEPSEEK_MODEL || 'deepseek-flash'

/** 当前默认模型（没有 ROOT 的地方用；宿主用造配置()里那个）。 */
export function 看默认模型() { return 兜底默认 }
/** 改默认模型（空值不动）。 */
export function 设默认模型(值) { if (typeof 值 === 'string' && 值 !== '') 兜底默认 = 值 }
/** 可选的模型清单（没有 ROOT 的地方用）。 */
export function 看模型们() { return [...兜底模型们] }

/**
 * @param {string} ROOT 机器根：.env（钥匙）在它下面。
 * @param {string} [配置根] 配置.json 在哪儿（2027-01-01 加）。
 *   默认跟 ROOT 一样；隔离实例（DSH_HOST_ROOT）指到别处，
 *   于是「这间屋子的配置」跟生产那份脱钩，而钥匙仍旧从 ROOT 的 .env 读——
 *   钥匙是机器的，不是这间屋子的。
 */
export function 造配置(ROOT, 配置根 = ROOT) {
  const 配置路 = join(配置根, '配置.json')

  /** 读配置.json（位置/授权）。只有文件真的不存在才照样板复制；坏了就报错，绝不覆盖。 */
  function 读配置() {
    let 原文 = ''
    try {
      原文 = readFileSync(配置路, 'utf8').replace(/^\uFEFF/, '')
    } catch (e) {
      if (e?.code !== 'ENOENT') {
        const 错 = new Error('配置.json 读不了：' + (e?.message ?? e))
        错.cause = e
        报一次(错, '配置-读配置.json')
        throw 错
      }
      // 没有配置就照样板复制一份（2026-12-14）：样板里有模型接口清单。
      // 光有位置没有接口，起来是能起来，但没模型可调——那是「能装不能用」。
      try {
        const 样板 = join(ROOT, '配置.example.json')
        if (existsSync(样板)) {
          copyFileSync(样板, 配置路)
          return JSON.parse(readFileSync(配置路, 'utf8').replace(/^\uFEFF/, ''))
        }
      } catch (e2) { 静默(e2, '配置') }
      return {}
    }
    try {
      return JSON.parse(原文)
    } catch (e) {
      const 错 = new Error('配置.json 解析失败，原文件没有改动：' + (e?.message ?? e))
      错.cause = e
      报一次(错, '配置-读配置.json')
      throw 错
    }
  }
  function 写配置(新) {
    try {
      原子写(配置路, JSON.stringify(新, null, 2))
    } catch (e) {
      const 错 = new Error('配置写不进去：' + (e?.message ?? e))
      错.cause = e
      报一次(错, '配置-写配置')
      throw 错
    }
  }

  /**
   * 现在用哪一条接口（清单里的默认那条）。
   * 清单是唯一真值：地址、模型名、钥匙都在这儿（钥匙的值在 .env，列表里只留变量名）。
   */
  function 默认接口条() {
    const 表 = 读模型配置(配置根)
    const 名 = String(表.默认 ?? '')
    const 们 = Array.isArray(表.接口们) ? 表.接口们 : []
    return 们.find((x) => String(x?.名 ?? '') === 名) ?? 们[0] ?? null
  }

  /**
   * 读「这一把」：这次请求用哪把钥匙、哪个地址、哪个模型、哪种适配器。
   * 2026-12-24 加的：以前这里只回 {model, 思考}，地址和钥匙写死在模型调用里
   * （DEEPSEEK_BASE_URL / DEEPSEEK_API_KEY），换一家服务商就得改代码。
   * 现在这些都从接口清单来，适配器也跟着配置走。
   * 注意：地址和钥匙仍以环境变量优先——清单的默认值会同步进 .env，
   * 而环境变量是运行时的真相（自动化测试就靠它指到假服务器）。
   */
  function readConfig() {
    const 配 = 读配置()
    const 条 = 默认接口条()
    const 接口模 = String(条?.模型 ?? '')
    const 顶模 = String(配.模型 ?? '')
    const 环境地址 = String(process.env.DEEPSEEK_BASE_URL ?? '')
    const 环境钥匙 = String(process.env.DEEPSEEK_API_KEY ?? '')
    // 适配器跟着接口走（2026-12-24）：这条接口写的是 minimax，就用 minimax 那一档；
    // 顶上的「适配器」只在接口没写的时候兜底。
    const 接口适配 = String(条?.适配器 ?? '')
    const 顶适配 = String(配.适配器 ?? '')
    return {
      // 模型名：顶上的「模型」是当前用哪个（用户改的），接口里的「模型」是这个接口的默认模型。
      // 顶上有就用顶上的——迁移过来的老配置（只有顶上有模型）也认。
      model: 顶模 !== '' ? 顶模 : (接口模 !== '' ? 接口模 : 兜底默认),
      思考: 配.思考 !== false,
      适配器: 接口适配 !== '' ? 接口适配 : 顶适配,
      接口: String(条?.名 ?? ''),
      地址: 环境地址 !== '' ? 环境地址 : String(条?.地址 ?? 'https://api.deepseek.com/v1'),
      钥匙: 环境钥匙 !== '' ? 环境钥匙 : String(条?.钥匙 ?? ''),
    }
  }

  function writeConfig(next) {
    const cur = readConfig()
    const merged = { ...cur, ...next }
    // 「当前用哪个模型」记在顶上的「模型」键里（2026-12-24）。
    // 接口清单里那条「模型」是这个接口的默认模型——两回事：
    // 改了当前模型，接口的默认模型不动（这样换回来还换得回去）。
    if (typeof next?.model === 'string' && next.model !== '') {
      兜底默认 = next.model
    }
    // 写回整份配置.json——路径、开关都在里面，不能只写两个键把别的抹掉。
    const 配 = 读配置()
    配.模型 = merged.model
    配.思考 = merged.思考 !== false
    写配置(配)
    return merged
  }

  /**
   * 可选的模型清单：接口清单里各接口的模型名 + 当前配置里的模型 + 常见那几个。
   * 白名单不当闸门了（写别的名字照样认），这里留着只是让设置页的下拉有东西可选。
   */
  function 看模型们() {
    const 们 = []
    for (const x of (读模型配置(配置根).接口们 ?? [])) {
      const m = String(x?.模型 ?? '')
      if (m !== '' && !们.includes(m)) 们.push(m)
    }
    const 顶 = String(读配置().模型 ?? '')
    if (顶 !== '' && !们.includes(顶)) 们.push(顶)
    // 兜底只在「清单里一个模型都没有」的时候顶上（清单读不出来）。
    // 2026-12-24 改：以前不管清单有没有，都往上加 deepseek-v4-pro——
    // 那个名字根本没配过，界面上看着能选，选了必然调不通（假选项）。
    if (们.length === 0) for (const m of 兜底模型们) 们.push(m)
    return 们
  }

  /** 当前默认模型：默认接口的模型名（没有就退回顶上的那个）。 */
  function 看默认模型() { return readConfig().model }

  /** 读 .env 到 process.env（没有也能起）。 */
  function readEnv() {
    try {
      // 没有 .env（新包首启还没填钥匙）不是错，别记进静默（2026-12-24）
      if (!existsSync(join(ROOT, '.env'))) return
      const raw = readFileSync(join(ROOT, '.env'), 'utf8')
      for (const line of raw.split('\n')) {
        const m = line.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*)\s*$/)
        if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2]
      }
    } catch (e) { 静默(e, '配置') }
  }

  /** 挂 配置.json 的审计 watcher：谁改的查不出来，至少记下什么时候改了什么。 */
  function 挂配置审计() {
    // 2026-12-13：盯的键缩到「模型 / 思考 / 接口清单」——位置路径改了不算开关变了，
    // 全量比对会把一大坨路径刷屏，反而看不见真正改了什么。
    // 2026-12-31：加上「检查点」——白名单改了是安全网边界变了，这种事必须留痕。
const 盯的 = ['模型', '思考', '模型接口', '检查点']
    let 上次配置快照 = null
    const 取快照 = () => {
      try {
        const 全 = JSON.parse(readFileSync(配置路, 'utf8'))
        const 出 = {}
        for (const k of 盯的) 出[k] = 全?.[k]
        return 出
      } catch (e) { 静默(e, '配置'); return null }
    }
    上次配置快照 = 取快照()
    try {
      watch(配置路, { persistent: false }, () => {
        setTimeout(() => {
          try {
            const 现 = 取快照()
            if (现 === null) return
            const 变 = []
            for (const k of 盯的) {
              if (JSON.stringify(上次配置快照?.[k]) !== JSON.stringify(现[k])) {
                变.push(k + ' ' + JSON.stringify(上次配置快照?.[k]) + ' → ' + JSON.stringify(现[k]))
              }
            }
            if (变.length > 0) console.log('[配置] 变了（' + new Date().toLocaleTimeString('zh-CN', { hour12: false }) + '）：' + 变.join('；'))
            上次配置快照 = 现
          } catch (e) { 静默(e, '配置') }
        }, 150)
      })
    } catch (e) { console.log('[配置] 审计挂不上：' + String(e?.message ?? e)) }
  }

  /**
   * 改配置.json 里的某一个节点（2026-12-31）：只动这一块，别的键一个不碰。
   * 为什么不用 writeConfig：它只把「模型」「思考」两个键写回，传别的键会被丢掉。
   */
  function 改配置节点(节点, 补丁) {
    const 配 = 读配置()
    const 旧 = (配 && typeof 配[节点] === 'object' && 配[节点] !== null) ? 配[节点] : {}
    配[节点] = { ...旧, ...补丁 }
    写配置(配)
    return 配[节点]
  }

  return { 读配置, 写配置, readConfig, writeConfig, readEnv, 挂配置审计, 看模型们, 看默认模型, 设默认模型, 改配置节点 }
}
