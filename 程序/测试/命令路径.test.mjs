// 命令路径检查（2026-12-14）
// 锁三件事：
//   一、命令里的省略号 ... 不能被当成上跳（那是正常写法，不是越界）
//   二、真的 ..\xxx 照旧要被抓出来
//   三、盘符绝对路径照旧要被抓出来
import test from 'node:test'
import assert from 'node:assert/strict'

import { 找盘符路径, 找上跳 } from '../核心/命令路径.js'

test('省略号不是上跳：正常命令不该被拦', () => {
  assert.deepEqual(找上跳('echo 加载中...'), [])
  assert.deepEqual(找上跳("echo '...'"), [])
  assert.deepEqual(找上跳('Write-Output "等一会儿..."'), [])
})

test('真的上跳要被抓出来', () => {
  assert.deepEqual(找上跳('type ..\\note.txt'), ['..\\note.txt'])
  assert.deepEqual(找上跳('Get-ChildItem ..'), ['..'])
  assert.deepEqual(找上跳('cd ..\\家\\记忆\\人格'), ['..\\家\\记忆\\人格'])
})

test('夹在词里的两个点不算', () => {
  assert.deepEqual(找上跳('node s.js --a..b'), [])
  assert.deepEqual(找上跳('echo a..b'), [])
})

test('盘符绝对路径要被抓出来', () => {
  assert.deepEqual(找盘符路径('copy "C:\\Users\\x\\a.txt" E:\\data'), ['C:\\Users\\x\\a.txt', 'E:\\data'])
})
