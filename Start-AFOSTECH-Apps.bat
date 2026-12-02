@echo off
title AFOSTECH Portal & Food Feed App Launcher
echo Starting AFOSTECH Web Portal (:3000) and Food Feed App (:3001)...

start "AFOSTECH Web Portal (:3000)" /min cmd /c "cd /d ""%~dp0"" && node server.js"
if exist "%~dp0..\AFOSTECH-FoodFeed\server.js" (
  start "AFOSTECH Food Feed App (:3001)" /min cmd /c "cd /d ""%~dp0..\AFOSTECH-FoodFeed"" && node server.js"
  timeout /t 2 /nobreak >nul
  start "" "http://localhost:3001"
) else (
  timeout /t 2 /nobreak >nul
  start "" "http://localhost:3000/foodfeed-app/"
)
echo Done!
