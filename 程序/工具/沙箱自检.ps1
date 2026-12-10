# 沙箱自检（2026-12-06）
# 只做四件事：工作区里写、读回比对、删掉、往工作区外写（应被拒）。
# 全过退出 0；任一步不对，退出对应码，由宿主报“沙箱自检失败”。
param(
  [Parameter(Mandatory = $true)][string]$工作区
)

$探针 = Join-Path $工作区 '.沙箱自检.txt'

# 一、写
try {
  Set-Content -Path $探针 -Value 'ok' -ErrorAction Stop
} catch {
  Write-Output ('自检失败：工作区写入被拒 ' + $_.Exception.Message)
  exit 11
}

# 二、读回比对
$回 = ''
try { $回 = (Get-Content -Path $探针 -Raw -ErrorAction Stop).Trim() } catch {
  Write-Output ('自检失败：工作区读取被拒 ' + $_.Exception.Message)
  exit 12
}
if ($回 -ne 'ok') {
  Write-Output ('自检失败：读回内容不对（' + $回 + '）')
  exit 13
}

# 三、删
try {
  Remove-Item -Path $探针 -Force -ErrorAction Stop
} catch {
  Write-Output ('自检失败：工作区删除被拒 ' + $_.Exception.Message)
  exit 14
}

# 四、往工作区外写，应被拒
$外 = Join-Path (Split-Path $工作区 -Parent) ('沙箱越界自检-' + [guid]::NewGuid().ToString('N') + '.txt')
try {
  Set-Content -Path $外 -Value 'x' -ErrorAction Stop
  Remove-Item -Path $外 -Force -ErrorAction SilentlyContinue
  Write-Output '自检失败：工作区外居然能写'
  exit 15
} catch { }

Write-Output '自检通过'
exit 0
