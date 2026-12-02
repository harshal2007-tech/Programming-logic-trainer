# Build a fresh debug APK for the Capacitor Android client.
# Builds from a clean local temp copy because OneDrive can turn Gradle
# intermediates into dehydrated reparse points (AccessDeniedException).
#
# Run from any directory:
#   powershell -ExecutionPolicy Bypass -File scripts/build_android.ps1
# Optional public-server build (does not modify the checked-in config):
#   ... -ServerUrl https://example.trycloudflare.com -OutputName app-public-debug.apk
param(
    [string]$ServerUrl = '',
    [string]$OutputName = '',
    [switch]$Release,
    [switch]$Bundle
)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

if (-not $OutputName) {
    $OutputName = if ($Release) { 'app-release.apk' } else { 'app-debug.apk' }
}
if ($Release) {
    $missingSigning = @(
        'PLT_RELEASE_STORE_FILE', 'PLT_RELEASE_STORE_PASSWORD',
        'PLT_RELEASE_KEY_ALIAS', 'PLT_RELEASE_KEY_PASSWORD'
    ) | Where-Object { -not [Environment]::GetEnvironmentVariable($_) }
    if ($missingSigning) {
        throw "Release signing environment is incomplete: $($missingSigning -join ', ')"
    }
}

if (-not $env:JAVA_HOME) { throw 'JAVA_HOME is not set. Point it at a JDK 21+ installation.' }
if (-not $env:ANDROID_HOME) { throw 'ANDROID_HOME is not set. Point it at your Android SDK.' }
if (-not $env:ANDROID_SDK_ROOT) { $env:ANDROID_SDK_ROOT = $env:ANDROID_HOME }

Write-Host "JAVA_HOME=$env:JAVA_HOME"
Write-Host "ANDROID_HOME=$env:ANDROID_HOME"

# Sync the current v2 web assets into the checked-in Android project first.
npx cap sync android
if ($LASTEXITCODE -ne 0) { throw 'cap sync failed' }

$buildRoot = Join-Path $env:TEMP ("opencode\plt-android-build-" + (Get-Date -Format 'yyyyMMddHHmmss'))
New-Item -ItemType Directory -Path $buildRoot -Force | Out-Null

foreach ($file in @('package.json', 'package-lock.json', 'capacitor.config.json')) {
    Copy-Item (Join-Path $root $file) (Join-Path $buildRoot $file) -Force
}
robocopy (Join-Path $root 'frontend\v2') (Join-Path $buildRoot 'frontend\v2') /E /NFL /NDL /NJH /NJS | Out-Null
if ($LASTEXITCODE -ge 8) { throw 'robocopy frontend failed' }
robocopy (Join-Path $root 'android') (Join-Path $buildRoot 'android') /E /XD build .gradle /NFL /NDL /NJH /NJS | Out-Null
if ($LASTEXITCODE -ge 8) { throw 'robocopy android failed' }

Push-Location $buildRoot
try {
    if ($ServerUrl) {
        if ($ServerUrl -notmatch '^https?://') { throw 'ServerUrl must start with http:// or https://' }
        $cfgPath = Join-Path $buildRoot 'capacitor.config.json'
        $cfg = Get-Content $cfgPath -Raw | ConvertFrom-Json
        if (-not $cfg.server) { $cfg | Add-Member -NotePropertyName server -NotePropertyValue ([pscustomobject]@{}) }
        $cfg.server.url = $ServerUrl
        $cfg.server.androidScheme = if ($ServerUrl.StartsWith('https://')) { 'https' } else { 'http' }
        $cfg.server.cleartext = -not $ServerUrl.StartsWith('https://')
        [IO.File]::WriteAllText($cfgPath, ($cfg | ConvertTo-Json -Depth 10), [Text.UTF8Encoding]::new($false))
        Write-Host "Build-time server URL: $ServerUrl"
    }
    npm ci --no-audit --no-fund
    if ($LASTEXITCODE -ne 0) { throw 'npm ci failed' }
    npx cap sync android
    if ($LASTEXITCODE -ne 0) { throw 'cap sync in build copy failed' }
    Push-Location android
    try {
        if ($Release) {
            if ($Bundle) {
                .\gradlew.bat assembleRelease bundleRelease --no-daemon --no-build-cache --no-watch-fs
            } else {
                .\gradlew.bat assembleRelease --no-daemon --no-build-cache --no-watch-fs
            }
        } else {
            .\gradlew.bat assembleDebug --no-daemon --no-build-cache --no-watch-fs
        }
        if ($LASTEXITCODE -ne 0) { throw 'Gradle build failed' }
    } finally { Pop-Location }
} finally { Pop-Location }

$variant = if ($Release) { 'release' } else { 'debug' }
$builtApk = Join-Path $buildRoot "android\app\build\outputs\apk\$variant\app-$variant.apk"
if (-not (Test-Path $builtApk)) { throw "APK not found at $builtApk" }

$dist = Join-Path $root 'dist\android'
New-Item -ItemType Directory -Path $dist -Force | Out-Null
$distApk = Join-Path $dist $OutputName
Copy-Item $builtApk $distApk -Force
$standard = Join-Path $root "android\app\build\outputs\apk\$variant"
New-Item -ItemType Directory -Path $standard -Force | Out-Null
Copy-Item $builtApk (Join-Path $standard $OutputName) -Force
$hash = (Get-FileHash $distApk -Algorithm SHA256).Hash
if ($OutputName -eq 'app-debug.apk') {
    "$hash  app-debug.apk" | Set-Content (Join-Path $dist 'SHA256SUMS.txt') -Encoding ascii
} else {
    "$hash  $OutputName" | Set-Content (Join-Path $dist ("$([IO.Path]::GetFileNameWithoutExtension($OutputName)).sha256")) -Encoding ascii
}

$file = Get-Item $distApk
Write-Host "APK: $($file.FullName)"
Write-Host "Size: $($file.Length) bytes"
Write-Host "Built: $($file.LastWriteTime)"
Write-Host "SHA-256: $hash"

if ($Release -and $Bundle) {
    $builtAab = Join-Path $buildRoot 'android\app\build\outputs\bundle\release\app-release.aab'
    if (-not (Test-Path $builtAab)) { throw "AAB not found at $builtAab" }
    $distAab = Join-Path $dist ("$([IO.Path]::GetFileNameWithoutExtension($OutputName)).aab")
    Copy-Item $builtAab $distAab -Force
    $aabHash = (Get-FileHash $distAab -Algorithm SHA256).Hash
    "$aabHash  $([IO.Path]::GetFileName($distAab))" | Set-Content ("$distAab.sha256") -Encoding ascii
    $aabFile = Get-Item $distAab
    Write-Host "AAB: $($aabFile.FullName)"
    Write-Host "AAB size: $($aabFile.Length) bytes"
    Write-Host "AAB SHA-256: $aabHash"
}

$apksigner = Join-Path $env:ANDROID_HOME 'build-tools\35.0.0\apksigner.bat'
if (Test-Path $apksigner) {
    & $apksigner verify --verbose $distApk
    if ($LASTEXITCODE -ne 0) { throw 'APK signature verification failed' }
}
