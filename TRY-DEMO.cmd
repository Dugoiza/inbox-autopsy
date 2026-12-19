@echo off
setlocal
rem Runs only the included fictional fixture. No install or mailbox access.
pushd "%~dp0" || exit /b 1
set "OPEN=--open"
if /I "%~1"=="--no-open" set "OPEN="
set "WORK=%TEMP%\InboxAutopsy-Demo-%RANDOM%-%RANDOM%"
echo Inbox Autopsy - 568 fictional emails
echo No mailbox access. Nothing will be installed.
echo Report folder: "%WORK%"
echo.
py -3 -c "import sys; sys.exit(not sys.version_info.__ge__((3,10)))" >nul 2>&1
if not errorlevel 1 goto usepy
python -c "import sys; sys.exit(not sys.version_info.__ge__((3,10)))" >nul 2>&1
if not errorlevel 1 goto usepython
echo Python 3.10 or newer is required. See START-HERE.md.
set "RESULT=1"
goto done
:usepy
py -3 -X utf8 scripts\autopsy.py --demo --workdir "%WORK%" %OPEN%
set "RESULT=%ERRORLEVEL%"
goto done
:usepython
python -X utf8 scripts\autopsy.py --demo --workdir "%WORK%" %OPEN%
set "RESULT=%ERRORLEVEL%"
:done
if not "%RESULT%"=="0" echo Demo did not open. See START-HERE.md for manual steps.
if defined OPEN pause
popd
exit /b %RESULT%

