@echo off
chcp 65001 >nulpowershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0清登录缓存.ps1" %*
echo.
pause