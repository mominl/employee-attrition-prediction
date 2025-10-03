@echo off
echo ========================================
echo Spring Boot Application Diagnostic Tool
echo ========================================
echo.

:: Set JAVA_HOME
set JAVA_HOME=C:\Program Files\Java\jdk-17
set PATH=%JAVA_HOME%\bin;%PATH%

:: Check Java version
echo Checking Java version...
java -version
if errorlevel 1 (
    echo ERROR: Java not found or misconfigured
    pause
    exit /b 1
)
echo.

:: Check current directory
echo Current directory: %CD%
echo.

:: Check if pom.xml exists
if not exist pom.xml (
    echo ERROR: pom.xml not found. Make sure you're in the project root directory.
    pause
    exit /b 1
)

:: Check if mvnw.cmd exists
if not exist mvnw.cmd (
    echo ERROR: mvnw.cmd not found. Make sure Maven wrapper is present.
    pause
    exit /b 1
)

:: Try to compile first
echo Compiling the project...
call mvnw.cmd clean compile
if errorlevel 1 (
    echo ERROR: Compilation failed. Check the output above for errors.
    pause
    exit /b 1
)

echo.
echo Compilation successful! Starting the application...
echo Press Ctrl+C to stop the application
echo.

:: Start the application
call mvnw.cmd spring-boot:run