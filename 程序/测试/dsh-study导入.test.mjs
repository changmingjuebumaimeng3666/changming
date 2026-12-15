// dsh-study 导入（2026-12-15）
// 锁：关系卡里少一层相对路径曾让整个 dsh-study 入口加载失败。
import test from 'node:test'
import assert from 'node:assert/strict'

test('dsh-study 关系卡能正常 import', async () => {
  const m = await import('../dsh-study/lib/关系卡.js')
  assert.equal(typeof m.maybeDistillRelationCards, 'function')
})
