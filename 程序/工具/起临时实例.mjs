#!/usr/bin/env node
// 程序 · 工具 · 起临时实例（2027-01-01）
//
// 起一个真实的长命，家在你自己指的地方：不碰真家。
//
//   node 程序\工具\起临时实例.mjs --家 D:\临时\试一下 [--钱包 D:\临时\钱包] [--端口 8130] [--跑 "做件事"]
//
// 不给 --家：就在系统临时目录里新建一个。
// 不给 --跑：常驻，打印端口，按 Ctrl+C 收工（别的程序拿 --端口 就能连它）。
// 给了 --跑：跑一件事就跑完收工——一条命令，一次任务，任务结束连宿主都不留。
//
// 三样分清楚：家指到哪儿就是哪儿（记忆/茅房/人格/会话/日志/产物全在临时家）；
// 钱包默认还是生产那个（钱是同一个钱包的，--钱包 可以另指，测试时指临时目录就完全零接触）；
// 配置临时自己派生一份（端口/可写根/审批策略/沙箱/上限），模型段照抄生产——真模型真钥匙。

import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { spawn } from 'node:child_process'
import { 起临时实例, 长命根 } from './临时实例.mjs'

function 取参(argv) {
  const 出 = {}
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i]
    if (!a.startsWith('--')) continue
    const 值 = argv[i + 1]
    if (值 === undefined || 值.startsWith('--')) { 出[a.slice(2)] = true; continue }
    出[a.slice(2)] = 值
    i += 1
  }
  return 出
}

function 说(str) { process.stderr.write(String(str) + '\n') }

const 参 = 取参(process.argv.slice(2))
const 家目录 = 参['家'] ? resolve(String(参['家'])) : mkdtempSync(join(tmpdir(), '长命-临时-'))
const 钱包根 = 参['钱包'] ? resolve(String(参['钱包'])) : undefined
const 端口 = Number(参['端口'] ?? 0) || 0
const 档位 = String(参['档'] ?? '')

if (参['跑']) {
  // 跑一件事：无头模式——不监听端口，进程内跑一轮，跑完收工（这里不再另起一个常驻实例）。
  const 子 = spawn(process.execPath, [
    join(长命根, '程序', '工具', '跑一轮.mjs'),
    '--任务', String(参['跑']),
    '--家', 家目录,
    '--授权档', 档位 !== '' ? 档位 : '工作区',
  ], { stdio: 'inherit' })
  子.on('close', (码) => {
    process.exit(Number(码 ?? 0))
  })
} else {
  // 常驻：起一个隔离的宿主，端口打出来给别人连，Ctrl+C 收工。
  const 临时 = await 起临时实例({ 家目录, 端口, 钱包根, 档位 })
  说('[临时实例] 端口 ' + 临时.端口)
  说('[临时实例] 家   ' + 临时.家目录)
  说('[临时实例] 钱包 ' + 临时.钱包根)
  说('[临时实例] 配置 ' + join(临时.配置根, '配置.json'))
  说('[临时实例] 档位 ' + (档位 !== '' ? 档位 : '（沿用生产配置）'))
  说('[临时实例] 按 Ctrl+C 收工')
  const 收 = async () => {
    await 临时.关()
    process.exit(0)
  }
  process.on('SIGINT', 收)
  process.on('SIGTERM', 收)
}
