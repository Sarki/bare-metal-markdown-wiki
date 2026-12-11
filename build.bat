@echo off
REM Offline snapshot of articles\ -> data.js. No network, no server. Runs build.js through cscript.
cd /d "%~dp0"
cscript //nologo //E:jscript build.js
exit /b %errorlevel%
