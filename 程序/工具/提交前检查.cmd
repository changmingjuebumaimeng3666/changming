@echo off
rem 提交前检查（2026-12-11）：静态检查 + 回归/冒烟，一条命令跑完，红就别提交。
setlocal
set NODE=E:\长命\nodejs\node.exe
set ESLINT=E:\长命\小宿主\node_modules\eslint\bin\eslint.js
if not exist "%ESLINT%" ( echo [错] 没装 eslint：在 E:\长命\小宿主 跑 npm i -D eslint@9 & pause & exit /b 1 )
cd /d E:\长命
echo === 静态检查（no-undef）===
"%NODE%" "%ESLINT%" --no-config-lookup -c eslint.config.mjs 程序 小宿主
if errorlevel 1 ( echo. & echo [停] 静态检查没过，先修上面这些 & pause & exit /b 1 )
echo. & echo === 回归 + 冒烟 ===
"%NODE%" --test 程序/测试/*.test.mjs
if errorlevel 1 ( echo. & echo [停] 测试没过 & pause & exit /b 1 )
echo. & echo [全过] 静态检查干净，测试全绿
pause