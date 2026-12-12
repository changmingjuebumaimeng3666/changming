@echo off
chcp 65001 >nul
rem 构建启动器（2026-12-12 重写）：编译 + 完整性设回 Medium + 打印两边的更新时间。
rem 为什么要脚本：手工 csc 编容易忘设完整性，源码和二进制会漂（复审 P1/P0 就是这个）。
rem 以前写死源码/产物路径；现在全从脚本位置推。
rem 完整性必须设回 Medium：启动器自己被贴 Low，建容器进程一律报 5（房本第 6 条）。
setlocal
set "HERE=%~dp0"
set "CSC=%SystemRoot%\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
if not exist "%CSC%" ( echo [错] 找不到 csc：%CSC% & exit /b 1 )

call :build 启动器-容器
if errorlevel 1 exit /b 1
call :build 启动器-沙箱
exit /b %ERRORLEVEL%

:build
set "SRC=%HERE%%~1.cs"
set "OUT=%HERE%%~1.exe"
if not exist "%SRC%" ( echo [错] 找不到源码：%SRC% & exit /b 1 )
echo === 编译 %~1 ===
"%CSC%" /nologo /out:"%OUT%" "%SRC%"
if errorlevel 1 ( echo [错] 编译失败，%~1 的二进制没动 & exit /b 1 )
echo === 完整性设回 Medium ===
icacls "%OUT%" /setintegritylevel Medium
if errorlevel 1 ( echo [错] 设完整性失败，%~1 会起不来 & exit /b 1 )
for %%F in ("%SRC%") do echo 源码   : %%~tF
for %%F in ("%OUT%") do echo 二进制 : %%~tF
exit /b 0
