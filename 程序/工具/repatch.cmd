@echo off
chcp 65001 >nul
echo Re-apply memory plugin patches (backup is automatic).
"D:\nodejs\node.exe" "D:\deepseek工作区\工具\eval\repatch.mjs" "%USERPROFILE%\.dsh\profiles\desktop\node_modules\@kenz1117\dsh-engram\lib\index.js"
if errorlevel 1 (echo FAILED - read lines above, nothing half-written.) else (echo ALL PATCHES OK - restart app to take effect.)
pause