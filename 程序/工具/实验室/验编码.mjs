import { spawn } from 'node:child_process'
import { readFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
const 地盘 = 'E:\\长命\\工作篮'
mkdirSync(join(地盘,'.临时'), { recursive: true })
const 出 = join(地盘, '.临时', 'enc-out.txt')
const 错 = join(地盘, '.临时', 'enc-err.txt')
const 带编码 = '$OutputEncoding=[Text.Encoding]::UTF8;[Console]::OutputEncoding=[Text.Encoding]::UTF8;' + "Write-Output '中文测试：长命与工作篮'; (Get-Location).Path"
const 子 = spawn('pwsh', ['-NoProfile','-NonInteractive','-Command', 带编码], { cwd: 地盘, stdio: ['ignore', 'pipe', 'pipe'] })
let 出文 = '', 错文 = ''
子.stdout.on('data', d => 出文 += d)
子.stderr.on('data', d => 错文 += d)
子.on('exit', c => { console.log('退出码 ' + c); console.log('输出：' + 出文.trim()); if (错文.trim()) console.log('错误：' + 错文.trim()) })