#!/usr/bin/env node
// 程序 · 工具 · 一条龙冒烟（2027-01-02）
//
// CI 里把「一条龙」当流水线入口真跑一遍：
//   本地假模型（127.0.0.1，不联网、不要钥匙、不花钱）
//   + 临时家 / 临时钱包（真家一个字节不碰）
//   + 一份带判据的两条任务配置（写在系统临时区）。
// 验的是外面项目拿到 一条龙.mjs 的那条路：配置进 → 汇总 JSON 出 → 退出码对。
//
//   node 程序\工具\一条龙-冒烟.mjs
//
// 退出码：0 全过；1 有哪一步不对（stderr 说清是哪一条）。

import { createServer } from 'node:http'
import { spawn } from 'node:child_process'
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const 根 = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')
const 一条龙 = join(根, '程序', '工具', '一条龙.mjs')

function 说(str) { process.stderr.write(String(str) + '\n') }
function 帧(体) { return 'data: ' + JSON.stringify(体) + '\n\n' }

// 假模型：只回一条正文「干完了。」的流式响应。跟测试夹具是同一份协议，这里不要依赖测试代码。
function 造假模型() {
  return createServer(async (req, res) => {
    const 路 = String(req.url ?? '')
    if (路.includes('/models')) {
      res.writeHead(200, { 'content-type': 'application/json' })
      res.end(JSON.stringify({ data: [{ id: 'fake-flash' }] }))
      return
    }
    if (!路.includes('/chat/completions')) {
      res.writeHead(404, { 'content-type': 'application/json' })
      res.end('{}')
      return
    }
    // 请求体读完再回，不然连接可能被提前掐掉。
    for await (const 块 of req) { void 块 }
    res.writeHead(200, { 'content-type': 'text/event-stream; charset=utf-8', 'cache-control': 'no-cache', connection: 'keep-alive' })
    res.write(帧({ choices: [{ delta: { content: '干完了。' } }] }))
    res.write('data: [DONE]\n\n')
    res.end()
  })
}

async function 听(服务器) {
  await new Promise((做, 拒) => {
    服务器.once('error', 拒)
    服务器.listen(0, '127.0.0.1', 做)
  })
  return 服务器.address().port
}

function 跑(参们, 环境, 死线毫秒) {
  return new Promise((决) => {
    const 子 = spawn(process.execPath, [一条龙, ...参们], { env: { ...process.env, ...环境 } })
    let 标准输出 = ''
    let 标准错误 = ''
    子.stdout.on('data', (块) => { 标准输出 += String(块) })
    子.stderr.on('data', (块) => { 标准错误 += String(块) })
    const 钟 = setTimeout(() => {
      try { 子.kill('SIGKILL') } catch { /* 已经退了 */ }
      决({ 码: null, 标准输出, 标准错误, 超时: true })
    }, 死线毫秒)
    子.on('close', (码) => { clearTimeout(钟); 决({ 码, 标准输出, 标准错误, 超时: false }) })
  })
}

const 临时根 = mkdtempSync(join(tmpdir(), '长命一条龙-冒烟-'))
const 服务器 = 造假模型()
let 坏的 = []
let 标准错误 = ''
try {
  const 端口 = await 听(服务器)
  writeFileSync(join(临时根, '判据.json'), JSON.stringify({
    判据: [{ 说明: 'CI 冒烟：这一条该过', 程序: 'node', 参数: ['-e', 'process.exit(0)'] }],
  }), 'utf8')
  const 配置 = join(临时根, '一条龙.json')
  writeFileSync(配置, JSON.stringify({
    名: 'CI 冒烟（一条龙 · 假模型）',
    任务们: [{ 任务: '第一件：跑一遍就算' }, { 任务: '第二件：同一份配置再来一条' }],
    判据: '判据.json',
    家: join(临时根, '家'),
    钱包: join(临时根, '钱包'),
  }), 'utf8')

  const 出 = await 跑(['--配置', 配置, '--json'], {
    DEEPSEEK_BASE_URL: 'http://127.0.0.1:' + 端口 + '/v1',
    DEEPSEEK_API_KEY: 'ci-fake-key-not-real',
  }, 300000)
  标准错误 = 出.标准错误
  if (出.超时) 坏的.push('一条龙没在 300 秒内跑完')
  if (出.码 !== 0) 坏的.push('退出码是 ' + String(出.码) + '，不是 0')
  let 体 = null
  try { 体 = JSON.parse(String(出.标准输出 ?? '').trim()) } catch { 体 = null }
  if (体 === null) {
    坏的.push('stdout 不是一份 JSON：' + JSON.stringify(String(出.标准输出 ?? '').slice(0, 200)))
  } else {
    if (体.工具 !== '排队') 坏的.push('工具字段不是「排队」：' + JSON.stringify(体.工具))
    if (体.总 !== 2) 坏的.push('总不是 2：' + JSON.stringify(体.总))
    if (体.成 !== 2 || 体.败 !== 0) 坏的.push('不是全成：成 ' + 体.成 + ' / 败 ' + 体.败)
    for (const 条 of (体.任务们 ?? [])) {
      if (条.退出码 !== 0) 坏的.push('第 ' + 条.序 + ' 条退出码是 ' + 条.退出码 + '，不是 0')
      if (!条.验收 || 条.验收.过 !== true) 坏的.push('第 ' + 条.序 + ' 条判据没过')
      if (条.答复 !== '干完了。') 坏的.push('第 ' + 条.序 + ' 条答复不是假模型那句：' + JSON.stringify(条.答复))
    }
  }
} catch (错) {
  坏的.push('冒烟自己炸了：' + String(错?.message ?? 错))
} finally {
  await new Promise((做) => 服务器.close(() => 做()))
  try { rmSync(临时根, { recursive: true, force: true }) } catch { /* 清不掉算了 */ }
}

if (坏的.length > 0) {
  说('一条龙冒烟没过：')
  for (const 行 of 坏的) 说('  ✗ ' + 行)
  说('—— 一条龙 stderr（尾 1200 字）——')
  说(String(标准错误).slice(-1200))
  process.exitCode = 1
} else {
  process.stdout.write('一条龙冒烟过了：2 条任务 + 判据全过，退出码 0（假模型，不花钱）。\n')
}
