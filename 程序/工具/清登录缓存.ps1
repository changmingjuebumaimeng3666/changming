# 清登录缓存：dsh 每次启动都会往 Cookie 库里多塞一条登录凭证，攒多了会撑爆请求头，表现为启动即崩、只报登录失败。
# 这个脚本在程序没开的时候，把凭证库改名备份，下次启动自动重建。
# 用法：双击 清登录缓存.cmd（想只看不动，加 -CheckOnly）
param([switch]$CheckOnly)

$ErrorActionPreference = "Stop"
$netDir = Join-Path $env:APPDATA "@deepseek-ai\dsh-desktop\Network"
$cookie = Join-Path $netDir "Cookies"
$journal = Join-Path $netDir "Cookies-journal"

function Write-Line($s) { Write-Host $s }

Write-Line "== 清登录缓存 =="
Write-Line ""

if (-not (Test-Path $cookie)) {
  Write-Line "没找到凭证库：$cookie"
  Write-Line "可能这台机器还没登录过，或者程序换了目录。没东西要清。"
  exit 0
}

$info = Get-Item $cookie
Write-Line ("凭证库：{0} KB，最后写入 {1}" -f [math]::Round($info.Length / 1KB, 1), $info.LastWriteTime)

$procs = @()
foreach ($n in @("DeepSeek Harness", "DSH Desktop", "dsh-desktop")) {
  $procs += Get-Process -Name $n -ErrorAction SilentlyContinue
}
$procs = $procs | Sort-Object Id -Unique

if ($procs.Count -gt 0) {
  Write-Line ""
  Write-Line "程序还开着，文件被锁着，现在清不了。"
  Write-Line "先把它退干净：托盘图标右键退出，等十秒，再双击这个脚本。"
  exit 2
}

if ($CheckOnly) {
  Write-Line ""
  Write-Line "（只检查，没动它。程序没开，随时可以清。）"
  exit 0
}

$stamp = Get-Date -Format "yyyyMMdd-HHmmss"
$bak = "$cookie.bak-$stamp"
Rename-Item -Path $cookie -NewName (Split-Path $bak -Leaf)
Write-Line ""
Write-Line "已改名备份：$bak"

if (Test-Path $journal) {
  Rename-Item -Path $journal -NewName ("Cookies-journal.bak-$stamp")
  Write-Line "顺手清了日志文件。"
}

Write-Line ""
Write-Line "下次启动会自己重建一张新凭证，登录可能要重来一次，记忆和插件不受影响。"
Write-Line "要退回：把备份文件名改回 Cookies 即可。"
