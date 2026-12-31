// 宿主侧插件加载器（2026-12-03，改成走 Cordis）
//
// 跟 DSH 一个路子：插件目录下每个子目录一个插件，入口 index.js 默认导出一个
// Cordis 插件（class extends Service 或者 (ctx, 配置) 函数）。
// 加载就是 ctx.plugin(插件, 配置)——生命周期、卸载、隔离全交给 Cordis。
//
// 规矩：
//   · 加载失败只跳过这个插件，记一行日志，绝不拦内核；
//   · 卸载由 Cordis 负责（作用域撤掉，插件注册的东西跟着撤）；
//   · 插件只能通过 ctx 拿东西，不直接改主程序；
//   · 插件真要文件系统、子进程这类能力，必须在 清单.json 里登记，对不上就不挂（2026-12-11）。
import { existsSync, readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs'
import { join, resolve, sep } from 'node:path'
import { 报一次 } from '../核心/日志.js'
import { pathToFileURL } from 'node:url'
import { 子进程插件 } from './进程桥.js'

/**
 * 直连模块（2026-12-05，2026-12-11 改成核对）：插件本该只通过 ctx 拿东西，绕过去直接 import 这些就算越界。
 * 以前 self 插件只警告、external 直接拒；现在 self 也要清单里登记过才挂——见 判直连。
 */
const 直连模块 = [
  ['node:fs', /(from|require\()\s*['"]node:fs['"]/],
  ['fs', /(from|require\()\s*['"]fs['"]/],
  ['node:child_process', /(from|require\()\s*['"]node:child_process['"]/],
  ['child_process', /(from|require\()\s*['"]child_process['"]/],
  ['node:net', /(from|require\()\s*['"]node:net['"]/],
  ['node:http', /(from|require\()\s*['"]node:http['"]/],
  ['node:https', /(from|require\()\s*['"]node:https['"]/],
]

/**
 * 直连模块 → 能力词（2026-12-11）。
 * 这张表只在这一处：加载器拒载靠它，测试核对也靠它。以后加一个模块只改这儿。
 */
const 直连能力 = {
  'node:fs': '文件系统',
  fs: '文件系统',
  'node:child_process': '子进程',
  child_process: '子进程',
  'node:net': '本机网络',
  'node:http': '本机网络',
  'node:https': '本机网络',
}

/** 把扫出来的模块名翻成能力词，去重。 */
export function 认能力(直连们 = []) {
  const 出 = new Set()
  for (const 名 of 直连们) {
    const 词 = 直连能力[String(名)]
    if (词 !== undefined) 出.add(词)
  }
  return [...出]
}

/**
 * 这个插件许不许挂（2026-12-11：从「只警告」改成「核对」）。
 *
 * self 插件可以用文件系统和子进程——记忆、书房、语音这些离了它们没法干。
 * 但必须先在 清单.json 里登记。不是不信任自己人，是不让「用了什么」变成没人知道的事：
 * 哪天代码被改坏、被混进一段不该有的东西，清单对不上就是当场拒载，而不是等出事再查。
 *
 * @returns {{挂:boolean, 理由:string, 用:string[]}}
 */
export function 判直连({ 名 = '', 来源 = 'self', 直连们 = [], 能力们 = [] } = {}) {
  const 用 = 认能力(直连们)
  if (直连们.length === 0) return { 挂: true, 理由: '', 用 }

  if (来源 !== 'self') {
    return { 挂: false, 理由: '外来插件直连了 ' + 直连们.join('、') + '，一律拒载', 用 }
  }
  const 声明 = new Set((Array.isArray(能力们) ? 能力们 : []).map(String))
  const 缺 = 用.filter((x) => !声明.has(x))
  if (缺.length > 0) {
    return { 挂: false, 理由: '用了「' + 缺.join('、') + '」但清单里没登记（改这个插件的 清单.json）', 用 }
  }
  return { 挂: true, 理由: '', 用 }
}
/** 能力裁决（2026-12-05）：子进程要读文件、要上网，都到这儿来问。 */
function 做裁决(能力们 = [], log = () => {}, 名 = '') {
  const 可读 = 能力们.filter((x) => String(x).startsWith('fs.read:')).map((x) => resolve(String(x).slice(8)))
  const 可写 = 能力们.filter((x) => String(x).startsWith('fs.write:')).map((x) => resolve(String(x).slice(9)))
  const 可网 = 能力们.filter((x) => String(x).startsWith('net:')).map((x) => String(x).slice(4))

  const 在目录里 = (全, 目录们) => 目录们.some((d) => 全 === d || 全.startsWith(d.endsWith(sep) ? d : d + sep))

  return async (kind, payload) => {
    if (kind === 'fs.read') {
      const 全 = resolve(String(payload?.path ?? ''))
      if (!在目录里(全, 可读)) { log('warn', '[进程桥] ' + 名 + ' 想读 ' + 全 + '，没授权'); throw new Error('没有读这个目录的授权') }
      try { return readFileSync(全, 'utf8') } catch (e) { throw new Error('读不到：' + (e?.message ?? e)) }
    }
    if (kind === 'fs.write') {
      const 全 = resolve(String(payload?.path ?? ''))
      if (!在目录里(全, 可写)) { log('warn', '[进程桥] ' + 名 + ' 想写 ' + 全 + '，没授权'); throw new Error('没有写这个目录的授权') }
      try { writeFileSync(全, String(payload?.内容 ?? ''), 'utf8'); return true } catch (e) { throw new Error('写不进去：' + (e?.message ?? e)) }
    }
    if (kind === 'net.fetch') {
      let 址 = ''
      try { 址 = new URL(String(payload?.url ?? '')).hostname } catch { throw new Error('网址不对') }
      if (!可网.includes(址)) { log('warn', '[进程桥] ' + 名 + ' 想连 ' + 址 + '，没授权'); throw new Error('没有连这个域名的授权') }
      const r = await fetch(String(payload.url), {
        method: String(payload?.方法 ?? 'GET'),
        headers: payload?.头 ?? {},
        body: payload?.体 === undefined ? undefined : String(payload.体),
        signal: AbortSignal.timeout(15000),
      })
      return { 状态: r.status, 文本: await r.text() }
    }
    log('warn', '[进程桥] ' + 名 + ' 要了一项不认识的能力：' + kind)
    throw new Error('不支持的能力：' + kind)
  }
}

/**
 * 把一个插件的源码文件收齐（2026-12-24）：给文件就它自己，给目录就整个目录。
 * 跳过 node_modules 和点开头的隐藏目录；只收 .js / .mjs / .cjs。
 * @returns {string[]|null} 收不到（路径不存在、目录读不动、一个源码文件都没有）回 null
 */
function 收源码(路径) {
  let 是目录 = false
  try { 是目录 = statSync(路径).isDirectory() } catch { return null }
  if (!是目录) return [路径]
  const 出 = []
  const 走 = (目录) => {
    for (const 项 of readdirSync(目录, { withFileTypes: true })) {
      if (项.name === 'node_modules' || 项.name.startsWith('.')) continue
      const 全 = join(目录, 项.name)
      if (项.isDirectory()) 走(全)
      else if (/\.(js|mjs|cjs)$/.test(项.name)) 出.push(全)
    }
  }
  try { 走(路径) } catch (e) { 报一次(e, '插件-读目录'); return null }
  return 出.length > 0 ? 出 : null
}

/**
 * 扫一个插件的源码，看它直连了哪些模块。测试也用它——两套判断就是两套真相。
 *
 * 2026-12-24：以前只扫入口 index.js，插件把活儿写在它 import 的别的文件里就扫不到——
 * 判直连那道闸对多文件插件形同虚设（实测：后台任务清单写「能力：[]」，
 * 而 后台任务.js 里 node:fs + node:child_process 都在）。现在扫整个插件目录。
 * 传文件路径也认（老调用和测试都这么用）。
 */
export function 扫直连(路径, log = () => {}) {
  const 文件们 = 收源码(路径)
  if (文件们 === null) {
    // 2026-12-11（复审）：读不到源码不能当「干净」。反过来按「有外来依赖」处理，宁可多算能力。
    log('warn', '[插件] 读不到源码，直连检查按「全都有」处理：' + 路径)
    return 直连模块.map(([名]) => 名)
  }
  const 命中 = new Set()
  for (const 文件 of 文件们) {
    let 文 = ''
    try { 文 = readFileSync(文件, 'utf8') } catch (e) {
      // 目录里只要有一个文件读不到，就按「全都有」处理——宁可多算能力，不能漏。
      log('warn', '[插件] 读不到源码，直连检查按「全都有」处理：' + 文件)
      报一次(e, '插件-读源码')
      return 直连模块.map(([名]) => 名)
    }
    for (const [名, 式] of 直连模块) if (式.test(文)) 命中.add(名)
  }
  return [...命中]
}

/** 插件目录里的 本地配置.json（不进版本库）：这台机器自己的开关。 */
function 读本地配置(目录) {
  try {
    return JSON.parse(readFileSync(join(目录, '本地配置.json'), 'utf8').replace(/^\uFEFF/, ''))
  } catch {
    return null
  }
}
export async function 装插件们(根, 目录, log = () => {}, 外 = {}) {
  const Service = 外?.Service
  const 装好的 = []
  const 没装的 = []   // 默认关的插件：记下来，界面上要看得见
  if (!existsSync(目录)) {
    log('info', '[插件] 没有插件目录：' + 目录)
    return { 装好的, 卸() {} }
  }

  let 项们 = []
  try {
    项们 = readdirSync(目录).filter((名) => {
      try { return statSync(join(目录, 名)).isDirectory() } catch { return false }
    }).sort()
  } catch (e) {
    log('warn', '[插件] 读目录失败：' + (e?.message ?? e))
    return { 装好的, 卸() {} }
  }

  for (const 目录名 of 项们) {
    const 入口 = join(目录, 目录名, 'index.js')
    if (!existsSync(入口)) continue
    let 模 = null
    try {
      模 = await import(pathToFileURL(入口).href + '?t=' + Date.now())
    } catch (e) {
      log('warn', '[插件] ' + 目录名 + ' 加载失败：' + (e?.message ?? e))
      continue
    }

    const 插件 = 模?.default ?? 模?.插件 ?? null
    // 直连扫描（2026-12-05）：先扫再挂。扫的是整个插件目录（2026-12-24），
    // 不只是入口——活儿写在别的文件里也跑不掉。
    const 直连 = 扫直连(join(目录, 目录名), log)
    // 清单（2026-12-05）：来源与能力由清单定，插件运行时无权改。
    let 清单 = null
    // 清单可以没有：没有就按默认来源走，这是预期情况，故意不记
    // 没有清单是常态；清单存在却读不懂不是（2026-12-31）：那会让来源变 unknown、能力变空，
    // self 插件随后被「清单里没登记」拒载，报错理由误导排查。
    try { 清单 = JSON.parse(readFileSync(join(目录, 目录名, '清单.json'), 'utf8')) } catch (e) {
      if (e?.code !== 'ENOENT') log('warn', '[插件] ' + 目录名 + ' 的 清单.json 读不懂：' + (e?.message ?? e))
    }
    const 名 = String(清单?.名 ?? 模?.名 ?? 目录名)
    const 来源 = String(清单?.来源 ?? 'unknown')
    const 能力 = Array.isArray(清单?.能力) ? 清单.能力 : []
    // 默认关的插件（2026-12-13）：清单里写了「默认关」就不装。
    // 为什么：有的插件等于「给模型一把能自己拆沙箱的钥匙」（通行证就是）。
    // 默认装上，文件沙箱就形同虚设——沙箱还在，钥匙却给了模型自己。
    // 要用的人自己在插件目录里放一个 本地配置.json（写 {"开":true}），
    // 那个文件不进版本库：这台机器开了，那台没开，互不影响。
    if (清单?.默认关 === true) {
      const 本地 = 读本地配置(join(目录, 目录名))
      if (本地?.开 !== true) {
        const 怎么开 = '在 程序\\插件\\' + 目录名 + '\\ 放一个 本地配置.json，内容 {"开":true}'
        log('info', '[插件] ' + 名 + ' 默认关，没开就不装（' + 怎么开 + '）')
        没装的.push({ 名, 来源, 能力, 怎么开 })
        continue
      }
      log('info', '[插件] ' + 名 + ' 本地配置说开，装上')
    }
    // 隔离档（2026-12-13）：外来插件走退档链，实际跑在哪一档，等插件起来才知道。
    let 隔离 = 来源 === 'self'
      ? '主进程'
      : (外?.沙箱 === '容器' ? '容器' : (外?.受限令牌 === true ? '受限令牌' : '独立进程'))
    let 档位 = null
    let 档位原因 = ''
    if (插件 === null) {
      log('warn', '[插件] ' + 目录名 + ' 没有默认导出，跳过')
      continue
    }
    if (来源 === 'unknown') log('warn', '[插件] ' + 名 + ' 没有来源登记，按外来对待（以后进沙箱）')
    // 审批闸（2026-12-05）：外来插件第一次挂，先问用户；没批就不挂。
    if (来源 !== 'self' && 外?.审批 === true) {
      const 已批 = typeof 外?.已授权 === 'function' ? 外.已授权(名) === true : false
      if (!已批) {
        const 准 = typeof 外?.问批准 === 'function' ? await 外.问批准(名, 能力) : false
        if (准 !== true) { log('warn', '[插件] ' + 名 + ' 没批准，不加载'); continue }
        log('info', '[插件] ' + 名 + ' 已批准，继续加载')
      }
    }
    if (直连.length > 0) {
      const 判 = 判直连({ 名, 来源, 直连们: 直连, 能力们: 能力 })
      if (判.挂 !== true) {
        log('warn', '[插件] ' + 名 + ' 不加载：' + 判.理由)
        continue
      }
      log('info', '[插件] ' + 名 + ' 直连了 ' + 直连.join('、') + '（清单已登记：' + 判.用.join('、') + '）')
    }

    // 外来插件走独立进程（2026-12-05）：崩了、卡死都不带倒内核。
    if (来源 !== 'self') {
      const 桥 = new 子进程插件({
        入口,
        名,
        裁决: 做裁决(能力, log, 名),
        log,
        超时毫秒: Number(清单?.超时毫秒) || 30000,
        // 隔离档（2026-12-13，2026-12-31 更正）：'链' = 先探事实再起，自动链只有 容器→受限令牌；放行档要人工指定。
        // 没指定档位时默认走链；老写法（外.沙箱 / 外.受限令牌）照旧认。
        模式: String(外?.档位 ?? (外?.沙箱 === '容器' ? '容器' : (外?.受限令牌 === true ? '受限令牌' : '链'))),
      })
      const 成 = await 桥.启动()
      if (!成) { log('warn', '[插件] ' + 名 + ' 子进程起不来，不加载（失败关闭）'); continue }
      // 实际档位（2026-12-13）：链走完才知道跑在哪一档，退档原因一起记上。
      档位 = 桥.档位 ?? null
      档位原因 = String(桥.档位原因 ?? '')
      隔离 = 档位 === '容器' ? '容器' : (档位 === '受限令牌' ? '受限令牌' : (档位 === '放行' ? '放行（无隔离）' : 隔离))
      let 注册了 = 0
      for (const 工具 of 桥.工具们) {
        if (String(工具.名 ?? '') === '') continue
        try {
          根.tools.注册(
            { name: 工具.名, description: String(工具.说明 ?? ''), parameters: 工具.参数 ?? { type: 'object', properties: {} } },
            (参) => 桥.执行(工具.名, 参),
            { 用法: String(工具.说明 ?? '') },
          )
          注册了 += 1
        } catch (e) { log('warn', '[插件] ' + 名 + ' 注册工具失败：' + (e?.message ?? e)) }
      }
      装好的.push({ 名, 插件: 桥, 来源, 能力, 隔离, 进程: true, 档位, 档位原因 })
      log('info', '[插件] ' + 名 + ' 已挂上（独立进程，来源 ' + 来源 + '，工具 ' + 注册了 + ' 个）')
      continue
    }

    try {
      // Cordis 自己管注入、作用域和卸载
      // 地盘要传给插件（2026-12-24）：后台任务的落盘表住在 地盘/.临时/任务，
      // 以前这里没传配置，插件就一直用自己模块里那个写死的相对路径——
      // 后果是隔离实例（DSH_WORK_ROOT 指到临时目录）照样读写真地盘的表。
      const 作用域 = 根.plugin(插件, {
        Service,
        记: (文) => log('info', '[插件·' + 名 + '] ' + 文),
        配置: { 地盘: String(外?.地盘 ?? '') },
      })
      if (作用域 && typeof 作用域.then === 'function') await 作用域
      装好的.push({ 名, 插件, 来源, 能力, 隔离 })
      log('info', '[插件] ' + 名 + ' 已挂上 Cordis（来源 ' + 来源 + (能力.length > 0 ? '，能力 ' + 能力.join('、') : '，无额外能力') + '）')
    } catch (e) {
      log('warn', '[插件] ' + 目录名 + ' 挂载失败：' + (e?.message ?? e))
    }
  }

  try { 根.插件名单 = 装好的.map((x) => x.名) } catch { /* 根被冻住时写不进去，不挡加载 */ }
  // 登记表：面板和审批都从这里读（2026-12-05）
  try {
    const 登记 = 装好的.map((x) => ({ 名: x.名, 来源: x.来源, 能力: x.能力, 隔离: x.隔离, 档位: x.档位 ?? null, 档位原因: x.档位原因 ?? '' }))
    // 默认关、没开的插件也要出现在面板上：得让人看见「它在那儿，只是没开，怎么开」。
    for (const x of 没装的) {
      登记.push({ 名: x.名, 来源: x.来源, 能力: x.能力, 隔离: '未启用', 档位: null, 档位原因: '', 未启用: true, 怎么开: x.怎么开 })
    }
    根.插件登记 = 登记
  } catch { /* 同上，面板少一列不挡加载 */ }
  // 当前档位（2026-12-13）：界面要看「现在外来代码跑在哪一档、为什么退到它」。
  try {
    const 外来的 = 装好的.filter((x) => x.来源 !== 'self')
    if (外来的.length > 0) {
      const 档们 = [...new Set(外来的.map((x) => x.档位 ?? '未知'))]
      根.插件档位 = {
        档位: 档们.length === 1 ? 档们[0] : '混合',
        原因: 外来的.map((x) => x.档位原因).filter((x) => typeof x === 'string' && x !== '').join('；'),
        走过: 外来的[0]?.插件?.退档走过 ?? [],
        插件数: 外来的.length,
      }
    }
  } catch (e) { 报一次(e, '插件-档位') }

  return {
    装好的,
    卸() {
      // 根的作用域整体撤不掉单插件，这里只清登记；真要卸，重启内核。
      装好的.length = 0
    },
  }
}
