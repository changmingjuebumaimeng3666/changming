@echo off
setlocal
cd /d "%~dp0"
REM 长命桌面壳启动器（2026-12-24 收进库）：Electron 依赖装在 桌面壳\node_modules
REM 这台机器 Chromium 沙箱会崩（0x80000003），需要 --no-sandbox。
set "ELECTRON=%~dp0node_modules\electron\dist\electron.exe"
if not exist "%ELECTRON%" (
  echo 没找到 Electron：%ELECTRON%
  echo 先在 桌面壳 目录执行 npm install。
  pause
  exit /b 1
)
start "" "%ELECTRON%" . --no-sandbox --disable-gpu-sandbox
