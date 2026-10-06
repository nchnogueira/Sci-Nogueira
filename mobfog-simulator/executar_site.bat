@echo off
cd /d "%~dp0"
echo Iniciando servidor Python na porta 8002...
start "" http://localhost:8002
python -m http.server 8002
