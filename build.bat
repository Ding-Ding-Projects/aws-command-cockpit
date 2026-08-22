@echo off
setlocal EnableDelayedExpansion
set "SILENT="
if /i "%1"=="/s" set SILENT=1
if /i "%1"=="--silent" set SILENT=1
if defined SILENT (if "%SILENT%"=="1" set SILENT=1) else set SILENT=

echo === AWS Command Cockpit Build ===

where node >nul 2>&1
if %errorlevel% neq 0 (
    echo Node.js not found. Installing via winget...
    winget install OpenJS.NodeJS.LTS --accept-package-agreements --accept-source-agreements
    if !errorlevel! neq 0 (
        echo ERROR: Failed to install Node.js
        exit /b 1
    )
)

npm install --ignore-scripts
if !errorlevel! neq 0 (
    echo npm install failed
    exit /b 1
)

node node_modules/electron/install.js
if not exist node_modules\electron\dist\electron.exe (
    echo Electron binary missing after install script
    exit /b 1
)
echo Electron binary ready.

npm run build
if !errorlevel! neq 0 (
    echo TypeScript build failed
    exit /b 1
)

echo Build complete.
if not defined SILENT (
    echo Run the app now? [Y/N]
    choice /c YN /n
    if errorlevel 2 goto :eof
)
start "" node_modules\electron\dist\electron.exe .