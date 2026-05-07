@echo off
title Launcher SMG Davy Primatehnik
echo Menyiapkan Server Dashboard...
cd /d "%~dp0"
start http://localhost:5180/
npm.cmd run dev
pause
