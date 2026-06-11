@echo off
echo Checking PostgreSQL status...
"C:\Program Files\PostgreSQL\18\bin\pg_ctl.exe" status -D "C:\Program Files\PostgreSQL\18\data" > nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo [OK] PostgreSQL already running on port 5432
) else (
    echo Starting PostgreSQL as postgres user...
    runas /user:postgres /savecred "\"C:\Program Files\PostgreSQL\18\bin\pg_ctl.exe\" start -D \"C:\Program Files\PostgreSQL\18\data\" -w -l \"C:\Program Files\PostgreSQL\18\data\log\startup.log\""
    timeout /t 3 /nobreak > nul
    "C:\Program Files\PostgreSQL\18\bin\pg_ctl.exe" status -D "C:\Program Files\PostgreSQL\18\data" > nul 2>&1
    if %ERRORLEVEL% EQU 0 (
        echo [OK] PostgreSQL is running on port 5432
    ) else (
        echo [WARN] Could not start PostgreSQL. Run start.bat as Administrator or enable the postgresql-x64-18 Windows Service.
    )
)

echo.
echo Starting Go backend on port 8081...
start "FormCraft Backend" cmd /k "cd /d D:\kuliah\porto\formbuilder\backend && go run -p 1 main.go"

echo.
echo Starting Next.js frontend on port 3000...
start "FormCraft Frontend" cmd /k "cd /d D:\kuliah\porto\formbuilder\frontend && npm run dev"

echo.
echo Both servers launched! Open http://localhost:3000
pause
