# 恢复（2026-12-13）
#
# 干什么：从备份包里把东西放回去。规矩有两条：
#   1. 恢复前先给现有的东西拍一张快照（恢复前-<时间>.zip），出事能退回去；
#   2. 默认不覆盖已有文件——要覆盖得显式加 -覆盖。
#
# 用法：
#   powershell -File 恢复.ps1                 用 备份\ 里最新的一份，恢复到长命根
#   powershell -File 恢复.ps1 -包 <路径.zip>    指定备份包
#   powershell -File 恢复.ps1 -到 <目录>        恢复到别的目录（演练用）
#   powershell -File 恢复.ps1 -覆盖             覆盖已有文件
param(
  [string]$包 = '',
  [string]$到 = '',
  [switch]$覆盖
)
$ErrorActionPreference = 'Stop'
if ($到 -eq '') { $到 = Split-Path (Split-Path $PSScriptRoot -Parent) -Parent }
if ($包 -eq '') {
  $目录 = Join-Path $到 '备份'
  $最新 = Get-ChildItem -Path $目录 -Filter '长命备份-*.zip' -File -ErrorAction SilentlyContinue |
    Sort-Object LastWriteTime -Descending | Select-Object -First 1
  if ($null -eq $最新) { Write-Output '没有可恢复的备份'; exit 2 }
  $包 = $最新.FullName
}
if (-not (Test-Path $包)) { Write-Output ('找不到备份包: ' + $包); exit 3 }
Add-Type -AssemblyName System.IO.Compression.FileSystem

# 1) 恢复前快照：目标里已经有东西，先存一份
$要保 = @()
foreach ($相 in @('家\记忆\茅房', '小宿主\sessions')) {
  $源 = Join-Path $到 $相
  if (Test-Path $源) { $要保 += $源 }
}
if ($要保.Count -gt 0) {
  $暂存 = Join-Path ([System.IO.Path]::GetTempPath()) ('长命-快照-' + (Get-Date -Format 'yyyyMMdd-HHmmssfff'))
  New-Item -ItemType Directory -Force -Path $暂存 | Out-Null
  try {
    foreach ($源 in $要保) {
      $名 = Split-Path $源 -Leaf
      Copy-Item -Path $源 -Destination (Join-Path $暂存 $名) -Recurse -Force
    }
    $快照名 = '恢复前-' + (Get-Date -Format 'yyyyMMdd-HHmmssfff') + '.zip'
    $快照 = Join-Path (Split-Path $包 -Parent) $快照名
    [System.IO.Compression.ZipFile]::CreateFromDirectory($暂存, $快照)
    Write-Output ('恢复前快照: ' + $快照)
  } finally {
    try { Remove-Item -Path $暂存 -Recurse -Force -ErrorAction SilentlyContinue } catch { }
  }
}

# 2) 解到暂存，再逐个搬过去
$暂存 = Join-Path ([System.IO.Path]::GetTempPath()) ('长命-恢复-' + (Get-Date -Format 'yyyyMMdd-HHmmssfff'))
New-Item -ItemType Directory -Force -Path $暂存 | Out-Null
try {
  [System.IO.Compression.ZipFile]::ExtractToDirectory($包, $暂存)
  $搬 = 0; $跳过 = 0
  Get-ChildItem -Path $暂存 -Recurse -File | ForEach-Object {
    $相对 = $_.FullName.Substring($暂存.Length).TrimStart('\')
    $落 = Join-Path $到 $相对
    if ((Test-Path $落) -and (-not $覆盖)) { $跳过 += 1; return }
    $父 = Split-Path $落 -Parent
    if (-not (Test-Path $父)) { New-Item -ItemType Directory -Force -Path $父 | Out-Null }
    Copy-Item -Path $_.FullName -Destination $落 -Force
    $搬 += 1
  }
  Write-Output ('恢复完成: 搬回 ' + $搬 + ' 个文件，跳过 ' + $跳过 + ' 个（已存在）')
  Write-Output ('目标: ' + $到)
} finally {
  try { Remove-Item -Path $暂存 -Recurse -Force -ErrorAction SilentlyContinue } catch { }
}