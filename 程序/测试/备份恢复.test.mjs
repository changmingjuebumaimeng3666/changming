// 备份与恢复测试（2026-12-13）
//
// 规矩：只在系统临时目录里造假家，真家一个字节都不碰。
// 测四件事：备得出来、恢复得回去、不含钥匙时真的不含、恢复前会拍快照。
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, readdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, dirname, resolve } from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const 工具 = resolve(dirname(fileURLToPath(import.meta.url)), '..', '工具')
const 备份ps1 = join(工具, '备份.ps1')
const 恢复ps1 = join(工具, '恢复.ps1')

/** 找一个能用的 PowerShell（pwsh 优先，powershell 5.1 兜底）。 */
function 找壳() {
  for (const 名 of ['pwsh', 'powershell']) {
    const r = spawnSync(名, ['-NoProfile', '-Command', 'echo ok'], { encoding: 'utf8', timeout: 20000 })
    if (r.status === 0) return 名
  }
  return null
}
const 壳 = 找壳()
const 跳 = 壳 === null ? '机器上没有 PowerShell' : false

function 跑(脚本, 参数们) {
  const r = spawnSync(壳, ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', 脚本, ...参数们], { encoding: 'utf8', timeout: 240000 })
  return { 码: r.status, 出: String(r.stdout ?? ''), 错: String(r.stderr ?? '') }
}

/** 造一个假家：记忆、会话、配置、钥匙，外加一块不该被备份的大目录。 */
function 造假家(根) {
  const 茅房 = join(根, '家', '记忆', '茅房', '2026-12-13')
  mkdirSync(茅房, { recursive: true })
  writeFileSync(join(茅房, 'a.jsonl'), '{"内容":"这一条不能丢"}\n', 'utf8')
  mkdirSync(join(根, '家', '记忆', '人格'), { recursive: true })
  writeFileSync(join(根, '家', '记忆', '人格', '我.md'), '# 我\n', 'utf8')
  mkdirSync(join(根, '家', '记忆', '代谢日志'), { recursive: true })
  writeFileSync(join(根, '家', '记忆', '代谢日志', '模型.bin'), '重'.repeat(500), 'utf8')
  mkdirSync(join(根, '小宿主', 'sessions'), { recursive: true })
  writeFileSync(join(root_会话(根), 's.jsonl'), '{"历史":"在的"}\n', 'utf8')
  writeFileSync(join(根, '小宿主', '配置.json'), '{"端口":1234}\n', 'utf8')
  writeFileSync(join(根, '小宿主', '.env'), 'DEEPSEEK_API_KEY=真钥匙\n', 'utf8')
  writeFileSync(join(根, '小宿主', '模型.json'), '{"接口":[{"key":"另一个钥匙"}]}\n', 'utf8')
}
function root_会话(根) { return join(根, '小宿主', 'sessions') }

test('备份 → 恢复：记忆、会话、配置、钥匙原样回来', { skip: 跳 }, () => {
  const 根 = mkdtempSync(join(tmpdir(), '长命-备份测试-'))
  const 演练 = mkdtempSync(join(tmpdir(), '长命-恢复演练-'))
  try {
    造假家(根)
    const 包目录 = join(根, '备份')
    const b = 跑(备份ps1, ['-根', 根, '-到', 包目录])
    assert.equal(b.码, 0, '备份失败：' + b.出 + b.错)
    const 包们 = readdirSync(包目录).filter((x) => x.endsWith('.zip'))
    assert.equal(包们.length, 1, '备份目录里应有且只有一个 zip：' + 包们.join('、'))
    const 包 = join(包目录, 包们[0])
    const r = 跑(恢复ps1, ['-包', 包, '-到', 演练])
    assert.equal(r.码, 0, '恢复失败：' + r.出 + r.错)
    assert.ok(existsSync(join(演练, '家', '记忆', '茅房', '2026-12-13', 'a.jsonl')), '茅房没恢复出来')
    assert.equal(readFileSync(join(演练, '家', '记忆', '茅房', '2026-12-13', 'a.jsonl'), 'utf8'), '{"内容":"这一条不能丢"}\n', '茅房内容不对')
    assert.ok(existsSync(join(演练, '家', '记忆', '人格', '我.md')), '人格没恢复出来')
    assert.ok(existsSync(join(演练, '小宿主', 'sessions', 's.jsonl')), '会话账本没恢复出来')
    assert.equal(readFileSync(join(演练, '小宿主', '配置.json'), 'utf8'), '{"端口":1234}\n', '配置内容不对')
    assert.ok(existsSync(join(演练, '小宿主', '.env')), '钥匙没进包')
    assert.ok(existsSync(join(演练, '小宿主', '模型.json')), '模型配置没进包')
    assert.ok(!existsSync(join(演练, '家', '记忆', '代谢日志')), '模型权重不该进包')
  } finally {
    rmSync(根, { recursive: true, force: true })
    rmSync(演练, { recursive: true, force: true })
  }
})

test('-不含钥匙：包里不能有 .env 和 模型.json', { skip: 跳 }, () => {
  const 根 = mkdtempSync(join(tmpdir(), '长命-备份测试-'))
  const 演练 = mkdtempSync(join(tmpdir(), '长命-恢复演练-'))
  try {
    造假家(根)
    const 包目录 = join(根, '备份')
    const b = 跑(备份ps1, ['-根', 根, '-到', 包目录, '-不含钥匙'])
    assert.equal(b.码, 0, '备份失败：' + b.出 + b.错)
    const 包们 = readdirSync(包目录).filter((x) => x.endsWith('.zip'))
    const 包 = join(包目录, 包们[0])
    const r = 跑(恢复ps1, ['-包', 包, '-到', 演练])
    assert.equal(r.码, 0, '恢复失败：' + r.出 + r.错)
    assert.ok(!existsSync(join(演练, '小宿主', '.env')), '不含钥匙时 .env 不该在包里')
    assert.ok(!existsSync(join(演练, '小宿主', '模型.json')), '不含钥匙时 模型.json 不该在包里')
    assert.ok(existsSync(join(演练, '家', '记忆', '茅房', '2026-12-13', 'a.jsonl')), '记忆还得在')
  } finally {
    rmSync(根, { recursive: true, force: true })
    rmSync(演练, { recursive: true, force: true })
  }
})

test('默认不覆盖已有文件；加 -覆盖 才盖', { skip: 跳 }, () => {
  const 根 = mkdtempSync(join(tmpdir(), '长命-备份测试-'))
  try {
    造假家(根)
    const 包目录 = join(根, '备份')
    跑(备份ps1, ['-根', 根, '-到', 包目录])
    const 包 = join(包目录, readdirSync(包目录).filter((x) => x.endsWith('.zip'))[0])
    // 把原文件改坏
    const 目标 = join(根, '家', '记忆', '茅房', '2026-12-13', 'a.jsonl')
    writeFileSync(目标, '{"内容":"被改坏了"}\n', 'utf8')
    const 不盖 = 跑(恢复ps1, ['-包', 包, '-到', 根])
    assert.equal(不盖.码, 0, '恢复失败：' + 不盖.出 + 不盖.错)
    assert.equal(readFileSync(目标, 'utf8'), '{"内容":"被改坏了"}\n', '默认不该覆盖已有文件')
    const 盖 = 跑(恢复ps1, ['-包', 包, '-到', 根, '-覆盖'])
    assert.equal(盖.码, 0, '恢复失败：' + 盖.出 + 盖.错)
    assert.equal(readFileSync(目标, 'utf8'), '{"内容":"这一条不能丢"}\n', '加了 -覆盖 就该盖回去')
  } finally {
    rmSync(根, { recursive: true, force: true })
  }
})

test('恢复前先拍快照', { skip: 跳 }, () => {
  const 根 = mkdtempSync(join(tmpdir(), '长命-备份测试-'))
  try {
    造假家(根)
    const 包目录 = join(根, '备份')
    跑(备份ps1, ['-根', 根, '-到', 包目录])
    const 包 = join(包目录, readdirSync(包目录).filter((x) => x.endsWith('.zip'))[0])
    const r = 跑(恢复ps1, ['-包', 包, '-到', 根])
    assert.equal(r.码, 0, '恢复失败：' + r.出 + r.错)
    const 快照们 = readdirSync(包目录).filter((x) => x.startsWith('恢复前-') && x.endsWith('.zip'))
    assert.equal(快照们.length, 1, '恢复前该拍一张快照：' + readdirSync(包目录).join('、'))
  } finally {
    rmSync(根, { recursive: true, force: true })
  }
})