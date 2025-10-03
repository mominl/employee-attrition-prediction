@echo off
echo Starting Spring Boot Backend...
echo ================================

set JAVA_HOME=C:\Program Files\Java\jdk-17
cd /d "%~dp0"

echo.
echo Backend will start on http://localhost:8080/api
echo Available ML endpoints:    
echo   - GET  http://localhost:8080/api/ml/health
echo   - GET  http://localhost:8080/api/ml/employees
echo   - POST http://localhost:8080/api/ml/predict
echo   - POST http://localhost:8080/api/ml/predict/custom
echo.
echo Press Ctrl+C to stop the backend
echo.

call mvnw.cmd spring-boot:run

pause  