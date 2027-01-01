// 单轮锁 · 令牌（2027-01-01）
//
// 老锁是一个布尔量，谁都能把它置回 false，于是出过三件事：
//   ① 十分钟兜底把还在跑的轮子直接放掉，新旧两轮同写一本账本；
//   ② 旧轮收尾时把新轮的推送槽和中断器一起清了（新轮从此收不到事件、也停不掉）；
//   ③ 心跳那轮收尾时无条件置 false，把新轮的锁也放了。
// 现在的规矩：占锁领一个令牌，放锁必须出示令牌，对不上就什么都不做。
import test from 'node:test'
import assert from 'node:assert/strict'
import { 占轮锁, 放轮锁, 强制放轮锁, 叫停当前, 轮被叫停, 取轮锁状态 } from '../../小宿主/宿主/轮锁.js'

test('有人在跑就占不到锁', () => {
  const 甲 = 占轮锁()
  assert.ok(甲 !== null, '第一把占到了')
  assert.equal(占轮锁(), null, '第二把占不到')
  放轮锁(甲.令牌)
  const 乙 = 占轮锁()
  assert.ok(乙 !== null, '放了就能再占')
  放轮锁(乙.令牌)
})

test('令牌对不上：放锁不动，锁还攥在原来那轮手里', () => {
  const 甲 = 占轮锁()
  assert.equal(放轮锁(甲.令牌 + 999), false, '别人的令牌放不掉')
  assert.equal(取轮锁状态().有轮在跑, true, '锁还在')
  assert.equal(取轮锁状态().令牌, 甲.令牌, '还是原来那把')
  放轮锁(甲.令牌)
})

test('令牌是单调的，不复用', () => {
  const 甲 = 占轮锁()
  放轮锁(甲.令牌)
  const 乙 = 占轮锁()
  assert.ok(乙.令牌 > 甲.令牌, '新令牌更大，不会撞号')
  放轮锁(乙.令牌)
})

test('强制解锁：叫停旧轮（abort）并放锁', () => {
  const 甲 = 占轮锁()
  assert.equal(甲.中断.signal.aborted, false, '一开始没被断')
  const 旧 = 强制放轮锁()
  assert.ok(旧 !== null, '拿到了旧轮的信息')
  assert.equal(旧.令牌, 甲.令牌)
  assert.equal(甲.中断.signal.aborted, true, '旧轮的中断器被叫停了')
  assert.equal(取轮锁状态().有轮在跑, false, '锁放开了')
})

test('旧轮收尾不许动新轮的锁', () => {
  const 甲 = 占轮锁()
  强制放轮锁()                 // 甲 被换下去
  const 乙 = 占轮锁()           // 新轮接手
  assert.equal(放轮锁(甲.令牌), false, '旧轮收尾：放锁失败')
  assert.equal(取轮锁状态().有轮在跑, true, '新轮的锁还在')
  assert.equal(取轮锁状态().令牌, 乙.令牌, '还是新轮那把')
  放轮锁(乙.令牌)
})

test('叫停按轮算：新轮开起来，旧轮的旗子不误伤新轮', () => {
  const 甲 = 占轮锁()
  叫停当前()
  assert.equal(轮被叫停(甲.令牌), true, '甲被叫停了')
  放轮锁(甲.令牌)
  const 乙 = 占轮锁()
  assert.equal(轮被叫停(乙.令牌), false, '乙没被叫停')
  放轮锁(乙.令牌)
})

test('收工时记下上一轮跑了多久', () => {
  const 甲 = 占轮锁()
  放轮锁(甲.令牌)
  assert.ok(取轮锁状态().上一轮秒 >= 1, '记了秒数，不让右栏显示 0:00')
})
