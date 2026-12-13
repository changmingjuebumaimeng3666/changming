// 配置合一测试（2026-12-13，M3）
//
// 规矩：四份配置收成两份（配置.json + .env），旧文件归档不删，钥匙不出 .env。
// 全部在临时目录里跑，真配置一个都不碰。
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, writeFileSync, readFileSync, existsSync, readdirSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { 迁移配置 } from '../核心/配置迁移.js'
import { 造配置 } from '../核心/配置.js'
import { 读模型配置, 写模型配置 } from '../核心/模型配置.js'

const 假钥匙 = 'sk-这是测试用的假钥匙000000'

/** 造一个「迁移前」的四份配置现场。 */
function 造场({ env内容 = '# 注释\nPORT=8123\n', 模型内容 } = {}) {
  const 根 = mkdtempSync(join(tmpdir(), '长命-配置合一-'))
  writeFileSync(join(根, '配置.json'), JSON.stringify({ 记忆根: join(根, '记忆'), 地盘: join(根, '工作篮'), 端口: 8123 }, null, 2), 'utf8')
  writeFileSync(join(根, 'config.json'), JSON.stringify({ model: 'deepseek-v4-pro', 思考: false }, null, 2), 'utf8')
  writeFileSync(join(根, '模型.json'), JSON.stringify(模型内容 ?? {
    接口们: [{ 名: 'deepseek', 地址: 'https://api.deepseek.com/v1', 模型: 'deepseek-flash', 用途: '主对话', 默认: true, 钥匙: 假钥匙 }],
    默认: 'deepseek',
    用途: { 主对话: 'deepseek' },
  }, null, 2), 'utf8')
  writeFileSync(join(根, '.env'), env内容, 'utf8')
  return 根
}

function 归档名们(根) {
  return readdirSync(根).filter((x) => x.includes('已迁移')).sort()
}

test('迁移：四份变两份，旧文件归档（没删）', () => {
  const 根 = 造场()
  const 果 = 迁移配置({ 根 })
  assert.equal(果.迁移了, true)
  assert.equal(existsSync(join(根, 'config.json')), false, '旧 config.json 该被归档')
  assert.equal(existsSync(join(根, '模型.json')), false, '旧 模型.json 该被归档')
  const 归档 = 归档名们(根)
  assert.equal(归档.length, 2, '两个旧文件都要归档：' + 归档.join('、'))
  // 归档不是删——里面还得能翻出来对账
  for (const 名 of 归档) assert.ok(readFileSync(join(根, 名), 'utf8').length > 0)
  rmSync(根, { recursive: true, force: true })
})

test('迁移：模型与思考搬进 配置.json，行为不变', () => {
  const 根 = 造场()
  迁移配置({ 根 })
  const { readConfig } = 造配置(根)
  const 读 = readConfig()
  assert.equal(读.model, 'deepseek-v4-pro', '模型没搬过来')
  assert.equal(读.思考, false, '思考开关没搬过来')
  rmSync(根, { recursive: true, force: true })
})

test('迁移：钥匙不进 配置.json，只进 .env', () => {
  const 根 = 造场()
  迁移配置({ 根 })
  const 配文 = readFileSync(join(根, '配置.json'), 'utf8')
  assert.equal(配文.includes(假钥匙), false, '配置.json 里不能有明文钥匙')
  const 环文 = readFileSync(join(根, '.env'), 'utf8')
  assert.ok(环文.includes(假钥匙), '钥匙得搬到 .env')
  assert.ok(环文.includes('DEEPSEEK_API_KEY'), '默认接口用 DEEPSEEK_API_KEY')
  rmSync(根, { recursive: true, force: true })
})

test('迁移后读接口清单：形状跟以前一样（钥匙还在）', () => {
  const 根 = 造场()
  迁移配置({ 根 })
  const 配 = 读模型配置(根)
  assert.equal(配.接口们.length, 1)
  assert.equal(配.接口们[0].名, 'deepseek')
  assert.equal(配.接口们[0].钥匙, 假钥匙, '钥匙要从 .env 取回来')
  assert.equal(配.默认, 'deepseek')
  assert.deepEqual(配.用途, { 主对话: 'deepseek' })
  rmSync(根, { recursive: true, force: true })
})

test('迁移是幂等的：跑第二遍什么都不做', () => {
  const 根 = 造场()
  迁移配置({ 根 })
  const 二次 = 迁移配置({ 根 })
  assert.equal(二次.迁移了, false)
  assert.equal(归档名们(根).length, 2, '不该重复归档')
  rmSync(根, { recursive: true, force: true })
})

test('.env 里已经有钥匙：不覆盖（那是运行时的真相）', () => {
  const 根 = 造场({ env内容: 'DEEPSEEK_API_KEY=sk-用户自己填的那把\n' })
  迁移配置({ 根 })
  const 环文 = readFileSync(join(根, '.env'), 'utf8')
  assert.ok(环文.includes('sk-用户自己填的那把'), '.env 里的钥匙不能被覆盖')
  assert.equal(环文.includes(假钥匙), false, '旧钥匙不该硬塞进去')
  rmSync(根, { recursive: true, force: true })
})

test('写接口清单：进 配置.json，钥匙同步进 .env', () => {
  const 根 = 造场({ env内容: '' })
  const 旧钥匙 = process.env.DEEPSEEK_API_KEY
  try {
    const 成 = 写模型配置(根, {
      接口们: [{ 名: 'deepseek', 地址: 'https://api.deepseek.com/v1', 模型: 'deepseek-flash', 钥匙: 假钥匙 }],
      默认: 'deepseek',
      用途: { 主对话: 'deepseek' },
    })
    assert.equal(成, true)
    const 配文 = readFileSync(join(根, '配置.json'), 'utf8')
    assert.equal(配文.includes(假钥匙), false, '配置.json 里不能有明文钥匙')
    assert.ok(配文.includes('DEEPSEEK_API_KEY'), '清单里要留变量名')
    assert.ok(readFileSync(join(根, '.env'), 'utf8').includes(假钥匙), '钥匙要进 .env')
  } finally {
    if (旧钥匙 === undefined) delete process.env.DEEPSEEK_API_KEY
    else process.env.DEEPSEEK_API_KEY = 旧钥匙
    rmSync(根, { recursive: true, force: true })
  }
})
