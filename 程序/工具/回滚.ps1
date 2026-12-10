# 会话回滚：把最新的 .bak 换回去（手术出事时用）
$ErrorActionPreference = 'Stop'

$sessionDir = 'C:\Users\孙逸涛\.dsh\sessions\--D-deepseek~5DE5~4F5C~533A--\session-ffb05775-bdad-4eb9-9951-e21f8fda60df'
$live       = Join-Path $sessionDir 'session.v4.jsonl.zstd'
$exe        = 'D:\DSH-023\DeepSeek Harness.exe'
$logDir     = 'D:\deepseek工作区\代谢\手术日志'
$stamp      = Get-Date -Format 'yyyyMMdd-HHmmss'
$log        = Join-Path $logDir "$stamp-回滚.log"

New-Item -ItemType Directory -Force -Path $logDir | Out-Null
function Say($m) { $line = "[{0}] {1}" -f (Get-Date -Format 'HH:mm:ss'), $m; Write-Host $line; Add-Content -Path $log -Value $line -Encoding UTF8 }

Say '=== 会话回滚开始 ==='

$baks = Get-ChildItem -Path $sessionDir -Filter 'session.v4.jsonl.zstd.bak-*' -ErrorAction SilentlyContinue | Sort-Object LastWriteTime -Descending
if (-not $baks) {
  Say '这个目录里没有 .bak 备份。'
  Say '改从工作区留档恢复：D:\deepseek工作区\代谢\手术前\'
  Read-Host '按回车关闭'; exit 1
}
$bak = $baks[0]
Say ("用最新备份：{0}（{1:N0} 字节）" -f $bak.Name, $bak.Length)

$procName = 'DeepSeek Harness'
$start = Get-Date
while ($true) {
  $p = Get-Process -Name $procName -ErrorAction SilentlyContinue
  if (-not $p) { break }
  Say ("程序还在跑（{0} 个进程）。请完全退出，退出后自动继续…" -f @($p).Count)
  Start-Sleep -Seconds 3
  if ((Get-Date).Subtract($start) -gt [TimeSpan]::FromMinutes(10)) { Say '等太久，放弃。'; Read-Host '按回车关闭'; exit 1 }
}
Say '程序已退出。'

# 先把现在这份坏文件留个底，再换回去
$bad = "$live.broken-$stamp"
if (Test-Path $live) { Copy-Item $live $bad -Force; Say "现在的文件已另存：$bad" }

Copy-Item $bak.FullName $live -Force
Say ("已换回：{0:N0} 字节" -f (Get-Item $live).Length)

if (Test-Path $exe) { Say '启动程序…'; Start-Process $exe }
Say '=== 完事 ==='
Read-Host '按回车关闭'
