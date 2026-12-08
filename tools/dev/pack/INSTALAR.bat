@echo off
setlocal
title Instalador - Shark Lab
set "SRC=%~dp0app"
set "DIR=%LOCALAPPDATA%\CriadorDePaginas"
set "VER=33.2.1"
if not exist "%SRC%\main.js" (echo Extraia o zip inteiro antes de executar este arquivo. & pause & exit /b 1)
echo.
echo === Instalando Shark Lab ===
if not exist "%DIR%\electron\electron.exe" (
  mkdir "%DIR%" 2>nul
  echo Baixando o Electron ^(uma unica vez, cerca de 100 MB^)...
  curl.exe -L --fail -o "%DIR%\electron.zip" "https://github.com/electron/electron/releases/download/v%VER%/electron-v%VER%-win32-x64.zip"
  if errorlevel 1 (echo Falha no download. Verifique a internet e tente de novo. & pause & exit /b 1)
  echo Extraindo...
  powershell -NoProfile -Command "Expand-Archive -Force '%DIR%\electron.zip' '%DIR%\electron'"
  del "%DIR%\electron.zip"
)
echo Copiando o programa...
xcopy "%SRC%" "%DIR%\electron\resources\app\" /E /I /Y /Q >nul
echo Criando atalho na area de trabalho...
powershell -NoProfile -Command "$d=[Environment]::GetFolderPath('Desktop');Remove-Item ($d+'\Criador de Paginas.lnk') -ErrorAction SilentlyContinue;$s=(New-Object -ComObject WScript.Shell).CreateShortcut($d+'\Shark Lab.lnk');$s.TargetPath='%DIR%\electron\electron.exe';$s.WorkingDirectory='%DIR%\electron';$s.IconLocation='%DIR%\electron\resources\app\shark2.ico';$s.Save()"
ie4uinit.exe -show >nul 2>&1
echo.
echo Pronto! Abra pelo atalho "Shark Lab" na area de trabalho.
start "" "%DIR%\electron\electron.exe"
pause
