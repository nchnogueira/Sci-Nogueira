@echo off
cd /d "%~dp0"
echo Iniciando servidor Python na porta 8003...
start "" http://localhost:8003
python -m http.server 8003
