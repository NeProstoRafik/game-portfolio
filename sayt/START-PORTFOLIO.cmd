@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is required for local preview.
  echo Install Node.js from nodejs.org, or upload the site to your hosting.
  pause
  exit /b 1
)
node "%~dp0preview.mjs" --open
if errorlevel 1 pause
