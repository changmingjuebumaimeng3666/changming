// 一条龙冒烟（2027-01-02）
//
// CI 里接的那条路在本地回归里也得跑得通：一条龙-冒烟.mjs 自己起假模型、写临时配置、
// spawn 一条龙.mjs --json、校验汇总——退出码 0 才算过。
import test from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { join, dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const 长命根 = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')
const 冒烟 = join(长命根, '程序', '工具', '一条龙-冒烟.mjs')

test('一条龙冒烟：CI 接的那一步，本地也跑得通（假模型，不花钱）', async () => {
  const 出 = await new Promise((决) => {
    const 子 = spawn(process.execPath, [冒烟], { env: process.env })
    let 标准输出 = ''
    let 标准错误 = ''
    子.stdout.on('data', (块) => { 标准输出 += String(块) })
    子.stderr.on('data', (块) => { 标准错误 += String(块) })
    const 钟 = setTimeout(() => {
      try { 子.kill('SIGKILL') } catch { /* 已经退了 */ }
      决({ 码: null, 标准输出, 标准错误, 超时: true })
    }, 240000)
    子.on('close', (码) => { clearTimeout(钟); 决({ 码, 标准输出, 标准错误, 超时: false }) })
  })
  assert.equal(出.超时, false, '冒烟跑完了：\n' + 出.标准错误.slice(-1200))
  assert.equal(出.码, 0, '冒烟退出码 0：\n' + 出.标准错误.slice(-1200))
  assert.match(出.标准输出, /一条龙冒烟过了/)
})
