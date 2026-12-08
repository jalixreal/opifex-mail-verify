@echo off
chcp 65001 >nul 2>&1
title OPİFEX MAIL VERIFY
node "%~dp0opifex_mail_verify.js" %*
pause
