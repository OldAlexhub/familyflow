# FamilyFlow

FamilyFlow is a private parent-controlled family routine planner for Android. It helps parents create children, activities, weekly goals, chores, routines, local reminders, reports, and reusable program templates.

Tagline: Build better family routines, your way.

Developer: Old Alex Hub

Package name: `com.oldalexhub.familyflow`

## Features

- Today Board for planned blocks, chores, overdue items, and quick actions
- Children management with nickname, age range, color tag, notes, archive, and delete controls
- Smart Planner with a local planning engine for smart scheduling suggestions
- Editable preview schedule before a plan is approved
- Chores with frequency, due date, priority, optional reminder, and completion history
- Weekly Board with day cards, child filter, completion indicators, and quick reschedule
- Reports for weekly plans, child summaries, activity progress, chores, printable routines, JSON backup, and CSV export
- Program templates for school week, weekend, summer, winter break, Ramadan, reading, chores, screen time balance, sports, and custom routines
- Optional local reminders using Android notifications
- Optional app lock using Android device screen lock
- No ads, no subscriptions, no tracking, and no internet permission

## Offline-first

FamilyFlow works offline because all planning, schedules, validation, reminders, reports, and exports are handled locally on the phone.

## No login

FamilyFlow is a single-device private family planner. It has no parent account, no child account, no school account, and no login screen.

## No backend

FamilyFlow does not use Firebase, Supabase, MongoDB, cloud sync, external APIs, analytics, ads, messaging, or school integrations.

## No database

FamilyFlow does not use SQLite, Realm, WatermelonDB, or an external database. It uses AsyncStorage as simple private on-device key-value persistence.

## Local storage

The storage service lives in `src/services/storageService.js`. It safely handles:

- Loading all local data
- Saving all local data
- Recovering from missing keys
- Recovering from malformed JSON
- Validating imported backup shape
- Exporting a JSON backup
- Resetting all local data

## Smart Planner

The planner engine lives in `src/logic/smartPlanner.js`. It converts parent goals into minutes or sessions, validates dates, calculates valid planning days, checks existing schedule blocks, splits goals into blocks, scores candidate time slots, avoids conflicts, spreads weekly goals, and returns warnings when a goal does not fit.

The planner is deterministic and local. It does not call cloud AI or external APIs.

## Run the app

From the `familyflow` project directory:

```bash
npm install
npm start
npm run android
```

## Build debug

```bash
cd android
./gradlew assembleDebug
```

On Windows:

```powershell
cd android
.\gradlew.bat assembleDebug
```

## Build release

Use the release helper from the parent directory:

```bash
python release.py
```

The script detects Java and the Android SDK, writes `android/local.properties`, creates a local release keystore if missing, builds APK and AAB outputs, copies Play release files, and prepares docs, store assets, branding, signing notes, and screenshots.

## release.py usage

Run from the parent folder that contains `familyflow`:

```bash
python release.py --check-env
python release.py --generate-key-only
python release.py --skip-screenshots
python release.py --skip-build
python release.py --screenshots-only
python release.py --clean
python release.py --no-clean
```

## Check environment

```bash
python release.py --check-env
```

This prints the Java path, keytool path, Android SDK path, `ANDROID_HOME`, `ANDROID_SDK_ROOT`, `local.properties`, `sdk.dir`, adb path, Gradle wrapper path, and whether release builds should be possible.

If the build fails with “ANDROID_HOME is not set” or “SDK location not found,” run:

python release.py --check-env

release.py should automatically detect the Android SDK from Android Studio, write android/local.properties, and set ANDROID_HOME and ANDROID_SDK_ROOT for the build process. If detection fails, manually install Android Studio and confirm the SDK exists under the normal Android SDK location.

## Generate signing key only

```bash
python release.py --generate-key-only
```

The script creates `android/keystore/familyflow-release.keystore` and `android/keystore/keystore.properties` if they do not already exist. It never overwrites an existing release keystore.

## Keystore backup warning

Back up `android/keystore/familyflow-release.keystore` and `android/keystore/keystore.properties` in a secure private location. If the Play signing key is lost, future updates may be blocked depending on your Play App Signing setup.

Keystore files and passwords are local only and excluded by `.gitignore`.

## Capture screenshots

Open an Android emulator and launch FamilyFlow. Then run:

```bash
python release.py --screenshots-only
```

The script asks you to open each screen and press Enter to capture. Type `q` to stop. Screenshots are saved to `../releases/screenshots`.

## Google Play upload notes

- Upload `../releases/builds/FamilyFlow-release.aab` to Google Play Console.
- Use `store_assets/store-listing.md`, `short-description.txt`, `full-description.txt`, `promo-text.txt`, and `release-notes.txt` for listing copy.
- Use `PRIVACYPOLICY.md` as the policy source and publish it at your policy URL.
- Confirm the app has no internet permission in the merged manifest.
- Confirm Data safety answers say data is not collected or shared by the app.

## Notification permission notes

FamilyFlow requests `POST_NOTIFICATIONS` only for local Android reminders. The app still works if notification permission is denied. FamilyFlow does not request exact alarm permission and does not use emergency alarm wording.

## Android SDK troubleshooting

Install Android Studio and the Android SDK Platform Tools. If Gradle cannot find the SDK, run:

```bash
python release.py --check-env
```

The script searches common SDK paths, writes `android/local.properties`, and sets `ANDROID_HOME` and `ANDROID_SDK_ROOT` for the current build process.

## Troubleshooting

- If Metro cannot find a package, run `npm install`.
- If Gradle cannot find Java, install Android Studio or set `JAVA_HOME`.
- If the release build is unsigned, run `python release.py --generate-key-only`.
- If screenshots fail, confirm an emulator is running and `adb devices` shows the device.
- If local reminders do not appear, enable notifications for FamilyFlow in Android settings.
- If imported JSON fails, export a fresh backup and compare the top-level `data` shape.
