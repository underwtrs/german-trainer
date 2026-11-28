@echo off
chcp 65001 >nul
rem Пересобрать modules.js после правки modules.json (двойной клик по этому файлу)
cd /d "%~dp0"
python update-modules-js.py
pause
