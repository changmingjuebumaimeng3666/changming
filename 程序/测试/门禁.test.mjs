// 门禁的回归测试（2026-12-11）
// 测的是「这个请求是不是本机页面上发来的」，不是加密，也不是登录。
import test from 'node:test'
import assert from 'node:assert/strict'
import { 查门禁, 认主机们 } from '../../小宿主/宿主/门禁.js'

const 口 = 8123

function 请求(headers) {
  return { headers }
}

test('认主机们：本机三个名字都带端口', () => {
  assert.deepEqual(认主机们(口), ['127.0.0.1:8123', 'localhost:8123', '[::1]:8123'])
})

test('门禁：Host 是本机就放行', () => {
  assert.equal(查门禁(请求({ host: '127.0.0.1:8123' }), 口), null)
  assert.equal(查门禁(请求({ host: 'localhost:8123' }), 口), null)
})

test('门禁：Host 写成外站要挡（DNS 重绑定）', () => {
  const 判 = 查门禁(请求({ host: 'evil.example.com' }), 口)
  assert.equal(typeof 判, 'string')
  assert.ok(判.includes('Host'))
})

test('门禁：没带 Host 也挡', () => {
  assert.equal(typeof 查门禁(请求({}), 口), 'string')
})

test('门禁：Origin 是外站要挡（别的网页打过来）', () => {
  const 判 = 查门禁(请求({ host: '127.0.0.1:8123', origin: 'http://evil.example.com' }), 口)
  assert.equal(typeof 判, 'string')
  assert.ok(判.includes('Origin'))
})

test('门禁：Origin 是本机页面就放行', () => {
  assert.equal(查门禁(请求({ host: '127.0.0.1:8123', origin: 'http://127.0.0.1:8123' }), 口), null)
  assert.equal(查门禁(请求({ host: 'localhost:8123', origin: 'http://localhost:8123' }), 口), null)
})

test('门禁：没有 Origin 的（curl、脚本、自测）放行', () => {
  assert.equal(查门禁(请求({ host: '127.0.0.1:8123' }), 口), null)
})

test('门禁：端口对不上也算外站', () => {
  assert.equal(typeof 查门禁(请求({ host: '127.0.0.1:5199' }), 口), 'string')
})
