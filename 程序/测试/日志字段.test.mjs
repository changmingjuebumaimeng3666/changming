// 日志字段的回归测试（2026-12-11）
// 测三件事：每条带本地日期时间（不是只有几点）、带来源（谁记的）、带轮号。
// 日志目录用临时目录，不碰真的 日志。
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const 目录 = mkdtempSync(join(tmpdir(), '日志字段-'))
process.env.DSH_LOG_DIR = 目录

const 请求 = await import('../核心/请求.js')
const 日志 = await import('../核心/日志.js')

function 读回最后一行() {
  const 文件 = readdirSync(目录).find((x) => x.endsWith('.jsonl'))
  assert.ok(文件, '没写出日志文件')
  const 行们 = readFileSync(join(目录, 文件), 'utf8').split('\n').filter((x) => x.trim() !== '')
  return JSON.parse(行们[行们.length - 1])
}

test('每条日志都带本地日期时间，格式是 年-月-日 时:分:秒', () => {
  请求.开一轮('对话')
  日志.记('info', '格式检查')
  const 行 = 读回最后一行()
  assert.match(String(行.本地), /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/, '本地时间格式不对：' + 行.本地)
  assert.ok(String(行.时).endsWith('Z'), '原来的 UTC 时间还得留着（别的地方在用）')
})

test('日志带来源：心跳那一轮记的写心跳', () => {
  const 号 = 请求.开一轮('心跳')
  日志.记('info', '来源检查')
  const 行 = 读回最后一行()
  assert.equal(行.来源, '心跳')
  assert.equal(行.轮, 号)
})

test('没开轮的时候，来源和轮号都不写（不留空壳字段）', () => {
  请求.关一轮()
  日志.记('info', '没有轮的一条')
  const 行 = 读回最后一行()
  assert.equal(行.来源, undefined)
  assert.equal(行.轮, undefined)
})

test('清了场：测试目录收掉', () => {
  rmSync(目录, { recursive: true, force: true })
  assert.ok(true)
})
