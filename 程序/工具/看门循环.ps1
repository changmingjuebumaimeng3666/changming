# 看门循环：每分钟检查一次，保证 7870 朗读桥 与 念书服务在跑（2026-11-05 重写，原文件中文路径被编码弄坏）
$ErrorActionPreference = 'SilentlyContinue'
$tool = $PSScriptRoot
$log  = 'D:\deepseek工作区\记忆\看门循环.log'
$script:tick = 0
while ($true) {
  $script:tick = ([int]$script:tick + 1)
  if ($script:tick % 15 -eq 1) {
    $today = (Get-Date).ToString('yyyy-MM-dd')
    try { & 'D:\nodejs\node.exe' (Join-Path $tool '原话.cjs') --from $today --to $today | Out-Null } catch { Add-Content -Path $log -Value ((Get-Date).ToString('s') + ' 原话失败 ' + $_.Exception.Message) -Encoding UTF8 }
    try { & 'D:\nodejs\node.exe' (Join-Path $tool '会话索引.cjs') | Out-Null } catch { Add-Content -Path $log -Value ((Get-Date).ToString('s') + ' 会话索引失败 ' + $_.Exception.Message) -Encoding UTF8 }
    $jc = 'D:\deepseek工作区\记忆\会话体检.json'
    $need = $true
    if (Test-Path $jc) { if ((Get-Item $jc).LastWriteTime.ToString('yyyy-MM-dd') -eq $today) { $need = $false } }
    if ($need) {
      try { & 'D:\nodejs\node.exe' (Join-Path $tool '会话体检.cjs') | Out-Null } catch { Add-Content -Path $log -Value ((Get-Date).ToString('s') + ' 会话体检失败 ' + $_.Exception.Message) -Encoding UTF8 }
    }
  }
  try { & (Join-Path $tool '看门.ps1') | Out-Null } catch { Add-Content -Path $log -Value ((Get-Date).ToString('s') + ' 看门失败 ' + $_.Exception.Message) -Encoding UTF8 }
  $alive = Get-NetTCPConnection -LocalPort 7870 -State Listen
  if (-not $alive) {
    Start-Process -FilePath 'D:\nodejs\node.exe' -ArgumentList @((Join-Path $tool 'tts桥.cjs')) -WindowStyle Hidden
    Start-Sleep -Seconds 2
    $pid2 = (cmd.exe /c 'netstat -ano | findstr :7870' | Select-String 'LISTENING' | ForEach-Object { if ($_ -match '(\d+)\s*$') { $matches[1] } })
    Add-Content -Path $log -Value ((Get-Date).ToString('s') + ' 拉起朗读桥 pid=' + $pid2) -Encoding UTF8
  }
  if ((Get-Item $log).Length -gt 1MB) { Set-Content -Path $log -Value ((Get-Date).ToString('s') + ' 日志超 1MB，清空重记') -Encoding UTF8 }
  Start-Sleep -Seconds 60
}
