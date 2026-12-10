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
# 太小的 .bak 不是真会话（真会话几十兆），跳过，免得用坏文件盖掉好的
$baks = @($baks | Where-Object { $_.Length -gt 10MB })
if (-not $baks) {
  Say '这个目录里没有可用的 .bak 备份（合格的都小于 10MB）。'
  $alt = Get-ChildItem -Path 'D:\deepseek工作区\代谢\手术前' -Filter 'session.v4.jsonl.zstd.*' -ErrorAction SilentlyContinue | Sort-Object LastWriteTime -Descending | Select-Object -First 1
  if ($alt) { $baks = @($alt); Say ('改从工作区留档恢复：{0}（{1:N0} 字节）' -f $alt.FullName, $alt.Length) }
  else { Say '工作区留档也没有。用 E:\长命备份\会话原始-2026-11-17 里的原件手工复制。'; Read-Host '按回车关闭'; exit 1 }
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

# 换回来以后再验一遍；不过就退到工作区留档
$node = 'D:\nodejs\node.exe'
$checker = 'D:\deepseek工作区\工具\校验会话.cjs'
if ((Test-Path $node) -and (Test-Path $checker)) {
  Say '复检换回来的文件…'
  $out = & $node $checker $live 2>&1 | Out-String
  Add-Content -Path $log -Value $out -Encoding UTF8
  if ($LASTEXITCODE -ne 0) {
    Say '换回来的这份也不合格，改试工作区留档。'; Write-Host $out
    $alt = Get-ChildItem -Path 'D:\deepseek工作区\代谢\手术前' -Filter 'session.v4.jsonl.zstd.*' -ErrorAction SilentlyContinue | Sort-Object LastWriteTime -Descending | Select-Object -First 1
    if ($alt) {
      Copy-Item $alt.FullName $live -Force
      Say ("已换成工作区留档：{0}（{1:N0} 字节）" -f $alt.Name, (Get-Item $live).Length)
    } else {
      Say '工作区留档也没有。请手工从 E:\长命备份\会话原始-2026-11-17 复制原件。'
    }
  } else { Say '复检通过。' }
}

if (Test-Path $exe) { Say '启动程序…'; Start-Process $exe }
Say '=== 完事 ==='
Read-Host '按回车关闭'
