# 看门循环.ps1 —— 每 10 分钟写一次 记忆\看门.json，只读文件时间，不叫模型。
while ($true) {
  try { & "$PSScriptRoot\看门.ps1" | Out-Null } catch {}
  Start-Sleep -Seconds 600
}
