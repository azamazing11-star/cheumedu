@echo off
chcp 65001 >nul
title 채움자격개발원 (CheumEdu) 로컬 서버 실행기
cd /d "C:\Antigravity\cheumedu"

echo ========================================================
echo   채움자격개발원 (CheumEdu) 웹앱 서버를 시작합니다...
echo   잠시 후 브라우저에서 http://localhost:3002 이 열립니다.
echo   종료하려면 이 창을 닫거나 Ctrl+C 를 누르세요.
echo ========================================================
echo.

start "" "http://localhost:3002"
call npm run dev
pause
