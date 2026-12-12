$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
$jdkPath = 'C:\Program Files\Android\Android Studio\jbr'
if (Test-Path -LiteralPath $jdkPath) { $env:JAVA_HOME = $jdkPath }
if (-not $env:ANDROID_HOME) { $env:ANDROID_HOME = Join-Path $env:LOCALAPPDATA 'Android\Sdk' }
Push-Location $projectRoot
try {
  npx expo prebuild --platform android --no-install --no-clean
  if ($LASTEXITCODE -ne 0) { throw 'Expo prebuild failed' }
  Push-Location (Join-Path $projectRoot 'android')
  try {
    .\gradlew.bat assembleRelease --no-daemon --max-workers=2 -PreactNativeArchitectures=arm64-v8a
    if ($LASTEXITCODE -ne 0) { throw 'Android build failed' }
  } finally { Pop-Location }
  Write-Output (Join-Path $projectRoot 'android\app\build\outputs\apk\release\app-release.apk')
} finally { Pop-Location }

