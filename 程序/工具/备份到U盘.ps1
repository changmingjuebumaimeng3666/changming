# 备份当前状态：.dsh + 工作区 + DSH-023 → E 盘 → 打成一个 tar → 拷 U 盘
$ErrorActionPreference = 'Continue'
$root = 'E:\长命备份\当前状态-20261125'
$log  = 'E:\长命备份\当前状态-20261125-日志.txt'
$tar  = 'E:\长命备份\当前状态-20261125.tar'

New-Item -ItemType Directory -Force -Path $root | Out-Null
function Say($m) { $line = "[{0}] {1}" -f (Get-Date -Format 'HH:mm:ss'), $m; Write-Host $line; Add-Content -Path $log -Value $line -Encoding UTF8 }
Say "=== 开始 ==="

Say "1/3 .dsh"
robocopy 'C:\Users\孙逸涛\.dsh' "$root\.dsh" /MIR /MT:32 /NFL /NDL /NP /R:0 /W:0 /XJ /LOG+:$log | Out-Null
Say ".dsh 完成（robocopy 码 $LASTEXITCODE）"

Say "2/3 工作区"
robocopy 'D:\deepseek工作区' "$root\工作区" /MIR /MT:32 /NFL /NDL /NP /R:0 /W:0 /XJ /LOG+:$log | Out-Null
Say "工作区完成（码 $LASTEXITCODE）"

Say "3/3 DSH-023"
robocopy 'D:\DSH-023' "$root\DSH-023" /MIR /MT:32 /NFL /NDL /NP /R:0 /W:0 /XJ /LOG+:$log | Out-Null
Say "DSH-023 完成（码 $LASTEXITCODE）"

Say "打包成 tar…"
& "$env:WINDIR\system32\tar.exe" -cf $tar -C 'E:\长命备份' '当前状态-20261125'
if (Test-Path $tar) {
  $gb = [math]::Round((Get-Item $tar).Length / 1GB, 2)
  Say "tar 完成：$gb GB"
} else {
  Say "tar 没生成，停手"
  exit 1
}

Say "拷到 U 盘 F:…"
if (Test-Path 'F:\') {
  $t0 = Get-Date
  Copy-Item $tar 'F:\当前状态-20261125.tar' -Force
  $sec = [math]::Round(((Get-Date) - $t0).TotalSeconds, 0)
  $mbps = if ($sec -gt 0) { [math]::Round((Get-Item $tar).Length / 1MB / $sec, 1) } else { 0 }
  Say "拷完，用时 $sec 秒，约 $mbps MB/s"
} else {
  Say "没找到 F 盘"
}

Say "=== 完事 ==="
