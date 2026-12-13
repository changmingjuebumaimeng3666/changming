@echo off
chcp 65001 >nul
rem 首次运行.cmd（2026-12-13）——第一次拿到这份代码的人，先跑这个。
rem 查环境、装依赖、把路径摆正、建目录、备好钥匙位，最后告诉你下一步。
setlocal
set "HERE=%~dp0"
cd /d "%HERE%..\.."
node "程序\工具\首次运行.mjs"
if errorlevel 1 ( echo. & echo [停] 上头有错，照上面的提示办 & exit /b 1 )
echo.
if not defined CI pause
