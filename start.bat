@echo off
setlocal
cd /d "%~dp0"

rem 1) Paketlenmis surum varsa onu kullan
if exist "dist\win-unpacked\Mini Todo.exe" (
  start "" "dist\win-unpacked\Mini Todo.exe" %*
  exit /b 0
)

rem 2) Yoksa Electron ile calistir
if exist "node_modules\electron\dist\electron.exe" (
  start "" "node_modules\electron\dist\electron.exe" "%~dp0" %*
  exit /b 0
)

echo Electron bulunamadi. Once: npm install
exit /b 1
