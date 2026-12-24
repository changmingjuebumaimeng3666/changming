// 派活卡的任务解析（2026-12-24）
//
// 用户在真实使用里发现：派活卡写着「（没写任务）」——派了什么活成了黑箱。
// 病根是后端把工具参数砍到 90 字符（已修），但前端也不能只认完整 JSON：
// 参只要再长一点、又会被截一次。所以这层解析必须扛得住半截的参数。
import test from 'node:test'
import assert from 'node:assert/strict'
import { 抠任务, 抠派给, 抠用时 } from '../../小宿主/界面/src/派活.js'

test('spawn_task 的英文键 task：抠得出任务', () => {
  assert.equal(抠任务('{"task":"读 E:/长命/LICENSE 的前 2 行"}'), '读 E:/长命/LICENSE 的前 2 行')
})

test('delegate_to_agent 的中文键 任务/名：抠得出任务和角色名', () => {
  const 参 = '{"名":"前端","任务":"写一版界面"}'
  assert.equal(抠任务(参), '写一版界面')
  assert.equal(抠派给(参), '前端')
})

test('参被截断了：也要抠出半截任务，不能是空', () => {
  const 截断 = '{"task":"读 E:/长命/LICENSE 的前 2 行，原样回报，别改写。再'
  const 抠出 = 抠任务(截断)
  assert.ok(抠出 !== '', '截断也要抠出点东西来')
  assert.ok(抠出.includes('LICENSE'), '抠出来的应该是任务开头：' + 抠出)
})

test('参里有转义引号：抠出来的还是原文', () => {
  assert.equal(抠任务('{"task":"他说 \\"快跑\\"，然后停下"}'), '他说 "快跑"，然后停下')
})

test('没有任务就返回空，不报错', () => {
  assert.equal(抠任务(''), '')
  assert.equal(抠任务('{}'), '')
  assert.equal(抠任务(null), '')
  assert.equal(抠派给('{"task":"x"}'), '')
})

test('结果尾巴里的用时抠得出来', () => {
  assert.equal(抠用时('（成功 · 用了 12 秒）'), 12)
  assert.equal(抠用时('（成功 · 用了 3 秒）\n'), 3)
  assert.equal(抠用时('没有用时信息'), 0)
})
