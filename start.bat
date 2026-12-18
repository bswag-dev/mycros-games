@echo off
cd /d "%~dp0"
where git >nul 2>nul && if exist .git (echo Getting the latest updates... & git pull --ff-only --quiet)
where python >nul 2>nul && (python serve.py & goto :eof)
where py >nul 2>nul && (py serve.py & goto :eof)
echo Python was not found. Install it from python.org and try again.
pause
