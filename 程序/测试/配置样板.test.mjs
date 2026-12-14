// 配置样板（2026-12-14）
// 锁：clone 下来没有 配置.json 时，照样板复制一份。
// 为什么要这条：配置.json 里是这台机器的路径，不该进版本库；
// 但模型接口清单必须留着——清单空着，装完是「能起不能聊」。
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, writeFileSync, existsSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'

import { 造配置 } from '../核心/配置.js'

const 样板 = {
  '_说明': '样板',
  '名字': '长命',
  '模型': 'deepseek-flash',
  '模型接口': { '接口们': [{ '名': 'deepseek' }], '默认': 'deepseek' },
}

function 临时目录() {
  const d = mkdtempSync(join(tmpdir(), '长命-配置-'))
  writeFileSync(join(d, '配置.example.json'), JSON.stringify(样板, null, 2), 'utf8')
  return d
}

test('没有 配置.json 时，照样板复制一份（模型接口清单不能空）', () => {
  const d = 临时目录()
  try {
    const { 读配置 } = 造配置(d)
    const 配 = 读配置()
    assert.equal(配.名字, '长命')
    assert.equal(配.模型接口.默认, 'deepseek', '模型接口清单不能丢')
    assert.ok(existsSync(join(d, '配置.json')), '应该生成了一份 配置.json')
  } finally { rmSync(d, { recursive: true, force: true }) }
})

test('已有 配置.json 时，不动它', () => {
  const d = 临时目录()
  try {
    writeFileSync(join(d, '配置.json'), JSON.stringify({ 名字: '我的' }), 'utf8')
    const { 读配置 } = 造配置(d)
    assert.equal(读配置().名字, '我的')
  } finally { rmSync(d, { recursive: true, force: true }) }
})
