@echo off
setlocal
title Instalador - Shark Lab
set "SRC=%~dp0app"
set "DIR=%LOCALAPPDATA%\CriadorDePaginas"
set "APP=%DIR%\electron\resources\app"
set "VER=33.2.1"
if not exist "%SRC%\main.js" (echo Extraia o zip inteiro antes de executar este arquivo. & pause & exit /b 1)
set "NV="
if exist "%SRC%\versao.txt" set /p NV=<"%SRC%\versao.txt"
echo.
echo === Instalando Shark Lab %NV% ===
echo Fechando o Shark Lab, se estiver aberto...
powershell -NoProfile -Command "$e=$env:DIR+'\electron\electron.exe'; function g { Get-Process electron -ErrorAction SilentlyContinue | Where-Object { $_.Path -eq $e } }; if (g) { g | ForEach-Object { [void]$_.CloseMainWindow() }; for ($i=0; $i -lt 16 -and (g); $i++) { Start-Sleep -Milliseconds 500 }; g | Stop-Process -Force -ErrorAction SilentlyContinue; Start-Sleep 1 }"
if not exist "%DIR%\electron\electron.exe" (
  mkdir "%DIR%" 2>nul
  echo Baixando o Electron ^(uma unica vez, cerca de 100 MB^)...
  curl.exe -L --fail -o "%DIR%\electron.zip" "https://github.com/electron/electron/releases/download/v%VER%/electron-v%VER%-win32-x64.zip"
  if errorlevel 1 (echo Falha no download. Verifique a internet e tente de novo. & pause & exit /b 1)
  echo Extraindo...
  powershell -NoProfile -Command "Expand-Archive -Force ($env:DIR+'\electron.zip') ($env:DIR+'\electron')"
  del "%DIR%\electron.zip"
)
echo Copiando o programa...
xcopy "%SRC%" "%APP%\" /E /I /Y /Q /R >nul
if errorlevel 1 goto falhou
echo Conferindo...
for %%F in (index.html main.js kraken.js preload.js versao.txt) do (
  fc /b "%SRC%\%%F" "%APP%\%%F" >nul 2>&1
  if errorlevel 1 goto falhou
)
echo Criando atalho na area de trabalho...
powershell -NoProfile -Command "$d=[Environment]::GetFolderPath('Desktop');$b=$env:DIR+'\electron';Remove-Item ($d+'\Criador de Paginas.lnk') -ErrorAction SilentlyContinue;$s=(New-Object -ComObject WScript.Shell).CreateShortcut($d+'\Shark Lab.lnk');$s.TargetPath=$b+'\electron.exe';$s.WorkingDirectory=$b;$s.IconLocation=$b+'\resources\app\shark2.ico';$s.Save()"
ie4uinit.exe -show >nul 2>&1
echo.
echo PRONTO! Shark Lab %NV% instalado e conferido.
start "" "%DIR%\electron\electron.exe"
pause
exit /b 0
:falhou
echo.
echo NAO ATUALIZOU: o Windows nao deixou copiar os arquivos.
echo Reinicie o computador e execute este arquivo de novo.
pause
exit /b 1
