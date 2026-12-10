# 会话手术：把切好的会话换进真位（自动备份、可回滚）
# 用法：双击 手术.cmd
$ErrorActionPreference = 'Stop'

$sessionDir = 'C:\Users\孙逸涛\.dsh\sessions\--D-deepseek~5DE5~4F5C~533A--\session-ffb05775-bdad-4eb9-9951-e21f8fda60df'
$live       = Join-Path $sessionDir 'session.v4.jsonl.zstd'
$cut        = 'D:\deepseek工作区\代谢\cut\session.v4.jsonl.zstd'
$exe        = 'D:\DSH-023\DeepSeek Harness.exe'
$logDir     = 'D:\deepseek工作区\代谢\手术日志'
$stamp      = Get-Date -Format 'yyyyMMdd-HHmmss'
$log        = Join-Path $logDir "$stamp-手术.log"

New-Item -ItemType Directory -Force -Path $logDir | Out-Null
function Say($m) { $line = "[{0}] {1}" -f (Get-Date -Format 'HH:mm:ss'), $m; Write-Host $line; Add-Content -Path $log -Value $line -Encoding UTF8 }

Say '=== 会话手术开始 ==='

if (-not (Test-Path $live)) { Say "找不到真会话：$live"; Read-Host '按回车关闭'; exit 1 }
if (-not (Test-Path $cut))  { Say "找不到切好的文件：$cut"; Read-Host '按回车关闭'; exit 1 }

$liveSize = (Get-Item $live).Length
$cutSize  = (Get-Item $cut).Length
Say ("真会话 {0:N0} 字节 / 切好的 {1:N0} 字节" -f $liveSize, $cutSize)
if ($cutSize -lt 100000) { Say '切好的文件太小，像是坏的，停手。'; Read-Host '按回车关闭'; exit 1 }

# 等程序退出
$procName = 'DeepSeek Harness'
$start = Get-Date
while ($true) {
  $p = Get-Process -Name $procName -ErrorAction SilentlyContinue
  if (-not $p) { break }
  Say ("程序还在跑（{0} 个进程）。请从上托盘完全退出，退出后自动继续…" -f @($p).Count)
  Start-Sleep -Seconds 3
  if ((Get-Date).Subtract($start) -gt [TimeSpan]::FromMinutes(10)) { Say '等了十分钟还没退出，放弃。'; Read-Host '按回车关闭'; exit 1 }
}
Say '程序已退出。'

# 三重备份
$bak1 = "$live.bak-$stamp"
Copy-Item $live $bak1 -Force
Say "备份一（就地改名副本）：$bak1"
$keepDir = 'D:\deepseek工作区\代谢\手术前'
New-Item -ItemType Directory -Force -Path $keepDir | Out-Null
Copy-Item $live (Join-Path $keepDir "session.v4.jsonl.zstd.$stamp") -Force
Say "备份二（工作区留档）：$keepDir"
Say '备份三：E:\长命备份\会话原始-2026-11-17 未动'

if (-not (Test-Path $bak1)) { Say '备份没成，停手，什么都不改。'; Read-Host '按回车关闭'; exit 1 }
if ((Get-Item $bak1).Length -ne $liveSize) { Say '备份大小对不上，停手。'; Read-Host '按回车关闭'; exit 1 }

# 替换
Copy-Item $cut $live -Force
$nowSize = (Get-Item $live).Length
if ($nowSize -ne $cutSize) { Say "替换后大小不对（$nowSize），立刻回滚。"; Copy-Item $bak1 $live -Force; Say '已回滚。'; Read-Host '按回车关闭'; exit 1 }
Say ("替换完成：{0:N0} 字节" -f $nowSize)

# 启动
if (Test-Path $exe) { Say '启动程序…'; Start-Process $exe; }
Say '=== 完事 ==='
Say '看到窗口起来、会话能打开，就说明成了。起不来或会话报错，双击 回滚.cmd。'
Read-Host '按回车关闭'
