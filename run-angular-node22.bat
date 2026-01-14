@echo off
echo ========================================
echo Starting Angular using Node 22
echo ========================================

REM Set project root
cd /d "%~dp0"

REM Use local Node 22
set NODE_EXE=%cd%\node22\node.exe

REM Validate Node exists
if not exist "%NODE_EXE%" (
    echo ERROR: Node 22 not found in node22 folder
    pause
    exit /b
)

REM Show node version
"%NODE_EXE%" -v

REM Run Angular CLI
"%NODE_EXE%" node_modules\@angular\cli\bin\ng serve -o

pause
