# ParkAI

**Canonical GitHub repository:** https://github.com/shbhmprdhi/ParkAI

ParkAI is a personal parking app for Android with a Next.js owner console. **Use synthetic data for this preview.** No cameras are activated automatically.

- **Web** opens a tab-local demo with 12 bays. Choose an empty space for entry or a parked car to open its ticket. Calculate the fee, record cash or free parking, then separately confirm passage. Reset in Operations to start empty. Export and restore through Data Vault. Demo state never syncs to Android.
- **Android** offers standalone Room sessions, capacity, manual no-read review and local ticket scanning. [Signed alpha.11](https://github.com/shbhmprdhi/ParkAI/releases/tag/android-v0.1.0-alpha.11) predates the scanner and review changes. Use the isolated debug APK below for these changes.
- **Owner access** is disabled until a private Supabase project and GitHub OAuth are configured. See [owner setup](supabase/README.md). The Access tab contains the separate cloud POS. Device pairing, cross-device sync, ANPR and encrypted cloud archives are still pending.

Start with [AGENTS.md](AGENTS.md), [master plan](docs/PARKAI_MASTER_PLAN.md), [build state](docs/BUILD_STATE.md), [Data Vault](docs/DATA_VAULT.md), [security and CI](docs/SECURITY_AND_CI.md), and [visual brief](docs/VISUAL_REFERENCES.md). The ready-to-use coding prompt is [START_BUILD.md](docs/START_BUILD.md).

One public monorepo, Vercel Hobby, Supabase Free, GitHub Archive; target ₹0 service costs. Public source and APK/model releases, authenticated owner controls, JSONL + optional compressed image backup assets, encrypted real archives by default, owner-managed deletion. No UPI implementation, CCTV or continuous video storage.

## Setup / handoff

1. Use this existing repository on its default branch. Inspect current files and implementation status; never create a replacement repository or re-import duplicate handoff files.
2. Original screenshots and video remain in the private handoff ZIP outside this public repository; redistribution rights are unverified. The public text visual brief is sufficient to start design work; request the original references privately only if needed.
3. Connect this repository to a repository-capable coding agent and instruct it to read AGENTS.md and docs/START_BUILD.md, then begin the first unfinished milestone in docs/BUILD_STATE.md.
4. Configure credentials in provider settings only when needed. See the security contract. No actual account configuration, license grant, model download, deployment or signing key is supplied.

GitHub is the canonical implementation history. Update BUILD_STATE.md after each increment.

## Local foundation development

- Android: JDK 17, Gradle 9.6.0, Android SDK 36/build-tools 36.0.0. From android/ run ./gradlew :app:lintDebug :app:testDebugUnitTest :app:assembleDebug (Windows: gradlew.bat). Wrapper checksum verified in CI. Open android/ in compatible Android Studio.
- Web: Node 22.16.0, npm. From web/ run npm ci, npm run dev, npm run typecheck and npm run build. No cloud credentials needed for the unconfigured shell. Vercel uses web/ with shared files outside that root included. Run npm test for contract and ledger tests. With the production server on 127.0.0.1 port 3124, run python tests/demo_browser.py using Python Playwright and Chromium.
- Shared preflight tests: node --test shared/contracts/update-metadata.test.mjs from repository root.

### Android test preview

On successful main-branch or same-repository PR Android checks, download the ParkAI-debug-apk artifact from GitHub Actions (sign in; seven-day retention), extract the ZIP, and install ParkAI-debug.apk on Android 10+. It is debug-signed, isolated as com.parkai.app.debug, and intended only for testing with synthetic records; later debug builds can require uninstall, which erases preview data. The release updater is disabled in debug builds.
