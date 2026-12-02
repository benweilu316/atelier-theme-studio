@echo off
chcp 65001 >nul
cd /d "%~dp0"
set "PY="
where pythonw >nul 2>nul && set "PY=pythonw"
if not defined PY if exist "%USERPROFILE%\miniconda3\pythonw.exe" set "PY=%USERPROFILE%\miniconda3\pythonw.exe"
if not defined PY (
  echo 没找到 Python，请先装一个，或改这个 bat 里的路径。
  pause
  exit /b 1
)
start "" "%PY%" "%~dp0alma_theme_studio.py"
exit
