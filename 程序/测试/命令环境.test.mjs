// 命令环境（2027-01-02）
//
// 验的是真事：模型写的命令不该看见模型钥匙。
// 病根：spawn 不给 env 就是整份继承，CreateProcessAsUser 的 lpEnvironment=0 也是整份继承，
// 而内核 readEnv() 把 小宿主/.env 读进了 process.env。
// 沙箱只挡写、不挡读、也不挡出站网络——读钥匙 + 联网 = 一条完整的外泄路径。
import test from 'node:test'
import assert from 'node:assert/strict'
import { 命令环境 } from '../核心/命令环境.js'

test('命令环境：模型钥匙不进命令', () => {
  process.env.DEEPSEEK_API_KEY = 'test-key-not-real'
  process.env.CUSTOM_TTS_API_KEY = 'test-tts-not-real'
  try {
    const 环 = 命令环境([], '')
    assert.equal(环.DEEPSEEK_API_KEY, undefined, '模型钥匙不能进命令环境')
    assert.equal(环.CUSTOM_TTS_API_KEY, undefined, '语音钥匙也不能进命令环境')
  } finally {
    delete process.env.DEEPSEEK_API_KEY
    delete process.env.CUSTOM_TTS_API_KEY
  }
})

test('命令环境：系统跑命令要的键还在', () => {
  const 环 = 命令环境([], '')
  assert.ok(typeof 环.PATH === 'string' && 环.PATH !== '', 'PATH 要在，不然 pwsh/node 起不来')
  assert.ok(typeof 环.SystemRoot === 'string' && 环.SystemRoot !== '', 'SystemRoot 要在')
  assert.ok(typeof 环.ComSpec === 'string' && 环.ComSpec !== '', 'ComSpec 要在')
})

test('命令环境：点名的键照给（配置里的「命令环境键」）', () => {
  process.env.长命测试键 = '值在这'
  try {
    const 环 = 命令环境(['长命测试键'], '')
    assert.equal(环.长命测试键, '值在这')
    const 没点名 = 命令环境([], '')
    assert.equal(没点名.长命测试键, undefined, '没点名的键不给')
  } finally {
    delete process.env.长命测试键
  }
})

test('命令环境：临时目录指到 TEMP/TMP', () => {
  const 环 = 命令环境([], 'D:\\临时区')
  assert.equal(环.TEMP, 'D:\\临时区')
  assert.equal(环.TMP, 'D:\\临时区')
})