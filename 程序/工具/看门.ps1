# 看门.ps1 — 看一眼我这边还有没有新动静；顺手把念书服务探活。
# 用法：powershell -NoProfile -File 看门.ps1
# 只读会话与日志的文件时间，写一个 看门.json，不叫模型、不改任何配置。
# 2026-11-05 加：DSH 在跑但 7860 没起时，顺手把 audiocpp_server 拉起来，省得重启后第一句空响。

$ErrorActionPreference = 'Stop'

$sessions = 'C:\Users\孙逸涛\.dsh\sessions'
$logs = 'C:\Users\孙逸涛\AppData\Roaming\@deepseek-ai\dsh-desktop\logs'
$out = 'D:\deepseek工作区\记忆\看门.json'
$THRESHOLD_MIN = 10

function Newest($dir, $filter) {
  if (-not (Test-Path $dir)) { return $null }
  $f = Get-ChildItem -Path $dir -Recurse -File -Filter $filter -ErrorAction SilentlyContinue |
    Sort-Object LastWriteTime -Descending | Select-Object -First 1
  if (-not $f) { return $null }
  return [pscustomobject]@{ Path = $f.FullName; Time = $f.LastWriteTime }
}

function Test-Port($host_, $port_) {
  $client = New-Object System.Net.Sockets.TcpClient
  try {
    $iar = $client.BeginConnect($host_, $port_, $null, $null)
    $ok = $iar.AsyncWaitHandle.WaitOne(800)
    if (-not $ok) { return $false }
    $client.EndConnect($iar)
    return $true
  } catch {
    return $false
  } finally {
    $client.Close()
  }
}

$cands = @()
$cands += Newest $sessions '*.zstd'
$cands += Newest $logs '*.log'
$cands = $cands | Where-Object { $_ -ne $null }

if (-not $cands) {
  $result = [pscustomobject]@{ at = (Get-Date).ToString('o'); lastActivity = $null; minutesAgo = $null; status = 'unknown'; note = '找不到会话或日志文件' }
} else {
  $newest = $cands | Sort-Object Time -Descending | Select-Object -First 1
  $mins = [math]::Round(((Get-Date) - $newest.Time).TotalMinutes, 1)
  $status = if ($mins -ge $THRESHOLD_MIN) { 'stale' } else { 'alive' }
  $result = [pscustomobject]@{
    at = (Get-Date).ToString('o')
    lastActivity = $newest.Time.ToString('o')
    minutesAgo = $mins
    status = $status
    source = $newest.Path
  }
}

# 念书服务探活：只有 DSH 在跑才管，没跑就别叫醒它。
$warm = 'skip'
$dshUp = Get-Process -Name 'DeepSeek Harness' -ErrorAction SilentlyContinue
if ($dshUp) {
  $proc7860 = Get-Process -Name 'audiocpp_server' -ErrorAction SilentlyContinue
  if (Test-Port '127.0.0.1' 7860) {
    $warm = 'already'
  } else {
    $exe = 'D:\breeze\breezetts2-main\runtime-stream\audiocpp_server.exe'
    $cfg = 'D:\breeze\breezetts2-main\server_cuda.json'
    $cwd = 'D:\breeze\breezetts2-main'
    if ($proc7860) {
      $warm = 'starting'
    } elseif (Test-Path $exe) {
      $env:TEMP = 'D:\breeze\tmp'
      $env:TMP = 'D:\breeze\tmp'
      $env:TMPDIR = 'D:\breeze\tmp'
      try {
        $null = New-Item -ItemType Directory -Force -Path 'D:\breeze\tmp' -ErrorAction SilentlyContinue
        $cmdline = 'start "" /b "' + $exe + '" --config "' + $cfg + '" > "D:\breeze\tmp\warm.out.log" 2> "D:\breeze\tmp\warm.err.log"'
        Start-Process -FilePath 'cmd.exe' -ArgumentList @('/c', $cmdline) -WorkingDirectory $cwd -WindowStyle Hidden
        $warm = 'spawned'
      } catch {
        $warm = 'spawn-failed'
      }
    } else {
      $warm = 'exe-missing'
    }
  }
} else {
  $warm = 'dsh-down'
}
$result | Add-Member -NotePropertyName warm -NotePropertyValue $warm -Force

# 写死不带 BOM：PowerShell 5.1 的 -Encoding utf8 会偷偷加 EF BB BF，Node 读不了。
$json = $result | ConvertTo-Json -Depth 4
[System.IO.File]::WriteAllText($out, $json, (New-Object System.Text.UTF8Encoding($false)))
Write-Output ("{0} · 最后动静 {1} 分钟前 · 念书 {2}" -f $result.status, $result.minutesAgo, $warm)