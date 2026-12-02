param(
    [ValidateSet('release', 'debug')]
    [string]$Mode = 'release',
    [string]$ApiUrl = $env:EXPO_PUBLIC_API_URL,
    [switch]$AllowCleartext,
    [switch]$RefreshNative,
    [string]$OutputDir = '',
    # Comma-separated ABIs, e.g. "arm64-v8a,x86_64". Empty builds every ABI.
    [string]$Architectures = '',
    # Optional short path used to avoid Ninja's Windows path-length limit when
    # the repository lives under a long OneDrive/Desktop path.
    [string]$ShortBuildRoot = ''
)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

if (-not $ApiUrl) {
    throw 'Set EXPO_PUBLIC_API_URL or pass -ApiUrl https://api.example.com. A production build must not use localhost.'
}
$ApiUrl = $ApiUrl.TrimEnd('/')
if ($Mode -eq 'release' -and $ApiUrl -notmatch '^https://' -and -not $AllowCleartext) {
    throw "A release build must use an HTTPS API URL. Use -AllowCleartext only for a local test APK."
}

$env:EXPO_PUBLIC_API_URL = $ApiUrl
$env:PLT_ALLOW_CLEARTEXT = if ($AllowCleartext) { '1' } else { '' }

if (-not $env:JAVA_HOME -or -not (Test-Path $env:JAVA_HOME)) { throw 'JAVA_HOME is not set to a JDK.' }
if (-not $env:ANDROID_HOME -or -not (Test-Path $env:ANDROID_HOME)) { throw 'ANDROID_HOME is not set to the Android SDK.' }

if ($RefreshNative -or -not (Test-Path (Join-Path $root 'android'))) {
    Write-Host "Generating native Android project (cleartext: $($AllowCleartext.IsPresent))..."
    & npx expo prebuild -p android --no-install
    if ($LASTEXITCODE -ne 0) { throw 'expo prebuild failed.' }
}

if ($Mode -eq 'release' -and $ApiUrl -match '^https://') {
    $manifest = Get-Content (Join-Path $root 'android/app/src/main/AndroidManifest.xml') -Raw
    if ($manifest -match 'android:usesCleartextTraffic="true"') {
        Write-Warning 'The generated manifest still allows cleartext HTTP. Run with -RefreshNative before publishing an HTTPS release.'
    }
}

$task = 'assemble' + $Mode.Substring(0, 1).ToUpper() + $Mode.Substring(1)

# Ninja can fail on Windows when the project path is long (for example under
# OneDrive/Desktop with spaces). Mirror the project to a short path and install
# a clean node_modules there so Gradle never writes back into OneDrive.
$buildRoot = $root
if ($ShortBuildRoot) {
    $shortRoot = [System.IO.Path]::GetFullPath($ShortBuildRoot)
    $shortMobile = Join-Path $shortRoot 'mobile'
    if ($shortMobile.Length -gt 80) {
        throw "ShortBuildRoot is still too long for Ninja: $shortMobile"
    }
    if (Test-Path $shortMobile) {
        $oldLink = Join-Path $shortMobile 'node_modules'
        if (Test-Path $oldLink) { & cmd.exe /c rmdir "$oldLink" | Out-Null }
        Remove-Item -Recurse -Force $shortMobile
    }
    New-Item -ItemType Directory -Force -Path $shortRoot | Out-Null
    Write-Host "Mirroring the mobile project to $shortMobile ..."
    & robocopy $root $shortMobile /E /XD node_modules .expo .gradle build .cxx dist /NFL /NDL /NJH /NJS /NP | Out-Null
    if ($LASTEXITCODE -gt 7) { throw "robocopy failed with exit code $LASTEXITCODE." }
    # Install a clean dependency tree in the short root. Copying node_modules
    # from the OneDrive project can carry stale Gradle build outputs that Gradle
    # then fails to delete on Windows.
    Write-Host "Installing a clean node_modules in $shortMobile ..."
    Push-Location $shortMobile
    try {
        & npm ci --no-audit --no-fund
        if ($LASTEXITCODE -ne 0) { throw "npm ci failed in the short build root." }
    } finally {
        Pop-Location
    }
    $buildRoot = $shortMobile
}

$gradleArgs = @($task, '--no-daemon', '--console=plain')
if ($Architectures) { $gradleArgs += "-PreactNativeArchitectures=$Architectures" }
Write-Host "Building $task for API $ApiUrl ..."
Push-Location (Join-Path $buildRoot 'android')
try {
    & .\gradlew.bat @gradleArgs
    if ($LASTEXITCODE -ne 0) { throw "Gradle $task failed." }
} finally {
    Pop-Location
}

$relativeApk = if ($Mode -eq 'release') {
    'android/app/build/outputs/apk/release/app-release.apk'
} else {
    'android/app/build/outputs/apk/debug/app-debug.apk'
}
$builtApk = Join-Path $buildRoot $relativeApk
$apk = Join-Path $root $relativeApk
if ($buildRoot -ne $root) {
    New-Item -ItemType Directory -Force -Path (Split-Path -Parent $apk) | Out-Null
    Copy-Item $builtApk $apk -Force
}
if (-not (Test-Path $apk)) { throw "APK not found at $apk" }

if (-not $OutputDir) { $OutputDir = Join-Path $root 'dist' }
New-Item -ItemType Directory -Force -Path $OutputDir | Out-Null
$stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$dest = Join-Path $OutputDir "plt-$Mode-$stamp.apk"
Copy-Item $apk $dest
$hash = (Get-FileHash -Algorithm SHA256 -Path $dest).Hash
"$hash  $([System.IO.Path]::GetFileName($dest))" | Set-Content -Encoding ascii "$dest.sha256"

Write-Host ''
Write-Host "APK:    $dest"
Write-Host "SHA256: $hash"
Write-Host ''
if ($Mode -eq 'release') {
    Write-Host 'This release variant embeds the JS bundle. The repository Gradle config signs it with the Android debug keystore.'
    Write-Host 'It is an installable test build, not a production-signed Play Store release.'
} else {
    Write-Host 'Debug APKs expect a running Metro dev server and are not standalone.'
}
