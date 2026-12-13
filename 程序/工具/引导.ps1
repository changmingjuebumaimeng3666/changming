# 引导.ps1（2026-12-13）——这台机器的一次性准备，要管理员权限。
#
# 做三件事：
#   1. 插件专用 node 副本：工作篮\插件运行时\插件node.exe
#      防火墙只挡这一个 exe。没有它，受限令牌档就会退回宿主自己的 node，
#      禁网当场失效，而且没有人会知道。
#   2. 防火墙规则 changming-plugin-block：出站阻止，只挡上面那个副本。
#   3. 容器档案 Changming.Box9：AppContainer 档案，普通权限建不出来。
#
# 规矩：幂等。已经有的不重复弄，跑第二遍不出事。
# 除了同名防火墙规则会重建（规则里的路径可能变了），别的只建不删。

$ErrorActionPreference = 'Continue'
[Console]::OutputEncoding = [Text.Encoding]::UTF8

$Root = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$运行时 = Join-Path $Root '工作篮\插件运行时'
$副本 = Join-Path $运行时 '插件node.exe'
$规则名 = 'changming-plugin-block'
$包名 = 'Changming.Box9'
$启动器 = Join-Path $Root '程序\插件\启动器-容器.exe'

function 说($文) { Write-Host $文 }
function 记($文) { Write-Host ('  ' + $文) }

# --- 0. 得是管理员 -------------------------------------------------
$是管理员 = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
if (-not $是管理员) {
  说 '[停] 这一步要管理员权限。右键「引导.cmd」→「以管理员身份运行」。'
  exit 1
}
说 '[引导] 管理员权限，有。'

# --- 1. 插件专用 node 副本 ------------------------------------------
if (-not (Test-Path $运行时)) { New-Item -ItemType Directory -Path $运行时 -Force | Out-Null }
if (Test-Path $副本) {
  说 '[1/3] 插件专用 node 副本：已在（不重复复制）'
} else {
  $源 = Join-Path $运行时 'node.exe'
  if (-not (Test-Path $源)) { $源 = Join-Path $Root 'nodejs\node.exe' }
  if (-not (Test-Path $源)) { $源 = (Get-Command node -ErrorAction SilentlyContinue).Source }
  if ([string]::IsNullOrEmpty($源) -or -not (Test-Path $源)) {
    说 '    [错] 找不到 node.exe。这一步得先有 node。'
  } else {
    Copy-Item $源 $副本 -Force
    说 ('[1/3] 插件专用 node 副本：已复制 ' + $源)
    记 ('→ ' + $副本)
  }
}

# --- 2. 防火墙规则 -------------------------------------------------
try {
  $旧 = Get-NetFirewallRule -DisplayName $规则名 -ErrorAction SilentlyContinue
  if ($旧) { $旧 | Remove-NetFirewallRule -ErrorAction SilentlyContinue; 记 '删掉同名旧规则（规则里路径可能变了，重建一份）' }
  if (-not (Test-Path $副本)) {
    说 '    [错] 插件专用 node 副本不在，防火墙没有可挡的程序——先解决第 1 步。'
  } else {
    New-NetFirewallRule -DisplayName $规则名 -Direction Outbound -Program $副本 -Action Block -Profile Domain,Private,Public -Description '长命：挡住外来插件的出站连接' | Out-Null
    说 ('[2/3] 防火墙规则 ' + $规则名 + '：已建（出站阻止，只挡那个副本）')
  }
} catch {
  说 ('    [错] 防火墙规则没建成：' + $_.Exception.Message)
}

# --- 3. 容器档案 ---------------------------------------------------
if (-not (Test-Path $启动器)) {
  说 ('[3/3] 容器档案：启动器-容器.exe 不在。先跑「程序\工具\构建-启动器.cmd」把三个 exe 编出来，再跑回这个引导。')
} else {
  $旧目录 = Join-Path $env:LOCALAPPDATA ('Packages\' + $包名)
  if (-not (Test-Path $旧目录)) { New-Item -ItemType Directory -Path $旧目录 -Force | Out-Null }
  $出 = & $启动器 --sid 2>&1
  if ($LASTEXITCODE -eq 0) {
    说 ('[3/3] 容器档案 ' + $包名 + '：建好了（' + (($出 | Select-Object -First 1) -join '') + '）')
  } else {
    说 ('[3/3] 容器档案没建成：' + (($出) -join ' '))
    记 '普通权限建不出来是正常的；这里已经是管理员了，还失败就是别的毛病。'
  }
  $本机 = Join-Path $旧目录 'LocalState'
  if (-not (Test-Path $本机)) { New-Item -ItemType Directory -Path $本机 -Force | Out-Null; 记 ('LocalState 建好：' + $本机) }
}

# --- 报告 -----------------------------------------------------------
$报告 = [ordered]@{}
$报告.时候 = (Get-Date).ToString('yyyy-MM-dd HH:mm:ss')
$报告.副本 = $副本
$报告.副本在 = (Test-Path $副本)
try {
  $r = Get-NetFirewallRule -DisplayName $规则名 -ErrorAction SilentlyContinue | Select-Object -First 1
  $报告.规则 = if ($r) { [string]$r.Enabled + '/' + [string]$r.Direction + '/' + [string]$r.Action } else { '没有' }
} catch { $报告.规则 = '查不到' }
$报告.档案 = (Test-Path (Join-Path $env:LOCALAPPDATA ('Packages\' + $包名)))
try {
  $日志 = Join-Path $Root 'logs'
  if (-not (Test-Path $日志)) { New-Item -ItemType Directory -Path $日志 -Force | Out-Null }
  $报告 | ConvertTo-Json | Set-Content -Path (Join-Path $日志 '引导报告.json') -Encoding UTF8
} catch { }

说 ''
说 '[完] 三件事都过了一遍。关掉这个窗口就行。'
exit 0
