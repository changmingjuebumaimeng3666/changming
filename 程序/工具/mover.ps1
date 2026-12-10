# 把宿主从 E:\新建文件夹 搬到 D:\DSH-023
# 用法：先完全退出 DeepSeek Harness（托盘右键退出），再双击 搬家宿主.cmd
$ErrorActionPreference = 'Stop'
$log = 'D:\deepseek工作区\记忆\宿主搬家.log'
function Say($m) { $t = (Get-Date).ToString('yyyy-MM-dd HH:mm:ss'); "$t  $m" | Tee-Object -FilePath $log -Append }

$src = 'E:\新建文件夹'
$dst = 'D:\DSH-023'
$old = 'D:\DSH-022'
$exeName = 'DeepSeek Harness.exe'

Say '=== 开始 ==='

$procs = Get-Process -Name 'DeepSeek Harness' -ErrorAction SilentlyContinue
if ($procs) {
  Say "还有 $($procs.Count) 个宿主进程在跑，先退出再跑我。已中止。"
  Read-Host '按回车关闭'
  exit 1
}

if (-not (Test-Path (Join-Path $src $exeName))) { Say "源目录没有 exe：$src"; Read-Host '按回车关闭'; exit 1 }
if (Test-Path $dst) { Say "目标已存在：$dst，我不动它。"; Read-Host '按回车关闭'; exit 1 }

Say "复制 $src -> $dst（可能要一两分钟）"
New-Item -ItemType Directory -Path $dst -Force | Out-Null
robocopy $src $dst /E /NFL /NDL /NJH /NJS /R:1 /W:1 | Out-Null
$code = $LASTEXITCODE
Say "robocopy 退出码 $code（0-7 都算成功）"
if ($code -ge 8) { Say '复制失败，源目录我没动，可以重跑。'; Read-Host '按回车关闭'; exit 1 }

$newExe = Join-Path $dst $exeName
if (-not (Test-Path $newExe)) { Say '复制完没找到新 exe，先停。'; Read-Host '按回车关闭'; exit 1 }
Say "新 exe 到位：$newExe"

# 桌面快捷方式：删旧的、建新的
$ws = New-Object -ComObject WScript.Shell
$desktop = [Environment]::GetFolderPath('Desktop')
Get-ChildItem $desktop -Filter '*.lnk' | Where-Object { $_.Name -like '*DeepSeek Harness*' } | ForEach-Object {
  Remove-Item $_.FullName -Force
  Say "删掉旧快捷方式 $($_.Name)"
}
$lnk = Join-Path $desktop 'DeepSeek Harness.lnk'
$sc = $ws.CreateShortcut($lnk)
$sc.TargetPath = $newExe
$sc.WorkingDirectory = $dst
$sc.IconLocation = $newExe
$sc.Save()
Say "新建快捷方式 $lnk"

# 旧版改名收起来（不删）
if (Test-Path $old) {
  $oldBak = 'D:\DSH-022-旧版-OFF'
  if (-not (Test-Path $oldBak)) {
    Rename-Item -Path $old -NewName 'DSH-022-旧版-OFF' -ErrorAction SilentlyContinue
    if (Test-Path $oldBak) { Say "旧版已改名：$oldBak（先留着，稳了再删）" } else { Say "旧版改名失败，先留着不动。" }
  } else { Say "旧版已经改名过了：$oldBak" }
}

Say '=== 完事，启动新宿主 ==='
Start-Process -FilePath $newExe -WorkingDirectory $dst
Say '已拉起。确认能用之后，E:\新建文件夹 和 D:\DSH-022-旧版-OFF 都可以删。'
Read-Host '按回车关闭'
