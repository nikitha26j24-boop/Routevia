# Routevia: Historic Trade Routes

Mobile-first cross-platform application built with **React Native (Expo)** under the **Culture & Heritage** domain.

## Features
- **Explore (Home):** Search bar, region/type filter chips (`All`, `Land`, `Maritime`, `Asia`, `Europe`, `Africa`), route cards, Route Detail screen with Famous Stops timeline, cultural impact, challenges, and an interactive 2-question Mini-Quiz.
- **Compare:** Side-by-side comparison of any two historic trade routes across Era, Type, Regions Covered, Key Goods, Approx. Distance, Main Challenges, and Cultural Impact, with note-taking saved to the Learning Log.
- **Learning Log:** Offline-persistent local storage (`AsyncStorage`) tracking explored routes (`X of 6 Routes Explored`), completion status, personal study notes, quiz scores, and saved comparisons.
- **About / Project Info:** Project metadata and dataset overview.

## Run Locally
```powershell
cd Source-Code
npm install
npx expo start
```

## Build & Export Android APK

### Option 1: Cloud APK Build via EAS (No Android Studio required)
```powershell
cd Source-Code
npx eas-cli@latest login
npx eas-cli@latest build -p android --profile preview
```
When the build completes, download the generated `.apk` from the Expo build link or copy it into `../apk/routevia-1.0.0.apk`.

### Option 2: Local Android Gradle Release Build (Requires Android SDK + JDK 17)
```powershell
cd Source-Code
npx expo prebuild --platform android
cd android
.\gradlew assembleRelease
```
The release APK will be generated at `android/app/build/outputs/apk/release/app-release.apk`.
