@echo off
setlocal
call build.bat /s
if %errorlevel% neq 0 exit /b %errorlevel%
npx electron-builder --win squirrel --publish never
if %errorlevel% neq 0 (
    echo electron-builder failed
    exit /b 1
)
for %%F in ("release\Setup*.exe") do (
    echo Setup: %%~fF
    certutil -hashfile %%~fF SHA256
)
echo Installer build complete.