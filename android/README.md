# Android client (Capacitor)

This folder contains the Capacitor Android shell. The APK is a **thin client**: questions, authentication and code execution run on the Node backend. The WebView loads the v2 SPA from the URL in `capacitor.config.json`.

## Required environment

- **JDK 21** for Gradle 8.14.3. JDK 25 is not supported by this Gradle version.
- Android SDK with platform 36 and build-tools 35+
- Node dependencies installed at the repository root

```powershell
$env:JAVA_HOME = '<path-to-jdk-21>'
$env:ANDROID_HOME = '<path-to-android-sdk>'
$env:ANDROID_SDK_ROOT = '<path-to-android-sdk>'
```

## Server URL

The checked-in config targets the Android emulator:

```json
"server": {
  "url": "http://10.0.2.2:3000",
  "androidScheme": "http",
  "cleartext": true
}
```

`10.0.2.2` is the host machine as seen from the standard Android emulator. Start the backend on the host first:

```powershell
npm start
```

For a physical phone, replace `10.0.2.2` with the host's LAN IPv4 address (for example `http://192.168.1.20:3000`), ensure the phone and host are on the same network, allow TCP 3000 through the host firewall, then sync and rebuild.

For the public preview, `scripts/build_android.ps1 -ServerUrl <https-url>` writes the hosted URL into the build-time config without changing the checked-in file.

## Build a debug APK

From the repository root:

```powershell
npx cap sync android
cd android
.\gradlew.bat assembleDebug --no-daemon
```

Output:

```text
android/app/build/outputs/apk/debug/app-debug.apk
```

`scripts/build_android.ps1` wraps environment setup, sync, clean, build and artifact checks:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/build_android.ps1 `
  -ServerUrl "https://your-public-url" -OutputName "app-public-debug.apk"
```

## Build a signed release APK and AAB

Release signing is read from environment variables so the keystore and passwords never enter the repository:

```powershell
$env:PLT_RELEASE_STORE_FILE = '<path-to-release.keystore>'
$env:PLT_RELEASE_STORE_PASSWORD = '<store-password>'
$env:PLT_RELEASE_KEY_ALIAS = 'plt-release'
$env:PLT_RELEASE_KEY_PASSWORD = '<key-password>'

powershell -ExecutionPolicy Bypass -File scripts/build_android.ps1 `
  -ServerUrl "https://your-public-url" -OutputName "app-public-release.apk" -Release -Bundle
```

Outputs:

```text
dist/android/app-public-release.apk
dist/android/app-public-release.aab
```

The script fails if any signing variable is missing, and verifies the APK signature with `apksigner`. The private keystore for this project is stored at `<local-keystore-dir>\release.keystore`, outside the repository. **Back it up and keep it secret:** losing it prevents signing updates that install over this build.

The release build is not a Play Store upload: no Play Console credentials are available and `versionCode` is still `1`. A production upload needs a version bump, store listing assets, policy review and Play App Signing enrollment.

## Resume the device test

Create an Android 35 Google APIs AVD with:

```powershell
$env:ANDROID_HOME = '<path-to-android-sdk>'
& "$env:ANDROID_HOME\cmdline-tools\latest\bin\avdmanager.bat" create avd -n plt -k "system-images;android-35;google_apis;x86_64" --device pixel_6
& "$env:ANDROID_HOME\emulator\emulator.exe" -avd plt -no-window -no-audio -no-boot-anim -gpu swiftshader_indirect
```

In another terminal, with the backend running on the host:

```powershell
& "$env:ANDROID_HOME\platform-tools\adb.exe" wait-for-device
& "$env:ANDROID_HOME\platform-tools\adb.exe" install -r dist\android\app-public-release.apk
& "$env:ANDROID_HOME\platform-tools\adb.exe" shell am start -n com.javalogictrainer.app/.MainActivity
```

After installing, register an account and verify the authenticated dashboard. The current emulator evidence is in `dist/android/emulator-release-public.png` and `dist/android/emulator-release-dashboard.png`.

## What is not verified here

- No physical Android device is attached; only the Android 15 emulator was exercised.
- No Play Console upload/review has been done.
- The APK requires a reachable backend. It is not an offline standalone app, and embedding Java/Python/C/C++ compilers on Android is out of scope.
- A public build is tied to the `-ServerUrl` used at build time. Rebuild it when the backend URL changes.
