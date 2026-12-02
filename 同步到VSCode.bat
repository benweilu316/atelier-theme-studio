@echo off
chcp 65001 >nul
cd /d "%~dp0"
set "PY="
where python >nul 2>nul && set "PY=python"
if not defined PY if exist "%USERPROFILE%\miniconda3\python.exe" set "PY=%USERPROFILE%\miniconda3\python.exe"
if not defined PY if exist "%USERPROFILE%\anaconda3\python.exe" set "PY=%USERPROFILE%\anaconda3\python.exe"
if not defined PY (
  echo 未检测到 Python，请先安装 Python 3 并加入 PATH。
  pause
  exit /b 1
)
"%PY%" sync_to_vscode.py %*
echo.
echo 完成！在 VS Code 里按 Ctrl+K Ctrl+T 选择以 "Alma ·" 开头的主题即可。
pause
