// 内容路由（2026-12-25 · M1）：/artifact 报种类、/file 白名单与 Range。
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, writeFileSync, mkdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Writable } from 'node:stream'
import { execFileSync, spawnSync } from 'node:child_process'
import { 注册内容 } from '../../小宿主/宿主/路由/内容.js'

function 造({ 转文本 } = {}) {
  const 根 = mkdtempSync(join(tmpdir(), '内容路由-'))
  const 篮 = join(根, '工作篮')
  mkdirSync(join(篮, '附件'), { recursive: true })
  const 表们 = []
  const 表 = { 登记: (路, 处理) => 表们.push([路, 处理]) }
  注册内容(表, {
    位置: { 允许根: 根 },
    工作篮: 篮,
    取根: () => ({ 文档: { 转文本: 转文本 ?? (() => ({ ok: true, 文本: '第一页文字' })) } }),
  })
  return {
    根,
    篮,
    找: (路) => 表们.find(([p]) => p === 路)?.[1] ?? null,
    写: (名, 内容) => writeFileSync(join(根, 名), 内容),
    清: () => rmSync(根, { recursive: true, force: true }),
  }
}

function 桩响应() {
  const 收 = { 码: 0, 头: {}, 块们: [] }
  const res = new Writable({ write(c, e, cb) { 收.块们.push(Buffer.from(c)); cb() } })
  res.writeHead = (码, 头 = {}) => { 收.码 = 码; 收.头 = 头 }
  res.取 = () => ({ 码: 收.码, 头: 收.头, 体: Buffer.concat(收.块们).toString('utf8') })
  res.收 = 收
  return res
}

async function 请求(处, 路径, { 头 = {}, 方法 = 'GET' } = {}) {
  const res = 桩响应()
  await 处({ method: 方法, headers: 头 }, res, { searchParams: new URLSearchParams('path=' + encodeURIComponent(路径)) })
  if (!res.writableEnded) await new Promise((好) => res.on('finish', 好))
  return res.取()
}

const 假 = { pdf: '%PDF-1.4', docx: 'x', xlsx: 'x', pptx: 'x', mp4: 'x', mp3: 'x', wav: 'x', ogg: 'x', png: 'x', doc: 'x', zip: 'x' }

function 备齐(场) {
  for (const [尾, 头] of Object.entries(假)) 场.写('样例.' + 尾, 头)
  场.写('说.md', '# 标题')
  场.写('页.html', '<h1>页</h1>')
  场.写('数.json', '{"a":1}')
  场.写('纯.txt', '纯文本')
}

test('/artifact：每种扩展名报对种（图片/pdf/docx/xlsx/pptx/音视频/二进制/文本）', async () => {
  const 场 = 造()
  try {
    备齐(场)
    const 处 = 场.找('/artifact')
    assert.ok(处 !== null, '要有 /artifact')
    const 望 = {
      '样例.png': ['image'],
      '样例.pdf': ['pdf'],
      '样例.docx': ['docx'],
      '样例.xlsx': ['xlsx'],
      '样例.pptx': ['pptx'],
      '样例.wav': ['audio'], '样例.mp3': ['audio'], '样例.ogg': ['audio'],
      '样例.mp4': ['video'],
      '样例.doc': ['binary'], '样例.zip': ['binary'],
      '说.md': ['markdown', '文本'],
      '页.html': ['html'],
      '数.json': ['json'],
      '纯.txt': ['text', '文本'],
    }
    for (const [名, [种]] of Object.entries(望)) {
      const 回 = await 请求(处, join(场.根, 名))
      assert.equal(回.码, 200, 名 + ' 应 200，实际 ' + 回.码 + ' ' + 回.体)
      const 体 = JSON.parse(回.体)
      assert.equal(体.ok, true, 名)
      assert.equal(体.种, 种, 名 + ' 的种应是 ' + 种)
    }
    const ppt = JSON.parse((await 请求(处, join(场.根, '样例.pptx'))).体)
    assert.equal(ppt.文本, '第一页文字')
    assert.ok(String(ppt.提示).includes('文字版'), 'pptx 要明说文字版')
    const 旧 = JSON.parse((await 请求(处, join(场.根, '样例.doc'))).体)
    assert.ok(String(旧.提示).includes('系统程序'), '老格式要提示用系统程序打开')
  } finally { 场.清() }
})

test('/artifact：pptx 转不出文字也回 ok，带 转换错误 给界面提示', async () => {
  const 场 = 造({ 转文本: () => ({ ok: false, 错误: '转出来是空的（可能是只有图片的文档）' }) })
  try {
    场.写('空.pptx', 'x')
    const 体 = JSON.parse((await 请求(场.找('/artifact'), join(场.根, '空.pptx'))).体)
    assert.equal(体.ok, true)
    assert.equal(体.种, 'pptx')
    assert.equal(体.文本, '')
    assert.ok(体.转换错误.includes('转出来是空的'))
  } finally { 场.清() }
})

test('/artifact：越界与找不到都要拦；旧路 /preview 还能用', async () => {
  const 场 = 造()
  try {
    场.写('a.txt', '内容')
    const 越 = JSON.parse((await 请求(场.找('/artifact'), 'C:\\Windows\\win.ini')).体)
    assert.equal(越.ok, false)
    const 缺 = JSON.parse((await 请求(场.找('/artifact'), join(场.根, '没有.txt'))).体)
    assert.equal(缺.ok, false)
    assert.ok(场.找('/preview') !== null, '旧 /preview 路由保留')
    const 旧 = JSON.parse((await 请求(场.找('/preview'), join(场.根, 'a.txt'))).体)
    assert.equal(旧.ok, true)
    assert.equal(旧.种, 'text')
  } finally { 场.清() }
})

test('/file：允许根内只放行可预览二进制；文本、配置仍然读不到', async () => {
  const 场 = 造()
  try {
    备齐(场)
    场.写('.env', 'KEY=秘密')
    const 处 = 场.找('/file')
    assert.ok(处 !== null, '要有 /file')
    const 混 = await 请求(处, join(场.根, '纯.txt'))
    assert.equal(混.码, 404, '文本文件不给流')
    const 敏 = await 请求(处, join(场.根, '.env'))
    assert.equal(敏.码, 404, '.env 不给流')
    const 图 = await 请求(处, join(场.根, '样例.png'))
    assert.equal(图.码, 200)
    assert.equal(图.头['content-type'], 'image/png')
    const 文 = await 请求(处, join(场.根, '样例.pdf'))
    assert.equal(文.码, 200)
    assert.equal(文.头['content-type'], 'application/pdf')
    assert.equal(文.体, '%PDF-1.4')
    const 表 = await 请求(处, join(场.根, '样例.xlsx'))
    assert.ok(表.头['content-type'].includes('spreadsheetml'), 'xlsx 类型要对')
    const 音 = await 请求(处, join(场.根, '样例.mp3'))
    assert.equal(音.头['content-type'], 'audio/mpeg')
  } finally { 场.清() }
})

test('/file：Range 请求回 206 与对应片段（音视频能拖进度）', async () => {
  const 场 = 造()
  try {
    场.写('片.wav', '0123456789')
    const 处 = 场.找('/file')
    const 中 = await 请求(处, join(场.根, '片.wav'), { 头: { range: 'bytes=2-5' } })
    assert.equal(中.码, 206)
    assert.equal(中.头['content-range'], 'bytes 2-5/10')
    assert.equal(中.头['content-length'], 4)
    assert.equal(中.体, '2345')
    const 尾 = await 请求(处, join(场.根, '片.wav'), { 头: { range: 'bytes=8-' } })
    assert.equal(尾.码, 206)
    assert.equal(尾.体, '89')
    const 坏 = await 请求(处, join(场.根, '片.wav'), { 头: { range: 'bytes=99-100' } })
    assert.equal(坏.码, 416)
    assert.equal(坏.头['content-range'], 'bytes */10')
  } finally { 场.清() }
})

async function 请求参(处, 参们) {
  const res = 桩响应()
  await 处({ method: 'GET', headers: {} }, res, { searchParams: new URLSearchParams(参们) })
  if (!res.writableEnded) await new Promise((好) => res.on('finish', 好))
  return res.取()
}

const 有git = spawnSync('git', ['--version'], { encoding: 'utf8' }).status === 0

test('/diff：git diff 单文件 / 整仓 / 未跟踪新文件；基准与路径越界要拦', { skip: !有git }, async () => {
  const 场 = 造()
  try {
    const git = (...参) => execFileSync('git', 参, { cwd: 场.根, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
    git('init')
    git('config', 'user.email', 't@example.com')
    git('config', 'user.name', 't')
    场.写('改.txt', '第一行\n第二行\n')
    git('add', '.')
    git('commit', '-m', 'init')
    场.写('改.txt', '第一行\n改过的第二行\n第三行\n')
    场.写('新.txt', '新的一行\n新的二行\n')
    const 处 = 场.找('/diff')
    assert.ok(处 !== null, '要有 /diff')

    const 单 = JSON.parse((await 请求参(处, { path: join(场.根, '改.txt'), base: 'HEAD' })).体)
    assert.equal(单.ok, true)
    assert.equal(单.名, '改.txt')
    assert.equal(单.基准, 'HEAD')
    assert.ok(单.补丁.includes('-第二行'), '要含删掉的行')
    assert.ok(单.补丁.includes('+改过的第二行'), '要含新写上的行')
    assert.ok(单.补丁.includes('+第三行'), '新增的行也要有')
    assert.equal(单.加, 2)
    assert.equal(单.减, 1)

    const 整仓 = JSON.parse((await 请求参(处, { base: 'HEAD' })).体)
    assert.equal(整仓.ok, true)
    assert.ok(整仓.补丁.includes('改过的第二行'), '不指定 path 看整仓改动')

    const 新 = JSON.parse((await 请求参(处, { path: join(场.根, '新.txt'), base: 'HEAD' })).体)
    assert.equal(新.ok, true)
    assert.ok(新.补丁.includes('+新的一行'), '未跟踪新文件按全部新增给')
    assert.equal(新.加, 2)
    assert.equal(新.减, 0)

    const 区 = JSON.parse((await 请求参(处, { path: join(场.根, '改.txt'), base: '工作区' })).体)
    assert.equal(区.ok, true)
    assert.ok(区.补丁.includes('+改过的第二行'))

    const 坏基 = JSON.parse((await 请求参(处, { path: join(场.根, '改.txt'), base: '--output=C:\\x' })).体)
    assert.equal(坏基.ok, false, '怪基准要拦')
    const 越 = JSON.parse((await 请求参(处, { path: 'C:\\Windows\\win.ini', base: 'HEAD' })).体)
    assert.equal(越.ok, false, '允许根外要拦')

    const 场2 = 造()
    try {
      场2.写('单独.txt', 'x')
      const 无仓 = JSON.parse((await 请求参(场2.找('/diff'), { path: join(场2.根, '单独.txt'), base: 'HEAD' })).体)
      assert.equal(无仓.ok, false)
      assert.ok(String(无仓.错误).includes('git 仓库'), '不在仓库里要明说')
    } finally { 场2.清() }
  } finally { 场.清() }
})

test('/diff：两版文本对比（旧/新），相同与缺参', { skip: !有git }, async () => {
  const 场 = 造()
  try {
    场.写('旧版.txt', 'a\nb\nc\n')
    场.写('新版.txt', 'a\nB\nc\nd\n')
    场.写('一样.txt', 'a\nb\nc\n')
    const 处 = 场.找('/diff')
    const 比 = JSON.parse((await 请求参(处, { 旧: join(场.根, '旧版.txt'), 新: join(场.根, '新版.txt') })).体)
    assert.equal(比.ok, true)
    assert.equal(比.基准, '两版')
    assert.equal(比.名, '旧版.txt → 新版.txt')
    assert.ok(比.补丁.includes('--- a/旧版.txt'), '头换成了干净文件名')
    assert.ok(比.补丁.includes('+++ b/新版.txt'))
    assert.ok(比.补丁.includes('-b') && 比.补丁.includes('+B') && 比.补丁.includes('+d'))
    assert.equal(比.加, 2)
    assert.equal(比.减, 1)

    const 同 = JSON.parse((await 请求参(处, { 旧: join(场.根, '旧版.txt'), 新: join(场.根, '一样.txt') })).体)
    assert.equal(同.ok, true)
    assert.equal(同.补丁, '')
    assert.equal(同.加, 0)
    assert.equal(同.减, 0)

    const 缺 = JSON.parse((await 请求参(处, { 旧: join(场.根, '旧版.txt') })).体)
    assert.equal(缺.ok, false)
  } finally { 场.清() }
})
