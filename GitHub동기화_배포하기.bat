@echo off
chcp 65001 >nul
title 채움자격개발원 (CheumEdu) - GitHub & Render/Vercel 동기화
cd /d "C:\Antigravity\cheumedu"

echo =====================================================================
echo   [채움자격개발원 CheumEdu] GitHub 원격 저장소 동기화를 시작합니다...
echo =====================================================================
echo.

git add .
git commit -m "Admin update: sync CheumEdu courses, videos, and materials"
git push origin main

echo.
echo =====================================================================
echo   ✓ GitHub (azamazing11-star/cheumedu) 업로드 완료!
echo =====================================================================
pause
