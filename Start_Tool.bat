@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ======================================================
echo   GlassHR Contract Studio — Dang khoi dong...
echo   Mo trinh duyet tai: http://127.0.0.1:8765
echo   (Giu cua so nay mo trong khi su dung tool)
echo ======================================================
python app.py
pause
