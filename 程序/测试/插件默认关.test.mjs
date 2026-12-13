// 默认关的插件（2026-12-13）
//
// 规矩：清单里写了「默认关:true」的插件，装载器不装。
// 为什么要有：通行证那个插件等于「给模型一把能自己拆沙箱的钥匙」。
// 默认装上，文件沙箱就形同虚设——要开的人自己在插件目录里放一个 本地配置.json。
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { 装插件们 } from '../插件/加载.js'

function 造插件(目录, 名, 清单) {
  mkdirSync(join(目录, 名), { recursive: true })
  writeFileSync(join(目录, 名, 'index.js'), 'export default { apply() {} }\n', 'utf8')
  writeFileSync(join(目录, 名, '清单.json'), JSON.stringify(清单), 'utf8')
}

test('默认关的插件不装；本地配置说开才装', async () => {
  const 目录 = mkdtempSync(join(tmpdir(), '插件默认关-'))
  try {
    造插件(目录, '甲', { 名: '甲', 来源: 'self', 能力: [], 默认关: true })
    造插件(目录, '乙', { 名: '乙', 来源: 'self', 能力: [] })

    const 根 = { plugin: () => {} }
    const 一 = await 装插件们(根, 目录, () => {}, {})
    assert.deepEqual(一.装好的.map((x) => x.名), ['乙'], '默认关的甲不该装上')
    const 甲条 = (根.插件登记 ?? []).find((x) => x.名 === '甲')
    assert.ok(甲条, '面板上要看得见它（只是没开）')
    assert.equal(甲条.未启用, true, '要标出未启用')
    assert.match(String(甲条.怎么开 ?? ''), /本地配置\.json/, '要告诉人怎么开')

    // 这台机器自己开了 → 就该装上
    writeFileSync(join(目录, '甲', '本地配置.json'), JSON.stringify({ 开: true }), 'utf8')
    const 根二 = { plugin: () => {} }
    const 二 = await 装插件们(根二, 目录, () => {}, {})
    assert.deepEqual(二.装好的.map((x) => x.名).sort(), ['乙', '甲'], '本地配置说开就该装上')
  } finally { rmSync(目录, { recursive: true, force: true }) }
})
