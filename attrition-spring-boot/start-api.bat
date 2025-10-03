@echo off
echo Starting Employee Attrition Spring Boot API...
echo.

REM Check if Java is installed
java -version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Java is not installed or not in PATH
    echo Please install Java 17+ and add it to your PATH
    pause
    exit /b 1
)

echo Java is available. Starting Spring Boot application...
echo.

REM Try different ways to run the Spring Boot application
if exist "target\classes" (
    echo Running from compiled classes...
    java -cp "target\classes;target\lib\*" com.attrition.api.AttritionApiApplication
) else if exist "src\main\java" (
    echo Compiling and running with Maven...
    if exist "mvnw.cmd" (
        mvnw.cmd spring-boot:run
    ) else if exist "mvnw" (
        mvnw spring-boot:run
    ) else (
        echo Maven wrapper not found. Trying system Maven...
        mvn spring-boot:run
    )
) else (
    echo ERROR: Source files not found
    pause
    exit /b 1
)

pause