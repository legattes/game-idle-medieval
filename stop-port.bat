@echo off
echo Procurando processos na porta 5173...
netstat -ano | findstr :5173
echo.
echo Para parar um processo, use:
echo taskkill /PID [NUMERO_DO_PID] /F
echo.
echo Exemplo: taskkill /PID 22264 /F
pause

