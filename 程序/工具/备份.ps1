# 备份（2026-12-13）
#
# 干什么：把「丢了就真没了」的东西打成一个带日期的包，落到 备份\，只留最近 N 份。
#
# 备什么：
#   家\记忆\茅房        —— 核心记忆库（对话原文按天归档）
#   家\记忆\人格        —— 我是谁
#   家\记忆\其它小目录  —— 原话、关系史、信、日记、念头、痕迹……（照单全收，除了下面排除的）
#   小宿主\sessions      —— 对话账本（history）
#   小宿主\配置.json     —— 位置与开关
#   小宿主\.env          —— API key（-不含钥匙 时不带）
#   小宿主\模型.json     —— 模型配置，里面也有 key（-不含钥匙 时不带）
#
# 不备什么（太大或能再生）：
#   家\记忆\代谢日志  —— 里面是模型权重（whisper、reranker），能重新下，700MB
#   家\记忆\备份     —— 备份的备份
#   家\记忆\茅房索引  —— 向量索引，可重建
#   家\记忆\评测     —— 可再生
#
# 用法：
#   powershell -File 备份.ps1 -根 E:\长命
#   powershell -File 备份.ps1 -不含钥匙
#   powershell -File 备份.ps1 -全量
#   powershell -File 备份.ps1 -保留 3
param(
  [string]$根 = '',
  [string]$到 = '',
  [int]$保留 = 7,
  [switch]$不含钥匙,
  [switch]$全量,
  [switch]$不清理
)
$ErrorActionPreference = 'Stop'
if ($根 -eq '') { $根 = Split-Path (Split-Path $PSScriptRoot -Parent) -Parent }
if ($到 -eq '') { $到 = Join-Path $根 '备份' }
New-Item -ItemType Directory -Force -Path $到 | Out-Null

$排除 = @('代谢日志', '备份', '茅房索引', '评测', '_bak', '_tmp')
$排除全量 = @('_bak', '_tmp')

$暂存 = Join-Path ([System.IO.Path]::GetTempPath()) ('长命-备份-' + (Get-Date -Format 'yyyyMMdd-HHmmss'))
New-Item -ItemType Directory -Force -Path $暂存 | Out-Null
try {
  # 1) 家\记忆（按排除清单来）
  $记忆 = Join-Path $根 '家\记忆'
  if (Test-Path $记忆) {
    $要排除 = if ($全量) { $排除全量 } else { $排除 }
    $去处 = Join-Path $暂存 '家\记忆'
    New-Item -ItemType Directory -Force -Path $去处 | Out-Null
    Get-ChildItem -Path $记忆 -Force | Where-Object { $要排除 -notcontains $_.Name } | ForEach-Object {
      Copy-Item -Path $_.FullName -Destination (Join-Path $去处 $_.Name) -Recurse -Force
    }
  }
  # 2) 会话账本
  $会话 = Join-Path $根 '小宿主\sessions'
  if (Test-Path $会话) {
    $去处 = Join-Path $暂存 '小宿主\sessions'
    New-Item -ItemType Directory -Force -Path $去处 | Out-Null
    Copy-Item -Path (Join-Path $会话 '*') -Destination $去处 -Recurse -Force
  }
  # 3) 配置与钥匙
  $去处 = Join-Path $暂存 '小宿主'
  New-Item -ItemType Directory -Force -Path $去处 | Out-Null
  foreach ($名 in @('配置.json')) {
    $源 = Join-Path $根 ('小宿主\' + $名)
    if (Test-Path $源) { Copy-Item -Path $源 -Destination (Join-Path $去处 $名) -Force }
  }
  if (-not $不含钥匙) {
    foreach ($名 in @('.env', '模型.json')) {
      $源 = Join-Path $根 ('小宿主\' + $名)
      if (Test-Path $源) { Copy-Item -Path $源 -Destination (Join-Path $去处 $名) -Force }
    }
  }
  # 4) 打包
  Add-Type -AssemblyName System.IO.Compression.FileSystem
  $名 = '长命备份-' + (Get-Date -Format 'yyyyMMdd-HHmmss') + '.zip'
  $包 = Join-Path $到 $名
  [System.IO.Compression.ZipFile]::CreateFromDirectory($暂存, $包)
  # 5) 只留最近 N 份
  if (-not $不清理) {
    Get-ChildItem -Path $到 -Filter '长命备份-*.zip' -File -ErrorAction SilentlyContinue |
      Sort-Object LastWriteTime -Descending | Select-Object -Skip $保留 | Remove-Item -Force
  }
  $大小 = [math]::Round((Get-Item $包).Length / 1MB, 1)
  $数 = (Get-ChildItem -Path $暂存 -Recurse -File).Count
  Write-Output ('备份完成: ' + $包)
  Write-Output ('文件数: ' + $数 + '  大小MB: ' + $大小)
  Write-Output ('含钥匙: ' + (-not $不含钥匙))
} finally {
  try { Remove-Item -Path $暂存 -Recurse -Force -ErrorAction SilentlyContinue } catch { }
}