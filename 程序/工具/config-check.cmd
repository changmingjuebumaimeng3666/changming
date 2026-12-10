@echo off
chcp 65001 >nul
title DSH 配置体检
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0config-check.ps1"
echo.
pause
