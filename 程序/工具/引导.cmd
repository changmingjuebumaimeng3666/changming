@echo off
chcp 65001 >nul
rem 引导.cmd（2026-12-13）——这台机器的一次性准备，要管理员权限。
rem 做三件事：插件专用 node 副本、防火墙规则 changming-plugin-block、容器档案 Changming.Box9。
rem 幂等：已经有的不重复弄，跑第二遍不出事。
setlocal
set "HERE=%~dp0"
set "PS1=%HERE%引导.ps1"
if not exist "%PS1%" ( echo [错] 找不到引导脚本：%PS1% & exit /b 1 )
fltmc >nul 2>&1
if errorlevel 1 (
  echo 这一步要管理员权限。我提权再跑一次，会弹一个授权框，点「是」。
  powershell -NoProfile -ExecutionPolicy Bypass -Command "Start-Process -FilePath '%~f0' -Verb RunAs"
  exit /b 0
)
powershell -NoProfile -ExecutionPolicy Bypass -File "%PS1%"
if errorlevel 1 ( echo. & echo [停] 引导没跑成 & exit /b 1 )
echo.
echo [完] 引导完了，关掉这个窗口就行。
if not defined CI pause
