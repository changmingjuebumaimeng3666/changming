@echo off
rem 静态检查（2026-12-11）：只查「引用了不存在的变量」这类错（no-undef）。
rem 起因：第三方审计抓到三处未定义标识符，全被空 catch 盖住；这脚本五分钟能抓出来。
setlocal
set NODE=E:\长命\nodejs\node.exe
set ESLINT=E:\长命\小宿主\node_modules\eslint\bin\eslint.js
if not exist "%ESLINT%" ( echo [错] 没装 eslint。在 E:\长命\小宿主 跑：npm i -D eslint@9 & pause & exit /b 1 )
cd /d E:\长命
"%NODE%" "%ESLINT%" --no-config-lookup -c eslint.config.mjs 程序 小宿主
if errorlevel 1 ( echo. & echo [有错] 上面列的都要修，别让 catch 把它吞了 & pause & exit /b 1 )
echo. & echo [干净] 没有未定义标识符
pause