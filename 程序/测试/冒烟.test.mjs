// 冒烟测试（2026-12-10）
// 为什么要它：今晚两次错（拆分配平漏了跨模块状态、拆配置后 MODELS 没定义）都是"装配层"的错，
// 82 个纯函数测试一个都没抓到，全靠人工发现。这一层必须有自动化保护。
// 这里不开服务、不占端口：用桩表把路由登记一遍，再用临时目录把配置读写走一遍。
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { 造配置, 看模型们, 看默认模型, 设默认模型 } from '../核心/配置.js'
import { 查低完整性 } from '../核心/完整性.js'
import { 在根内, 在任一根内 } from '../核心/路径范围.js'
import { 注册设置 } from '../../小宿主/宿主/路由/设置.js'

function 桩表() {
  const 登记表 = []
  return { 登记表, 登记: (路, 处理) => 登记表.push([路, 处理]) }
}

test('冒烟：设置路由能登记（抓「引用了不存在的变量」这类装配错）', () => {
  const 根 = mkdtempSync(join(tmpdir(), '冒烟-设置-'))
  try {
    const { readConfig, writeConfig } = 造配置(根)
    const 表 = 桩表()
    注册设置(表, {
      readConfig, writeConfig, readBody: async () => ({}), ROOT: 根,
      读模型配置: () => ({}), 写模型配置: () => {},
      取模型们: () => 看模型们(),
      取默认模型: () => 看默认模型(),
      设默认模型: (值) => 设默认模型(值),
      取根: () => 根,
    })
    assert.ok(表.登记表.length >= 4, '设置路由至少要登记 4 条')
    assert.ok(表.登记表.some(([路]) => 路 === '/config'), '必须有 /config')
    assert.ok(表.登记表.some(([路]) => 路 === '/models'), '必须有 /models')
  } finally { rmSync(根, { recursive: true, force: true }) }
})

test('冒烟：模型清单形状（设置页要靠它渲染，不能是空的）', () => {
  const 们 = 看模型们()
  assert.ok(Array.isArray(们), '模型清单要是数组')
  assert.ok(们.length >= 1, '模型清单不能是空的')
  assert.equal(typeof 看默认模型(), 'string')
  assert.ok(们.includes(看默认模型()), '默认模型必须在清单里')
})

test('冒烟：完整性自检能跑（返回数组，不抛）', () => {
  const 低 = 查低完整性()
  assert.ok(Array.isArray(低), '要返回数组')
})

test('冒烟：路径范围的最小口径（空根不放行、根自身放行、子路径放行）', () => {
  assert.equal(在根内('E:\\长命\\a.txt', ''), false, '空根必须拒绝')
  assert.equal(在根内('E:\\长命', 'E:\\长命'), true, '根本身要放行')
  assert.equal(在根内('E:\\长命\\a.txt', 'E:\\长命'), true, '子路径要放行')
  assert.equal(在根内('E:\\长命二号\\a.txt', 'E:\\长命'), false, '相似名不能误放行')
  assert.equal(在任一根内('E:\\x\\a.txt', ['E:\\a', 'E:\\x']), true)
})

test('冒烟：配置写进去能原样读回来', () => {
  const 根 = mkdtempSync(join(tmpdir(), '冒烟-配置-'))
  try {
    const { readConfig, writeConfig } = 造配置(根)
    const 目标 = 看模型们()[0]
    writeConfig({ model: 目标, 思考: false })
    const 读 = readConfig()
    assert.equal(读.model, 目标)
    assert.equal(读.思考, false)
  } finally { rmSync(根, { recursive: true, force: true }) }
})
