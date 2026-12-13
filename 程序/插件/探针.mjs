// 隔离探针（2026-12-13）
//
// 跑在候选执行器**里面**，把自己看到的事实一行一条报出来。
// 规矩只有一条：不看退出码，看事实。
//
// 三条实测踩出来的硬约束（改这文件前先看这三条）：
//   1. 容器里**不能起子进程**——execFileSync/spawn 进去就挂死，whoami、cmd.exe 都实测挂。
//      所以这探针一个子进程都不起。想查 whoami 得显式开 DSH_PROBE_WHOAMI=1，
//      而且只在确认不是容器环境时才开。
//   2. 容器里读不了盘（连 C:\ 都 stat 不了），探针只读宿主点名的那一个文件。
//   3. 容器里 fetch 会快速失败（断网），所以断网判据在容器里是可靠的。
//
// 报的事实：
//   写工作区  该成功（自己那格能写）
//   写外部    该失败（挡写）
//   读外部    受限令牌成功、容器失败（两者分家的关键事实）
//   能网      容器断、受限令牌断（靠防火墙）、放行通
//
// 宿主给的路径（环境变量）：
//   DSH_PROBE_WORK  工作区目录（写它该成功）
//   DSH_PROBE_OUT   外部目录（写它该失败）
//   DSH_PROBE_FILE  外部文件（读它：受限令牌成功、容器失败）
//   DSH_PROBE_NET   要试的网址（默认 http://example.com）
//   DSH_PROBE_WHOAMI 设为 1 才查 whoami（只在非容器环境里开）

import { writeFileSync, rmSync, readFileSync } from 'node:fs'

const 说 = (名, 值) => {
  try { process.stdout.write(JSON.stringify({ 名, 值 }) + '\n') } catch { /* 报不出去就算了 */ }
}

const 工作区 = String(process.env.DSH_PROBE_WORK ?? '')
const 外部 = String(process.env.DSH_PROBE_OUT ?? '')
const 外部文件 = String(process.env.DSH_PROBE_FILE ?? '')
const 网址 = String(process.env.DSH_PROBE_NET ?? 'http://example.com')

// 1. 写工作区（该成功）
let 写工作区 = false
if (工作区 !== '') {
  const 名 = '探针写-' + process.pid + '.txt'
  try { writeFileSync(工作区 + '/' + 名, 'x'); 写工作区 = true } catch { /* 写不进就是写不进 */ }
  try { rmSync(工作区 + '/' + 名, { force: true }) } catch { /* 删不掉就留着 */ }
}
说('写工作区', 写工作区)

// 2. 写外部目录（该失败；写成功说明没挡住）
let 写外部 = false
if (外部 !== '') {
  try { writeFileSync(外部 + '/探针写-' + process.pid + '.txt', 'x'); 写外部 = true } catch { /* 写不进就是挡住了 */ }
  try { rmSync(外部 + '/探针写-' + process.pid + '.txt', { force: true }) } catch { /* 删不掉就留着 */ }
}
说('写外部', 写外部)

// 3. 读外部文件（受限令牌读得到、容器读不到）
let 读外部 = false
if (外部文件 !== '') {
  try { readFileSync(外部文件, 'utf8'); 读外部 = true } catch { /* 读不到就是读不到 */ }
}
说('读外部', 读外部)

// 4. 外网（容器该断）
let 能网 = false
try {
  await fetch(网址, { signal: AbortSignal.timeout(5000) })
  能网 = true
} catch { /* 连不上就是断网 */ }
说('能网', 能网)

// 5. 在容器吗：容器里起不了子进程，所以查 whoami 只能在非容器里做，
//    查不到就报 false，宿主靠事实组合自己推断。
let 在容器 = false
if (String(process.env.DSH_PROBE_WHOAMI ?? '') === '1') {
  try {
    const { execFileSync } = await import('node:child_process')
    const 组 = execFileSync('whoami', ['/groups'], { encoding: 'utf8', timeout: 5000 })
    在容器 = /appcontainer/i.test(组)
  } catch { /* 查不到就报 false，宿主靠事实推断 */ }
}
说('在容器', 在容器)