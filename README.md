# ParkAI — final development handoff v2.1

**Canonical GitHub repository:** https://github.com/shbhmprdhi/ParkAI

Personal/family smart parking with two first-class products: a standalone native Android application (All-in-one on one phone by default) and the primary owner command, desktop POS, access, administration and file/data-control web console on Vercel. Both are developed together; extra devices and hardware are optional. M0.1 native Android and Web foundation source is present. Both Android and Web CI builds verified; first Web deployment READY at https://parkai-tau.vercel.app. Android signed beta setup pending. See BUILD_STATE.md.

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
- Web: Node 22.16.0, npm. From web/ run npm ci, npm run dev, npm run typecheck and npm run build. No cloud credentials needed for the unconfigured shell. Vercel root will be web/; deployment not authorized or performed.
- Shared preflight tests: node --test shared/contracts/update-metadata.test.mjs from repository root.

### Android test preview

On successful main-branch Android checks, download the ParkAI-debug-apk artifact from GitHub Actions (sign in; seven-day retention), extract the ZIP, and install ParkAI-debug.apk on Android 10+. It is debug-signed, isolated as com.parkai.app.debug, and intended only for foundation UI testing; later debug builds can require uninstall, which erases preview data. No live parking operation or production updater is enabled.
