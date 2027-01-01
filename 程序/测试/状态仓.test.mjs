// 状态仓（2026-12-12）：界面共用的那个「只取一次」的小仓。
// 核心不依赖 React、不碰浏览器全局，所以能直接在这儿测。

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { 读, 写, 作废, 载入, 订阅, 清空, 起轮询 } from '../../小宿主/界面/src/状态仓.js'

test("没取过的键回空快照，引用稳定", () => {
  清空()
  const 甲 = 读('没取过')
  const 乙 = 读('没取过')
  assert.equal(甲, 乙)
  assert.equal(甲.数据, null)
  assert.equal(甲.加载中, false)
})

test("同一个键并发只发一个请求（去重）", async () => {
  清空()
  let 次数 = 0
  const 取数 = async () => {
    次数 += 1
    await new Promise((r) => setTimeout(r, 10))
    return { 值: 次数 }
  }
  const 们 = await Promise.all([载入('k', 取数), 载入('k', 取数), 载入('k', 取数)])
  assert.equal(次数, 1)
  assert.deepEqual(们[0], { 值: 1 })
  assert.equal(读('k').数据.值, 1)
})

test("取过就不再自动重取；作废之后才重取", async () => {
  清空()
  let 次数 = 0
  const 取数 = async () => { 次数 += 1; return 次数 }
  await 载入('k', 取数)
  await 载入('k', 取数)
  assert.equal(次数, 1)
  作废('k')
  await 载入('k', 取数)
  assert.equal(次数, 2)
  assert.equal(读('k').数据, 2)
})

test("保鲜期内不重取，过了才重取", async () => {
  清空()
  let 次数 = 0
  const 取数 = async () => { 次数 += 1; return 次数 }
  await 载入('k', 取数, { 保鲜: 40 })
  await 载入('k', 取数, { 保鲜: 40 })
  assert.equal(次数, 1)
  await new Promise((r) => setTimeout(r, 60))
  await 载入('k', 取数, { 保鲜: 40 })
  assert.equal(次数, 2)
})

test("强制：不管取没取过都重取", async () => {
  清空()
  let 次数 = 0
  const 取数 = async () => { 次数 += 1; return 次数 }
  await 载入('k', 取数)
  await 载入('k', 取数, { 强制: true })
  assert.equal(次数, 2)
})

test("失败：记下错、加载中收回去、锁也放掉（下次能重新发）", async () => {
  清空()
  await assert.rejects(载入('k', async () => { throw new Error('炸了') }))
  const 快照 = 读('k')
  assert.equal(快照.错?.message, '炸了')
  assert.equal(快照.加载中, false)
  let 次数 = 0
  const 数据 = await 载入('k', async () => { 次数 += 1; return '好' })
  assert.equal(次数, 1)
  assert.equal(数据, '好')
  assert.equal(读('k').错, null)
})

test("轮询：到点自己取；停了就不再取（侧栏的数得会动，2027-01-01）", async () => {
  let 次数 = 0
  const 停 = 起轮询(20, () => { 次数 += 1 })
  await new Promise((r) => setTimeout(r, 75))
  停()
  const 停后 = 次数
  assert.ok(停后 >= 2, "轮询期间至少取了两次，实际：" + 停后)
  await new Promise((r) => setTimeout(r, 60))
  assert.equal(次数, 停后, "停了就不再取")
})

test("轮询间隔不给就等于不轮询", async () => {
  let 次数 = 0
  const 停 = 起轮询(0, () => { 次数 += 1 })
  await new Promise((r) => setTimeout(r, 50))
  停()
  assert.equal(次数, 0)
})

test("订阅：写一次叫一次；退订之后不再叫", () => {
  清空()
  let 次数 = 0
  const 退 = 订阅(() => { 次数 += 1 })
  写('k', { 数据: 1 })
  assert.equal(次数, 1)
  写('k', { 数据: 2 })
  assert.equal(次数, 2)
  退()
  写('k', { 数据: 3 })
  assert.equal(次数, 2)
  assert.equal(读('k').数据, 3)
})

test("快照每写一次换新对象（读的人靠引用判断变没变）", () => {
  清空()
  const 前 = 读('k')
  写('k', { 数据: 1 })
  const 后 = 读('k')
  assert.notEqual(前, 后)
  assert.equal(前.数据, null)
  assert.equal(后.数据, 1)
})
