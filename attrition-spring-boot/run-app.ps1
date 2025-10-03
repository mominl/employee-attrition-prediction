$env:JAVA_HOME = "C:\Program Files\Java\jdk-17"
$env:PATH = "$env:JAVA_HOME\bin;$env:PATH"

Write-Host "Starting Spring Boot Application..."
Write-Host "JAVA_HOME: $env:JAVA_HOME"
Write-Host "Current Directory: $(Get-Location)"

# Check if Java is available
try {
    java -version
} catch {
    Write-Host "Error: Java not found or not properly configured"
    exit 1
}

# Check if mvnw.cmd exists
if (Test-Path ".\mvnw.cmd") {
    Write-Host "Maven wrapper found"
} else {
    Write-Host "Error: mvnw.cmd not found in current directory"
    exit 1
}

# Try to start the application
Write-Host "Running Spring Boot application..."
try {
    & ".\mvnw.cmd" spring-boot:run
} catch {
    Write-Host "Error running application: $($_.Exception.Message)"
}