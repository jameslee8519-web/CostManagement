@echo off
setlocal
set "ERROR_CODE=0"

set "MAVEN_PROJECTBASEDIR=%~dp0"
if "%MAVEN_PROJECTBASEDIR:~-1%"=="\" set "MAVEN_PROJECTBASEDIR=%MAVEN_PROJECTBASEDIR:~0,-1%"

if not "%JAVA_HOME%"=="" goto CheckJavaHome
where java >nul 2>&1
if errorlevel 1 (
  echo [ERROR] JAVA_HOME unset and java not on PATH. Install JDK 17+.
  set ERROR_CODE=1
  goto end
)
for /f "delims=" %%i in ('where java 2^>nul') do (
  set "_JB=%%~dpi"
  goto GotJava
)
:GotJava
pushd "%_JB%.."
set "JAVA_HOME=%CD%"
popd

:CheckJavaHome
if exist "%JAVA_HOME%\bin\java.exe" goto RunWrapper
echo [ERROR] Invalid JAVA_HOME: "%JAVA_HOME%"
set ERROR_CODE=1
goto end

:RunWrapper
set "WRAPPER_JAR=%MAVEN_PROJECTBASEDIR%\.mvn\wrapper\maven-wrapper.jar"
if not exist "%WRAPPER_JAR%" (
  echo [ERROR] Missing %WRAPPER_JAR%
  set ERROR_CODE=1
  goto end
)

"%JAVA_HOME%\bin\java.exe" -classpath "%WRAPPER_JAR%" "-Dmaven.multiModuleProjectDirectory=%MAVEN_PROJECTBASEDIR%" org.apache.maven.wrapper.MavenWrapperMain %*
set ERROR_CODE=%ERRORLEVEL%

:end
exit /b %ERROR_CODE%
