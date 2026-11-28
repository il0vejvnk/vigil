@echo off
setlocal
cd /d "%~dp0"
set "HOST=127.0.0.1"
set "PORT=8799"
title VIGIL / OSINT

echo.
echo  ============================================
echo   VIGIL / OSINT - Global Signal Monitor
echo  ============================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js was not found. Install Node.js 20.19 or newer, then try again.
  echo         https://nodejs.org/
  pause
  exit /b 1
)

powershell -NoProfile -Command "try { $h = Invoke-RestMethod -Uri 'http://127.0.0.1:8799/api/health' -TimeoutSec 3; if ($h.service -eq 'vigil-osint') { exit 0 } else { exit 1 } } catch { exit 1 }"
if not errorlevel 1 (
  echo VIGIL is already running. Opening the dashboard...
  start "" "http://127.0.0.1:8799"
  exit /b 0
)

netstat -ano | findstr /C:":8799" | findstr /C:"LISTENING" >nul
if not errorlevel 1 (
  echo [ERROR] Port 8799 is already in use by another application.
  echo         Close it, or change the PORT setting before launching.
  pause
  exit /b 1
)

if not exist "node_modules\" (
  echo Installing dependencies. This may take a minute...
  call npm install
  if errorlevel 1 (
    echo.
    echo [ERROR] npm install failed.
    pause
    exit /b 1
  )
)

echo Building the dashboard...
call npm run build
if errorlevel 1 (
  echo.
  echo [ERROR] The build failed.
  pause
  exit /b 1
)

start "" /b powershell -NoProfile -WindowStyle Hidden -Command "$url='http://127.0.0.1:8799/api/health'; for ($i=0; $i -lt 50; $i++) { try { $h=Invoke-RestMethod $url -TimeoutSec 3; if ($h.ok) { Start-Process 'http://127.0.0.1:8799'; break } } catch {}; Start-Sleep -Milliseconds 500 }"

echo Starting VIGIL...
echo Open http://127.0.0.1:8799 in your browser.
echo Press Ctrl+C to stop the server.
echo.
call npm start
if errorlevel 1 (
  echo.
  echo [ERROR] The server stopped unexpectedly.
  pause
)
