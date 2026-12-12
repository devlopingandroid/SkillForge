# SkillForge Android application

## Verified preview artifact

The local build script completed successfully. The distributable is `../outputs/SkillForge-Android-preview-1.0.0.apk`.

- Version: 1.0.0 (1), package `in.skillforge.study`.
- ARM64 Android 7.0+ (min SDK 24, target SDK 36).
- Size: 28,178,294 bytes (28.2 MB).
- APK Signature Scheme v2 verification passed; Android debug certificate, for preview installation.
- SHA-256: `D114A2DA78786815370B2FF5DF3C635B0D29D97F03AC7EE7B9006B69C31F112F`.
- Release assembly and Android release lint passed. TypeScript, Expo lint and all seven Node tests passed.
- Final packaged permissions were checked: broad storage and overlay permissions are absent.

No phone or emulator was available, so installation, native screen rendering, native SQLite persistence and device authentication have not been verified. iOS has not been built. Account services require the custom backend connection described below.

## Implementation

The Android application is generated from the same React Native / Expo source as the web preview. The native app bundles the question catalog and SQLite learning engine. It has native navigation, a SkillForge launcher icon and secure session storage. No WebView wrapper is used.

## Build on this machine

The project uses Expo SDK 58. Generate native files through Expo prebuild and the checked-in config plugin. Do not hand-edit generated android files.

    powershell -ExecutionPolicy Bypass -File scripts/build-android.ps1

Android Studio's JBR 21, Android SDK and network access for Gradle dependencies are required. The first native build can take substantially longer while compiling Gradle plugins and resolving Android libraries.

On Windows, the config plugin moves CMake staging to a project-specific `sf-cxx` folder under the user's temporary directory and enables shorter object paths. This addresses Ninja's file-path limit in deeply nested workspaces. Generated native files remain disposable.

The local script requests a release-mode ARM64 APK. The generated Expo template signs this preview build using the Android debug signing configuration. This is for direct testing. Play Store distribution requires a production signing/upload key and store setup.

Expected build output

    android/app/build/outputs/apk/release/app-release.apk

A release-mode APK bundles JavaScript and does not require a Metro development server. This does not establish that the APK has been installed or tested on a phone.

## Install

Copy the APK to an ARM64 Android phone and open it using the device's package installer. The OS may ask you to allow installation from the file source. This app is not yet published in an app store.

For a connected debugging device

    adb devices
    adb install -r android/app/build/outputs/apk/release/app-release.apk

## Offline behavior

Question browsing, self-reported coding progress, company selection, sample assessments, revision, text-based resume checks and sample written interview practice use bundled material or local SQLite. Opening external source links/jobs and calling the backend require connectivity. Clearing app storage removes the device learning record.

## Accounts and PDF extraction

The app needs a reachable custom Python backend for account creation/login and PDF extraction. Open Profile → Privacy and storage → Backend connection to save and test its address.

Use HTTPS for a deployed backend. Changing servers clears the saved login token to prevent sending it to the new host. Database credentials and Gemini keys stay on the server.

For development with an Android emulator, the default host is http://10.0.2.2:8000.

For a physical phone connected by USB with debugging enabled, start the local Python server on the computer and forward its port

    cd backend
    python -m uvicorn app:app --host 127.0.0.1 --port 8000
    adb reverse tcp:8000 tcp:8000

Save http://127.0.0.1:8000 in the app's Backend connection settings. The network policy permits cleartext only for localhost, 127.0.0.1 and the emulator host. Arbitrary LAN HTTP endpoints are not enabled. A deployed HTTPS endpoint supports normal network use without USB.

## Native verification checklist

- Install and cold-launch the APK.
- Enable airplane mode and open DSA/company lists.
- Mark a problem solved and bookmark it.
- Close and reopen the app. Verify saved progress.
- Complete assessment, practice, revision and retest.
- Check keyboard, back navigation, PDF picker and safe areas on a phone.
- Connect to the backend and test signup/login/logout.
- Confirm external source links open in the browser.

No connected device or configured Android virtual device was found during the initial environment check. Native runtime checks must be reported separately from bundle export or APK assembly.

