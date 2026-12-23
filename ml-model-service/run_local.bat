@echo off
REM Lancement local du microservice OliveSmart ml-model-service (Windows).
setlocal

cd /d "%~dp0"

set "OLIVESMART_ROOT=C:\Users\Soufiane\Downloads\OliveSmart_Complete_Local_Project\OliveSmart"
set "OLIVESMART_MODE=FAST"

echo [1/2] Installation des dependances...
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
if errorlevel 1 (
    echo Echec de l'installation des dependances.
    exit /b 1
)

echo [2/2] Demarrage d'uvicorn sur http://0.0.0.0:8000 ...
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000

endlocal
