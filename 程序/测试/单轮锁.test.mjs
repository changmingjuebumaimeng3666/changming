// 手动压缩的单轮锁（2026-12-12）
// 旧代码两处错：① 压根不查锁，界面按一下就能跟正在跑的那一轮抢会话；
// ② 收完在 .then 里调 设轮在跑(false)，把正在跑的那一轮的锁提前放掉。
import test from 'node:test'
import assert from 'node:assert/strict'
import { 注册压缩 } from '../../小宿主/宿主/路由/压缩.js'

function 桩表() {
  const 登记表 = []
  return {
    登记表,
    登记: (路, 处理) => 登记表.push([路, 处理]),
    找: (路) => (登记表.find(([p]) => p === 路) ?? [])[1] ?? null,
  }
}

function 桩响应() {
  const r = { 码: 0, 体: '', writeHead: (码) => { r.码 = 码 }, end: (b) => { r.体 = String(b ?? '') }, write: () => {} }
  return r
}

function 桩依赖(盖 = {}) {
  const 记 = { 压了几次: 0, 设锁: [], 存账本: 0, 令: 0 }
  const 依赖 = {
    取会话: () => ({ surfaceEvents: () => [], append: () => {} }),
    取选项: () => ({}),
    判模型: () => {},
    压一轮: async () => { 记.压了几次 += 1; return null },
    计量: () => ({}),
    存账本: () => { 记.存账本 += 1 },
    取轮状态: () => ({ 有轮在跑: false, 开始于: 0 }),
    // 2027-01-01：锁改成带令牌的——占锁领号，放锁凭号，别人的锁一个字节都不动。
    占轮锁: () => { 记.令 += 1; 记.设锁.push('占' + 记.令); return { 令牌: 记.令 } },
    放轮锁: (t) => { 记.设锁.push('放' + t); return true },
    取上次提示: () => 0,
    发出去: () => {},
  }
  return { 依赖: { ...依赖, ...盖 }, 记 }
}

/** 处理函数回完响应就返回了，收尾在后台；等一拍让 then/catch/finally 跑完。 */
const 等收尾 = () => new Promise((决) => setTimeout(决, 30))

test('没有轮在跑：自己占锁，收完自己放', async () => {
  const 表 = 桩表()
  const { 依赖, 记 } = 桩依赖()
  注册压缩(表, 依赖)
  const 应 = 桩响应()
  await 表.找('/compact')({ url: '/compact', method: 'POST' }, 应)
  await 等收尾()
  assert.equal(JSON.parse(应.体).开始, true)
  assert.equal(记.压了几次, 1)
  assert.deepEqual(记.设锁, ['占1', '放1'], '先占后放，只动自己这把')
})

test('有轮在跑、界面按的：先不收，锁一个都不动', async () => {
  const 表 = 桩表()
  const { 依赖, 记 } = 桩依赖({ 取轮状态: () => ({ 有轮在跑: true, 开始于: Date.now() - 5000 }) })
  注册压缩(表, 依赖)
  const 应 = 桩响应()
  await 表.找('/compact')({ url: '/compact', method: 'POST' }, 应)
  await 等收尾()
  const 体 = JSON.parse(应.体)
  assert.equal(体.开始, false)
  assert.ok(String(体.说明).includes('有一轮在跑'))
  assert.equal(记.压了几次, 0, '压根没压')
  assert.deepEqual(记.设锁, [], '别人的锁不许动')
})

test('有轮在跑、模型回合内按的（in_turn=1）：照收，但绝不碰锁', async () => {
  const 表 = 桩表()
  const { 依赖, 记 } = 桩依赖({ 取轮状态: () => ({ 有轮在跑: true, 开始于: Date.now() - 1000 }) })
  注册压缩(表, 依赖)
  const 应 = 桩响应()
  await 表.找('/compact')({ url: '/compact?in_turn=1', method: 'POST' }, 应)
  await 等收尾()
  assert.equal(JSON.parse(应.体).开始, true)
  assert.equal(记.压了几次, 1, '回合内照收')
  assert.deepEqual(记.设锁, [], '锁是那一轮的，收完也不许放（旧代码就错在这）')
})

test('上一回收还没跑完：再来一次直接劝回', async () => {
  const 表 = 桩表()
  const { 依赖, 记 } = 桩依赖({
    压一轮: () => new Promise((决) => setTimeout(() => { 记.压了几次 += 1; 决(null) }, 60)),
  })
  注册压缩(表, 依赖)
  const 甲 = 桩响应()
  await 表.找('/compact')({ url: '/compact', method: 'POST' }, 甲)
  const 乙 = 桩响应()
  await 表.找('/compact')({ url: '/compact', method: 'POST' }, 乙)
  assert.equal(JSON.parse(乙.体).开始, false)
  assert.ok(String(JSON.parse(乙.体).说明).includes('还在跑'))
  await new Promise((决) => setTimeout(决, 120))
  assert.equal(记.压了几次, 1, '只压了一次')
  assert.deepEqual(记.设锁, ['占1', '放1'])
})

test('压一轮起手就炸：锁和在收标记都要还回去，不留死锁', async () => {
  const 表 = 桩表()
  const { 依赖, 记 } = 桩依赖({ 压一轮: () => { throw new Error('压缩服务没起来') } })
  注册压缩(表, 依赖)
  const 应 = 桩响应()
  await 表.找('/compact')({ url: '/compact', method: 'POST' }, 应)
  await 等收尾()
  assert.deepEqual(记.设锁, ['占1', '放1'], '锁放掉了')
  const 状态 = 桩响应()
  await 表.找('/compact/status')({ url: '/compact/status', method: 'GET' }, 状态)
  assert.equal(JSON.parse(状态.体).在收, false, '没有卡在「在收」')
  assert.equal(JSON.parse(状态.体).上次.状态, '失败')
})

test('压缩中途失败：锁照样放掉', async () => {
  const 表 = 桩表()
  const { 依赖, 记 } = 桩依赖({ 压一轮: async () => { throw new Error('模型没回') } })
  注册压缩(表, 依赖)
  const 应 = 桩响应()
  await 表.找('/compact')({ url: '/compact', method: 'POST' }, 应)
  await 等收尾()
  assert.deepEqual(记.设锁, ['占1', '放1'])
  const 状态 = 桩响应()
  await 表.找('/compact/status')({ url: '/compact/status', method: 'GET' }, 状态)
  assert.equal(JSON.parse(状态.体).上次.状态, '失败')
})
