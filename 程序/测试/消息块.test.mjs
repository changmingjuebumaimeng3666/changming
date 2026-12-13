// 消息块重排回归（2026-12-13）
//
// 病根：收流时把「别处塞进来的」块（审批卡、提示、心跳标记）全推到末尾重排。
// 审批卡插在工具卡下面，长命接着说话再收一次流，那张卡就被挤到消息最末尾——
// 老大看着像「卡飘走了、还多了一张」（老大 20:08 重启后实测）。
//
// 这里锁住：别处的块留在原来的位置，流里来的按顺序就地换。
import test from 'node:test'
import assert from 'node:assert/strict'

import { 换流块, 流块类 } from '../../小宿主/界面/src/消息块.js'

const 工具 = (名) => ({ type: 'tool', 名 })
const 正文 = (文) => ({ type: 'text', text: 文 })

test('审批卡留在原来的位置，不会被挤到末尾', () => {
  const 旧 = [正文('我在想'), 工具('run_command'), { type: 'approval', id: 'a1' }]
  const 新流 = [正文('我在想'), 工具('run_command'), 正文('我跑完了')]
  const 出 = 换流块(旧, 新流)
  assert.deepEqual(出.map((x) => x.type), ['text', 'tool', 'approval', 'text'])
  assert.equal(出[2].id, 'a1', '审批卡还得是那张审批卡')
  assert.equal(出[3].text, '我跑完了', '新正文接在最后')
})

test('连着收好几次流，审批卡一直待在工具卡后面', () => {
  let parts = [正文('一'), 工具('run_command')]
  parts = 换流块(parts, [正文('一'), 工具('run_command')])
  parts = [...parts, { type: 'approval', id: 'a1' }]
  parts = 换流块(parts, [正文('一'), 工具('run_command'), 正文('二')])
  assert.equal(parts.findIndex((x) => x.type === 'approval'), 2)
  parts = 换流块(parts, [正文('一'), 工具('run_command'), 正文('二'), 正文('三')])
  assert.equal(parts.findIndex((x) => x.type === 'approval'), 2, '还在老位置')
  assert.deepEqual(parts.map((x) => x.type), ['text', 'tool', 'approval', 'text', 'text'])
})

test('心跳标记留在开头', () => {
  const 旧 = [{ type: 'heartbeat', 第几次: 1 }, 正文('一')]
  const 出 = 换流块(旧, [正文('一'), 正文('二')])
  assert.equal(出[0].type, 'heartbeat')
  assert.equal(出[1].text, '一')
  assert.equal(出[2].text, '二')
})

test('流块类就是那三类', () => {
  assert.ok(流块类.has('text') && 流块类.has('think') && 流块类.has('tool'))
  assert.equal(流块类.has('approval'), false)
  assert.equal(流块类.has('note'), false)
})
