param([switch]$CheckOnly)
# BOM 自检 2.0 —— 只治「数据文件」，不碰脚本。
# 规矩：
#   数据文件（.json/.jsonl/.yml/.yaml）必须无 BOM，否则 Node 一读就炸。
#   脚本文件（.ps1）必须带 BOM，否则 PowerShell 5.1 认不出中文，会乱码。
$ErrorActionPreference = 'Stop'
$stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$log = Join-Path ([Environment]::GetFolderPath('Desktop')) "BOM自检-$stamp.log"
$roots = @(
  (Join-Path $env:USERPROFILE '.dsh'),
  'D:\deepseek工作区'
)
$skip = '\\node_modules\\|\\sessions\\|\\storages\\|\\logs?\\|\\_tmp|\\_tmp_xiaomi\\|\\\.dsh-vision-router\\'
$fixed = @()
$checked = 0
foreach ($root in $roots) {
  if (-not (Test-Path $root)) { continue }
  $files = Get-ChildItem -Path $root -Recurse -File -Include *.json,*.jsonl,*.yml,*.yaml -ErrorAction SilentlyContinue |
    Where-Object { $_.FullName -notmatch $skip -and $_.Length -lt 20MB }
  foreach ($f in $files) {
    $checked++
    $bytes = [System.IO.File]::ReadAllBytes($f.FullName)
    if ($bytes.Length -ge 3 -and $bytes[0] -eq 0xEF -and $bytes[1] -eq 0xBB -and $bytes[2] -eq 0xBF) {
      $fixed += $f.FullName
      if (-not $CheckOnly) {
        Copy-Item $f.FullName ($f.FullName + '.bak-bom-' + $stamp) -Force
        $text = [System.Text.Encoding]::UTF8.GetString($bytes, 3, $bytes.Length - 3)
        [System.IO.File]::WriteAllText($f.FullName, $text, (New-Object System.Text.UTF8Encoding($false)))
      }
    }
  }
}
$lines = @()
$lines += "BOM 自检 " + (Get-Date -Format 'yyyy-MM-dd HH:mm:ss')
$lines += "扫了 $checked 个数据文件（.dsh 配置 + 工作区）"
if ($fixed.Count -eq 0) { $lines += "干净：没有发现 BOM。" }
else {
  $verb = if ($CheckOnly) { '发现（这次没改）：' } else { '已去掉并备份：' }
  $lines += "$verb $($fixed.Count) 个"
  foreach ($p in $fixed) { $lines += "  $p" }
}
if (-not $CheckOnly) { $lines += ""; $lines += "脚本文件（.ps1）没动——它们需要 BOM 才能显示中文。" }
$lines | ForEach-Object { Write-Host $_ }
try { [System.IO.File]::WriteAllText($log, ($lines -join "`r`n"), (New-Object System.Text.UTF8Encoding($false))) } catch {}
Write-Host ""
Write-Host "日志：$log"
Read-Host "按回车关闭"