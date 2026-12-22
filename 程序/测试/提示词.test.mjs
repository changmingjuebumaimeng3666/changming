// 提示词库（2026-12-22）
// 锁两件事：
//   1. 默认提示词里不能有作者的个人痕迹（名字、称呼、盘符、目录）。
//      以前那套是为「长命」一个人写的，带着「你是长命」「跟用户相处」，
//      别人 clone 下来用，蒸出来的人格就带着作者的味道。
//   2. 覆盖写、覆盖删，都得真的生效——面板上的「改」和「恢复默认」靠它。
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, existsSync, readdirSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'

import { 提示词表, 取提示词, 列提示词, 写提示词, 清提示词 } from '../核心/提示词库.js'
import { 提示词目录 } from '../核心/路径.js'

/** 归档根 = <临时>/记忆/茅房，家目录 = <临时>/记忆，提示词目录 = <临时>/记忆/提示词。 */
function 临时根() {
  const d = mkdtempSync(join(tmpdir(), '长命-提示词-'))
  mkdirSync(join(d, '记忆', '茅房'), { recursive: true })
  return join(d, '记忆', '茅房')
}

test('默认提示词一份都没有作者的个人痕迹', () => {
  const 忌 = ['长命', '老大', 'E 盘', 'D 盘', 'deepseek', '跟用户相处', '我们之间的事', '茅房', '家当目录']
  for (const [名, 项] of Object.entries(提示词表)) {
    for (const 词 of 忌) {
      assert.ok(!项.文本.includes(词), `「${名}」里不该出现「${词}」`)
    }
  }
})

test('每条提示词都有标题、说明、正文', () => {
  const 们 = Object.entries(提示词表)
  assert.ok(们.length >= 10, '提示词条数不该这么少')
  for (const [名, 项] of 们) {
    assert.ok(项.标题 !== '', `「${名}」缺标题`)
    assert.ok(项.说明 !== '', `「${名}」缺说明`)
    assert.ok(项.文本.trim() !== '', `「${名}」正文是空的`)
  }
})

test('没写过就用默认；写过就用自己的', () => {
  const root = 临时根()
  try {
    assert.equal(取提示词(root, '蒸判断'), 提示词表['蒸判断'].文本)
    写提示词(root, '蒸判断', '我自己的一套写法')
    assert.equal(取提示词(root, '蒸判断'), '我自己的一套写法')
    assert.equal(取提示词(root, '蒸关系'), 提示词表['蒸关系'].文本, '没写的那条不该受影响')
  } finally { rmSync(join(root, '..', '..'), { recursive: true, force: true }) }
})

test('恢复默认：删掉覆盖就回到内置那份', () => {
  const root = 临时根()
  try {
    写提示词(root, '蒸我', '别的写法')
    assert.equal(取提示词(root, '蒸我'), '别的写法')
    清提示词(root, '蒸我')
    assert.equal(取提示词(root, '蒸我'), 提示词表['蒸我'].文本)
  } finally { rmSync(join(root, '..', '..'), { recursive: true, force: true }) }
})

test('写之前先备份，写坏了能退', () => {
  const root = 临时根()
  try {
    写提示词(root, '蒸签名', '第一版')
    写提示词(root, '蒸签名', '第二版')
    const 备份们 = readdirSync(提示词目录(root)).filter((x) => x.startsWith('蒸签名.md.bak-'))
    assert.equal(备份们.length, 1, '应该留一份上一版')
  } finally { rmSync(join(root, '..', '..'), { recursive: true, force: true }) }
})

test('不认的提示词名要报错，别默默写坏文件', () => {
  const root = 临时根()
  try {
    assert.throws(() => 取提示词(root, '没这一条'), /没有这条提示词/)
    assert.throws(() => 写提示词(root, '没这一条', 'x'), /没有这条提示词/)
    assert.throws(() => 清提示词(root, '没这一条'), /没有这条提示词/)
    assert.throws(() => 写提示词(root, '蒸判断', '   '), /空的/)
  } finally { rmSync(join(root, '..', '..'), { recursive: true, force: true }) }
})

test('列出来的东西带着「有没有自定义」，界面靠它显示', () => {
  const root = 临时根()
  try {
    const 前 = 列提示词(root)
    assert.equal(前.length, Object.keys(提示词表).length)
    assert.ok(前.every((x) => x.有覆盖 === false))
    写提示词(root, '蒸判断', '我的')
    const 后 = 列提示词(root)
    const 那条 = 后.find((x) => x.名 === '蒸判断')
    assert.equal(那条.有覆盖, true)
    assert.equal(那条.当前, '我的')
    assert.equal(那条.默认, 提示词表['蒸判断'].文本, '默认那份得留着，好让人对照')
  } finally { rmSync(join(root, '..', '..'), { recursive: true, force: true }) }
})
