// 引导测试（2026-12-13）
//
// 引导只报事实、不改系统，所以它可以随便跑——但要跑对。
// 这里测两样：路径比对的规则，和「查出来是不是三件都有名字」。
import test from 'node:test'
import assert from 'node:assert/strict'
import { 同一路径, 查引导, 规则名, 容器包名 } from '../插件/引导.js'

test('路径比对：Windows 不分大小写', () => {
  assert.equal(同一路径('E:\\长命\\工作篮\\插件运行时\\插件node.exe', 'e:\\长命\\工作篮\\插件运行时\\插件node.exe'), true)
})

test('路径比对：末尾多一个分隔符也算同一个', () => {
  assert.equal(同一路径('E:\\长命\\工作篮\\', 'E:\\长命\\工作篮'), true)
})

test('路径比对：不同的路径不是同一个', () => {
  assert.equal(同一路径('E:\\长命\\工作篮\\插件node.exe', 'D:\\nodejs\\node.exe'), false)
})

test('路径比对：空值不算同一个（不能把「没配」当成「配对了」）', () => {
  assert.equal(同一路径('', 'E:\\长命'), false)
  assert.equal(同一路径(undefined, 'E:\\长命'), false)
  assert.equal(同一路径('E:\\长命', null), false)
})

test('查引导：三件事各报各的状态，还报怎么修', async () => {
  const 引 = await 查引导({ 重探: true })
  assert.equal(引.件们.length, 3)
  const 名们 = 引.件们.map((x) => x.名)
  assert.deepEqual(名们, ['插件专用node副本', '防火墙规则', '容器档案'])
  for (const 件 of 引.件们) {
    assert.equal(typeof 件.好, 'boolean')
    assert.equal(typeof 件.详情, 'string')
    assert.ok(件.详情.length > 0)
  }
  assert.equal(引.齐, 引.件们.every((x) => x.好))
  assert.equal(引.缺们.length, 引.件们.filter((x) => !x.好).length)
  if (引.齐 === true) assert.equal(引.怎么修, null)
  else assert.ok(String(引.怎么修).includes('引导.cmd'))
})

test('查引导：规则名和容器包名是定死的（引导脚本按这两个名字找）', () => {
  assert.equal(规则名, 'changming-plugin-block')
  assert.equal(容器包名, 'Changming.Box9')
})
