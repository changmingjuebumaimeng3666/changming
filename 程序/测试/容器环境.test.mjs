// 容器环境白名单测试（2026-12-24）
// 背景：内核 readEnv() 把 小宿主/.env 读进 process.env，之前容器/受限令牌子进程直接继承，
// 模型钥匙（DEEPSEEK_API_KEY 等）就漏进了「离网、不可信」的容器。
import test from 'node:test'
import assert from 'node:assert/strict'
import { 容器环境 } from '../插件/隔离档.js'

test('容器环境：密钥类环境变量一个都不带', () => {
  const 旧 = {
    DEEPSEEK_API_KEY: process.env.DEEPSEEK_API_KEY,
    CUSTOM_TTS_API_KEY: process.env.CUSTOM_TTS_API_KEY,
    DEEPSEEK_BASE_URL: process.env.DEEPSEEK_BASE_URL,
  }
  process.env.DEEPSEEK_API_KEY = 'sk-test-secret'
  process.env.CUSTOM_TTS_API_KEY = 'tts-secret'
  process.env.DEEPSEEK_BASE_URL = 'https://api.example.com'
  try {
    const env = 容器环境({ DSH_PROBE_WORK: 'D:/w' }, 'D:/box')
    assert.equal(env.DEEPSEEK_API_KEY, undefined, '模型钥匙不该进容器')
    assert.equal(env.CUSTOM_TTS_API_KEY, undefined, '语音钥匙不该进容器')
    assert.equal(env.DEEPSEEK_BASE_URL, undefined)
    assert.ok(!Object.keys(env).some((k) => /KEY|TOKEN|SECRET|PASSWORD|CREDENTIAL/i.test(k)))
    // 额外传进来的探针变量要保留；用户目录/临时目录指到容器自己的根
    assert.equal(env.DSH_PROBE_WORK, 'D:/w')
    assert.equal(env.TEMP, 'D:/box')
    assert.equal(env.TMP, 'D:/box')
    assert.equal(env.USERPROFILE, 'D:/box')
    assert.equal(env.LOCALAPPDATA, 'D:/box')
    assert.equal(env.APPDATA, 'D:/box')
  } finally {
    for (const [k, v] of Object.entries(旧)) {
      if (v === undefined) delete process.env[k]
      else process.env[k] = v
    }
  }
})

test('容器环境：只留白名单里的系统键', () => {
  const 允许 = new Set(['SystemRoot', 'windir', 'SystemDrive', 'ComSpec', 'PATHEXT', 'NUMBER_OF_PROCESSORS', 'PROCESSOR_ARCHITECTURE', 'OS'])
  const env = 容器环境({}, 'D:/box')
  const 系统键 = Object.keys(env).filter((k) => !['USERPROFILE', 'LOCALAPPDATA', 'APPDATA', 'TEMP', 'TMP'].includes(k))
  for (const k of 系统键) assert.ok(允许.has(k), '不在白名单里的变量不该带：' + k)
})
