@echo off
setlocal
set "DIR=%~dp0"
if "%DIR:~-1%"=="\" set "DIR=%DIR:~0,-1%"

set "TARGET=%DIR%\start.bat"
if exist "%DIR%\dist\win-unpacked\Mini Todo.exe" set "TARGET=%DIR%\dist\win-unpacked\Mini Todo.exe"
set "ICON=%DIR%\assets\icon.png"

powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$ws = New-Object -ComObject WScript.Shell;" ^
  "$dir = '%DIR%'; $target = '%TARGET%'; $icon = '%ICON%';" ^
  "$desktop = [Environment]::GetFolderPath('Desktop');" ^
  "$startMenu = Join-Path ([Environment]::GetFolderPath('Programs')) 'Mini Todo.lnk';" ^
  "$desktopLnk = Join-Path $desktop 'Mini Todo.lnk';" ^
  "foreach ($p in @($startMenu, $desktopLnk)) {" ^
  "  $s = $ws.CreateShortcut($p);" ^
  "  $s.TargetPath = $target;" ^
  "  $s.WorkingDirectory = $dir;" ^
  "  $s.IconLocation = $icon;" ^
  "  $s.Description = 'Gunluk is takibi ve hatirlaticilar';" ^
  "  $s.Save();" ^
  "  Write-Host ('Kuruldu: ' + $p);" ^
  "}"

if errorlevel 1 (
  echo Kurulum basarisiz.
  exit /b 1
)
echo Tamamlandi.
