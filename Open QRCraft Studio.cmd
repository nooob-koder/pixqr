@echo off
cd /d "%~dp0"
start "" "http://127.0.0.1:5173/"
node ./node_modules/vite/bin/vite.js preview --port 5173 --host 127.0.0.1
