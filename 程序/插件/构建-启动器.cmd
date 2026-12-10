@echo off
rem 构建启动器-容器（2026-12-10）：编译 + 完整性设回 Medium + 打印两边的更新时间
rem 为什么要脚本：手工 csc 编容易忘设完整性，源码和二进制会漂（复审 P1/P0 就是这个）。
setlocal
set CSC=C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe
set SRC=E:\长命\程序\插件\启动器-容器.cs
set OUT=E:\长命\程序\插件\启动器-容器.exe

if not exist "%CSC%" ( echo [错] 找不到 csc：%CSC% & pause & exit /b 1 )
if not exist "%SRC%" ( echo [错] 找不到源码：%SRC% & pause & exit /b 1 )

echo === 编译 ===
"%CSC%" /nologo /out:"%OUT%" "%SRC%"
if errorlevel 1 ( echo [错] 编译失败，二进制没动 & pause & exit /b 1 )

echo === 完整性设回 Medium ===
icacls "%OUT%" /setintegritylevel Medium
if errorlevel 1 ( echo [错] 设完整性失败，容器会起不来 & pause & exit /b 1 )

echo === 校验 ===
for %%F in ("%SRC%") do echo 源码 : %%~tF
for %%F in ("%OUT%") do echo 二进制: %%~tF
echo 完成。若源码比二进制新，说明还没编。
pause