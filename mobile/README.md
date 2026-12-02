# Programming Logic Trainer — Expo Android app

A native React Native client for the existing Programming Logic Trainer backend. The web app, its accounts, question bank, workspaces, progress and quiz attempts are unchanged and shared with this client.

## What the app does

- Email/username sign-in and registration against the existing account system.
- Secure bearer-token session stored in Android SecureStore (no cookies, no API secrets in the app).
- Dashboard with overall progress, per-language progress, quiz accuracy and recent submissions.
- Language → topic → exercise navigation.
- Native code workspace with:
  - file tabs for every workspace file;
  - create, rename, delete and set-entry actions;
  - Java public-class/file-name matching and automatic class rename;
  - line numbers, monospace editing, save, unsaved-change warning;
  - standard-input box, server-side Run and Submit;
  - real stdout/stderr, compiler diagnostics, test cases, hidden-test masking and requirement errors;
  - progressive hints and a Mistake Detective explanation after a failed submission.
- Quiz arena with separate Java, Python, C and C++ banks, three levels, topic and question-type filters, and practice or test mode. Practice checks each answer and shows a hint, explanation and misconception; test mode hides everything until submission. Attempts are scored on the server, saved to the account and linked to weak-topic coding practice.
- Multi-language comparison for Java, Python, C and C++.

The code editor is a native `TextInput` workspace, not Monaco. Monaco remains the full IDE on the web. Execution, grading, file validation and persistence all happen on the shared backend — the app never fakes a result.

## Backend configuration

The API URL is baked in at build time from `EXPO_PUBLIC_API_URL`.

```powershell
# Android emulator (development only; 10.0.2.2 is the host loopback)
$env:EXPO_PUBLIC_API_URL = 'http://10.0.2.2:3000'

# Physical device on the same Wi-Fi (development only)
$env:EXPO_PUBLIC_API_URL = 'http://192.168.1.50:3000'

# Production — must be HTTPS and independent of the laptop
$env:EXPO_PUBLIC_API_URL = 'https://api.your-domain.example'
```

If `EXPO_PUBLIC_API_URL` is unset, a development build falls back to `http://10.0.2.2:3000`; a production build shows a clear configuration error instead of silently calling localhost.

`EXPO_PUBLIC_*` values are public. Never put API keys, database passwords or AI provider secrets in them.

### Cleartext HTTP

Android blocks cleartext HTTP in release builds. Local debug builds may opt in:

```powershell
$env:PLT_ALLOW_CLEARTEXT = '1'
npx expo prebuild -p android --no-install
```

`app.config.js` only adds `usesCleartextTraffic` when that variable is set. **Do not build a production release with it.** Re-run prebuild without it before shipping an HTTPS release.

## Run in development

```powershell
cd mobile
npm install
npx expo start
```

Press `a` with an emulator running, or scan the Expo Go QR code. For Expo Go on a physical phone, set `EXPO_PUBLIC_API_URL` to the laptop's LAN URL; `10.0.2.2` only works inside the Android emulator.

## Build an APK

```powershell
cd mobile

# Local test build, emulator API, standalone JS bundle
$env:JAVA_HOME = '<path-to-jdk>'
$env:ANDROID_HOME = '<path-to-android-sdk>'
$env:EXPO_PUBLIC_API_URL = 'http://10.0.2.2:3000'
$env:PLT_ALLOW_CLEARTEXT = '1'
npx expo prebuild -p android --no-install
cd android
.\gradlew.bat assembleRelease --no-daemon
```

The APK is written to `android/app/build/outputs/apk/release/app-release.apk`.

On Windows, if the repository lives under a long path (for example OneDrive/Desktop), Ninja can fail with `mkdir(...): No such file or directory`. Use the helper script with a short build root; it mirrors the project, installs a clean `node_modules` there with `npm ci`, builds, and copies the APK back to the normal output path.

For a **multi-ABI** build, use a short root on a **different volume** from the Android SDK (for example `<short-build-root>`). AGP hardlinks `libc++_shared.so` from the NDK; Gradle 9 on Windows rejects those hardlinks during snapshotting with `not a regular file`. A cross-volume root makes `Files.createLink` fail, so AGP falls back to a normal copy:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/build-apk.ps1 `
  -ApiUrl "http://10.0.2.2:3000" -AllowCleartext `
  -ShortBuildRoot "<short-build-root>" -Architectures "arm64-v8a,x86_64"
```

The universal APK produced this way is debug-keystore signed and is served by `/download/expo-release.apk` when it exists at the Gradle output path. A single-ABI x86_64 build can still use a short root such as `<short-build-root>`; that is how an emulator-only APK is produced.

`-Architectures` controls the packaged ABIs. Use `x86_64` for an emulator-only test build, `arm64-v8a,x86_64` for an emulator plus modern physical phones, or omit it to build every configured ABI. A universal APK is larger and slower to build than an emulator-only APK. The release variant is debug-keystore signed and can be installed for testing; it is not a Play Store artifact. Its embedded API URL is `http://10.0.2.2:3000`, so the arm64 slice alone does not make it usable on a physical phone; a phone build needs a reachable LAN or HTTPS backend URL.

If you build a **phone-ready LAN APK**, place it at `mobile/dist/plt-expo-lan-release.apk`; the backend serves it at `/download/expo-lan.apk` when the file exists. Rebuild it with `-ApiUrl "http://<laptop-LAN-IP>:3000" -AllowCleartext -Architectures "arm64-v8a"` whenever the network changes. The phone must be on the same Wi-Fi and Windows Firewall must allow Node.js inbound.

For a debug APK that loads JavaScript from Metro:

```powershell
.\gradlew.bat assembleDebug
# android/app/build/outputs/apk/debug/app-debug.apk
```

A debug APK is **not standalone** unless a JS bundle is embedded. The release variant embeds the bundle and is the installable artifact used for testing.

### Debug vs signed release

| Build | JS bundle | Signing | Use |
|---|---|---|---|
| `assembleDebug` | No (needs Metro) | Android debug keystore | Day-to-day development |
| `assembleRelease` (this repo's default Gradle config) | Yes | **Debug keystore** | Installable test APK only |
| Production release | Yes | **Private release keystore** | Store / public distribution |

The generated `android/app/build.gradle` points `release` at the debug keystore. That is convenient for local testing but **is not a production-signed release**. To create one, generate a private keystore, configure it outside the repository (for example `~/.gradle/gradle.properties` or CI secrets), and never commit the keystore or passwords:

```powershell
keytool -genkeypair -v -storetype PKCS12 -keystore plt-release.keystore `
  -alias plt -keyalg RSA -keysize 4096 -validity 10000
```

Then set `PLT_RELEASE_STORE_FILE`, `PLT_RELEASE_STORE_PASSWORD`, `PLT_RELEASE_KEY_ALIAS` and `PLT_RELEASE_KEY_PASSWORD` in the build environment and point the `release` signing config at them. A debug-keystore APK must never be presented as a Play Store release.

## Testing the app

```powershell
adb devices
adb install -r android/app/build/outputs/apk/release/app-release.apk
adb shell am start -n com.programminglogictrainer.app/.MainActivity
adb logcat -s ReactNativeJS:V
```

The emulator build expects the backend on the host at port 3000. Start it in the repository root:

```powershell
node backend/src/index.js
```

The API must be reachable from the emulator at `http://10.0.2.2:3000/api/health`.

The automated ADB/uiautomator flow installs the APK, registers a fresh account, opens a seeded Java workspace, runs it on the server, completes a 10-question quiz through the new setup, practice feedback, mark-for-review and submit-confirmation flow, reviews the score and signs out:

```powershell
node tests/e2e_mobile_adb.js mobile/android/app/build/outputs/apk/release/app-release.apk
```

It writes `tests/mobile-*.png` screenshots and fails on any `FATAL EXCEPTION`/`E AndroidRuntime` logcat entry.

## Security notes

- Mobile login uses `POST /api/auth/mobile-login`; the server returns a 256-bit bearer token once and stores only its SHA-256 hash in `mobile_tokens`.
- Tokens expire after 30 days and are revoked by `POST /api/auth/mobile-logout`.
- The raw token lives only in Android SecureStore, never in AsyncStorage or source code.
- The server still enforces authentication, account ownership, file-path validation, rate limits, code size limits and execution timeouts. The app is not trusted.
- No code is executed on the phone. The backend compiles and runs Java/Python/C/C++ in its controlled environment and returns results.

## Known limitations

- No public HTTPS backend is included in this repository. A production APK requires a deployed backend URL.
- C/C++ execution on the current Windows host uses the disclosed bounded Paiza fallback when Windows WDAC blocks local binaries. This is a backend property, not a mobile workaround.
- The mobile editor is intentionally simpler than the web Monaco IDE (no syntax colouring or autocomplete). It does share the same workspace, files, execution and grading.
- Physical-device and Play Store testing require a device/console that are not available in this environment.
