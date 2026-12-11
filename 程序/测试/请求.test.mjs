// 请求编号的回归测试（2026-12-10）
// 一轮一个唯一编号，串起日志、花费、账本。
import test from 'node:test'
import assert from 'node:assert/strict'
import { 开一轮, 当前轮, 关一轮, 当前来源 } from '../核心/请求.js'

test('开一轮生成唯一编号，当前轮能读到', () => {
  关一轮()
  const id = 开一轮()
  assert.equal(当前轮(), id)
  assert.ok(String(id).startsWith('r'))
})

test('关一轮后当前轮是 null', () => {
  开一轮()
  关一轮()
  assert.equal(当前轮(), null)
})

test('开两次生成不同编号', () => {
  const a = 开一轮()
  关一轮()
  const b = 开一轮()
  关一轮()
  assert.notEqual(a, b)
})

test('开关一轮：来源跟着这一条异步链走', () => {
  关一轮()
  开一轮('心跳')
  assert.equal(当前来源(), '心跳')
  关一轮()
  assert.equal(当前来源(), '')
  开一轮()
  assert.equal(当前来源(), '对话', '不写来源时默认是对话')
})

const 睡 = (毫秒) => new Promise((r) => setTimeout(r, 毫秒))

test('两条异步链各记各的：心跳醒来不顶掉正在对话的那一轮', async () => {
  // 2026-12-11 修的那个洞：以前心跳一开一轮，对话那轮读到的是心跳的号。
  const 对话号 = 开一轮()
  let 对话读到的 = ''
  let 心跳读到的 = ''
  let 对话关完还读到 = ''

  const 对话 = (async () => {
    await 睡(20)          // 对话正在等模型
    对话读到的 = 当前轮()
    await 睡(20)
    关一轮()
    对话关完还读到 = 当前轮()
  })()

  const 心跳 = (async () => {
    await 睡(5)           // 心跳这时候醒了，自己开一轮
    开一轮()
    await 睡(10)
    心跳读到的 = 当前轮()
    await 睡(40)          // 心跳比对话晚结束
  })()

  await Promise.all([对话, 心跳])
  assert.equal(对话读到的, 对话号, '对话那轮被顶掉了')
  assert.notEqual(心跳读到的, 对话号)
  assert.equal(对话关完还读到, null)
})

test('一条链关一轮，不影响另一条链', async () => {
  let 乙的号 = ''
  let 甲关后乙还读得到 = ''

  const 甲 = (async () => {
    const 甲号 = 开一轮()
    await 睡(30)
    关一轮()            // 甲先收工
    await 睡(20)
    return 甲号
  })()

  const 乙 = (async () => {
    await 睡(5)
    乙的号 = 开一轮()
    await 睡(50)        // 这期间甲已经关过一轮
    甲关后乙还读得到 = 当前轮()
    return 乙的号
  })()

  const [甲号] = await Promise.all([甲, 乙])
  assert.equal(甲关后乙还读得到, 乙的号, '甲的关一轮把乙的编号也清了')
  assert.notEqual(乙的号, 甲号)
})
