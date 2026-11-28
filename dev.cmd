@echo off
rem Double-click or run "dev" on Windows. Pass -Seed to reseed.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0dev.ps1" %*
