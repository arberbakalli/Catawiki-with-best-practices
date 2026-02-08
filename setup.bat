@echo off
setlocal enabledelayedexpansion

REM ------------------------------------------------------------
REM Catawiki QA Assignment - One-command setup (Windows)
REM
REM What this script does:
REM 1) Ensures nvm-windows is installed (nvm available in PATH)
REM 2) Installs & activates Node version from .nvmrc
REM 3) Installs npm dependencies (npm ci)
REM 4) Installs Playwright browsers (Windows doesn't use --with-deps)
REM
REM Usage:
REM   setup.bat
REM ------------------------------------------------------------

echo ==> Catawiki QA Assignment setup starting...

REM 1) Check for nvm-windows
where nvm >nul 2>&1
if errorlevel 1 (
  echo.
  echo ERROR: nvm-windows is not installed or not in PATH.
  echo.
  echo Install nvm-windows:
  echo   https://github.com/coreybutler/nvm-windows/releases
  echo.
  echo Then reopen your terminal and re-run:
  echo   setup.bat
  exit /b 1
)

REM 2) Ensure .nvmrc exists
if not exist ".nvmrc" (
  echo.
  echo ERROR: .nvmrc not found. Run this script from the repository root.
  echo.
  exit /b 1
)

REM Read Node version from .nvmrc
set /p NODE_VERSION=<.nvmrc
set NODE_VERSION=%NODE_VERSION: =%

if "%NODE_VERSION%"=="" (
  echo.
  echo ERROR: .nvmrc is empty. It must contain a Node version like: 22.20.0
  echo.
  exit /b 1
)

echo ==> Installing Node.js %NODE_VERSION% via nvm
nvm install %NODE_VERSION%
if errorlevel 1 (
  echo.
  echo ERROR: Failed to install Node.js %NODE_VERSION% via nvm.
  echo.
  exit /b 1
)

echo ==> Activating Node.js %NODE_VERSION%
nvm use %NODE_VERSION%
if errorlevel 1 (
  echo.
  echo ERROR: Failed to activate Node.js %NODE_VERSION% via nvm.
  echo.
  exit /b 1
)

echo ==> Node version:
node -v
if errorlevel 1 (
  echo.
  echo ERROR: Node is not available after nvm use. Restart your terminal and try again.
  echo.
  exit /b 1
)

echo ==> npm version:
npm -v
if errorlevel 1 (
  echo.
  echo ERROR: npm is not available. Node installation may be incomplete.
  echo.
  exit /b 1
)

REM 3) Install dependencies (deterministic install)
echo ==> Installing npm dependencies (npm ci)
npm ci
if errorlevel 1 (
  echo.
  echo ERROR: npm ci failed. Try deleting node_modules and re-running setup.bat.
  echo.
  exit /b 1
)

REM 4) Install Playwright browsers
echo ==> Installing Playwright browsers
npx playwright install
if errorlevel 1 (
  echo.
  echo ERROR: Playwright install failed.
  echo.
  exit /b 1
)

echo ==> Setup complete!
echo.
echo Next steps:
echo   npm test
echo   npx playwright show-report
echo.
endlocal