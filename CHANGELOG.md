# Changelog

## M1.6 — signed QR ticket beta

- Real offline parking QR codes and opaque ticket lookup on Android, with cross-platform workspace validation.
- Native QR round-trip and parser tests passed; signed build queued. Camera scanning and actual-device upgrade acceptance remain pending.

## M2.0 — cloud database groundwork (not deployed)

- Added owner-only PostgreSQL migration, RLS, transactional entry/settlement/exit RPCs and disposable DB authorization tests. Live Supabase setup and auth integration pending.
- QR fixture tests passed; Web package integrity mismatch under investigation. No integrity bypass.

## M1.6 — QR parking tickets

- Added real locally generated parking QR codes on Android and Web, versioned opaque payload with demo/actual isolation, manual/scanner-text lookup and shared parser fixtures. No payment QR, no camera scanner yet. Build checks pending.

## M1.5 verification — alpha.8 and demo Data Vault

- Published signed alpha.8 APK and beta channel update manifest. Room schema v1 captured from release CI and committed. Device update and persistence testing pending.
- Demo Data Vault passed seven tests (55 total Web tests), preview READY and PR merged. Production redeployment pending.

## M1.5 — synthetic Web Data Vault preview

- Added demo-only JSONL/manifest backups, checksum validation, empty-ledger restore, targeted closed-session cleanup and seven tests. No real data or cloud credentials. Native Room debug CI passed; signed release still in progress at start.

## M1.4 verification / signed offline beta gate

- Triggered one-time signed beta build for offline parking operations and added generated Room schema capture for migration review. Native build and publication not yet verified; physical acceptance pending.

## M1.4 — Web demo analytics

- Added dedicated Reports view with IST daily entries/exits, recorded cash, average closed stay, 7/30-day activity chart, exact table and four automated tests. Isolated tab-local synthetic data only. All 48 Web tests passed; Vercel production deployment READY.

## M1.3 — Android offline parking core

- Added Room-backed manual session records, separate demo/actual workspaces, entry/fee/settlement/exit, local counts and searchable history. Nine native lifecycle tests added; build and device acceptance pending.

## M0.15 — first public signed Android beta

- Signed alpha.6 APK and authenticated update envelope successfully published to GitHub Releases. Direct APK download available; real-device installation and in-place update testing pending.

## M1.2 — Web demo session management

- Added tab-persistent synthetic POS ledger, validated lifecycle, frozen tariff settings, grace/cap, occupancy and settlement counters, printable demo tickets, searchable paginated history and explicit reset. No real data or payment/gate actions.
- Added 13 lifecycle and storage tests passed in Web CI; preview deployment READY, PR merged after Android release. Production redeployment pending.

## M0.14 — signed beta publishing recovery

- Verified first signed release build and artifact; GitHub release creation failed HTTP 403 after main advanced with workflow changes.
- Added current-main provenance guard and initiated fresh signed build from current main. No new secret required for this attempt. Native fee CI passed.

## M0.13 / M1.1 — shared parking fee rules and isolated Web POS

- Verified redesigned Web CI and Vercel READY. Signed Android build failed dependency resolution; retry requested.
- Implemented shared free/started-hour fee rules in Kotlin/TypeScript with 17 common fixtures; 17 Web fixtures and Web production build passed in CI; native parity pending.
- Added functional synthetic in-memory Web demo POS, duplicate guard, fee calculation, separate cash/free settlement and passage confirmation, and session ledger. Deployed Web demo to Vercel READY; browser acceptance, Android persistence and QR still pending.

## M0.12 — refined cross-platform design

- Added original dark bento Web dashboard, responsive layout, parking schematic, line icon navigation, optional soft-blue light theme and truthful unavailable metrics.
- Refined native Android cards, navigation and appearance settings; retained updater.
- Corrected release workflow test task after signed build failed task selection; retry pending.

## M0.11 — signing configuration preflight

- Added non-disclosing verification of required signing configuration and manifest signature challenge before release build. Initiated one-time owner-authorized beta bootstrap; publishing depends on passing checks.

## M0.10 — first Web deployment and updater build verification

- Vercel Hobby project parkai created with owner confirmation; initial production foundation deployment READY at https://parkai-tau.vercel.app.
- Android updater source passed retry of lint, unit tests, debug assembly and APK artifact upload. Signed beta remains gated by owner-controlled keys and physical-device testing.
- Added Windows signing setup details to the canonical security guide.

## M0.9 — owner-gated automatic signed beta releases

- Added main-only signed APK build, authenticated beta channel and opt-in automatic release workflow. Release keys remain owner-controlled; no release published yet.
- Improved updater download progress and private APK staging. Added secure bootstrap instructions.

## M0.8 — native in-app updater

- Verified previous debug APK artifact and added signed beta update envelope, launch/manual checks, original update sheet, progress/cancellation, APK integrity/identity verification and OS installer handoff. Release key setup and device validation pending.
- Added Android release link and explicit unavailable device update status to Web settings.

## M0.7 — verified Android build and preview artifact pipeline

- Android lint, unit tests and debug APK assembly passed in GitHub Actions; Web production build also passed.
- Added main-only checksum-verified, debug-signed APK artifact for testing; isolated debug application ID and preview label. Artifact upload pending new CI. No production signing or release.
- Vercel requested by owner; team scope access authorization required before deployment.

## M0.6 — Android dependency compatibility and signature primitive

- Locked Web CI passed npm ci, 14 shared tests, TypeScript and production compilation. Official Gradle wrapper checksum verified in CI; latest Android compile remains pending.

- Pinned a stable earlier Compose BOM and Activity line after API 37 metadata requirements prevented Android compilation with API 36.
- Added native exact-byte ECDSA manifest signature verification primitive and seven tests; no trusted release key configured or download/install authorized.

## M0.5 — reproducible tooling

- Committed CI-generated npm lockfile and switched to mandatory npm ci.
- Added official Gradle wrapper and pinned distribution/JAR integrity checks.

## M0.4 — stable Android SDK correction

- Switched Android compilation/target to stable API 36 and matching build tools after API 37 was unavailable in CI. Updated compatible AGP/Gradle/Kotlin pins; build pending.
- Disabled Next telemetry and added temporary main-only public dependency lock capture to enable reproducible npm CI.

## M0.3 — verified Web build and Android setup repair (2026-12-16)

- Verified Web CI dependency installation, all 14 shared tests, TypeScript checks and Next.js production build; second Web CI run also succeeded.
- Updated Android SDK setup action to pinned v4.0.4 and explicit stable packages after the old action tried to install a removed SDK package. Android compilation and native tests remain unverified.

## M0.2 — CI correction and native updater preflight (2026-12-16)

- Fixed missing Android SDK setup identified by the first CI run; native build verification pending.
- Added native updater metadata preflight and 14 corresponding JUnit tests; installation remains disabled until trust verification is implemented.
- First Web CI shared Node test step passed; production build result pending at commit creation.

## M0.1 — coordinated foundations (2026-12-16)

- Added native Android All-in-one Compose shell and responsive Next.js owner console, with honest unconfigured states and functional navigation.
- Added shared design palette, versioned updater metadata contract and 14 preflight cases (passed in JavaScript execution environment; not a signature or APK verification).
- Added independent secret-free Android/Web CI workflows. Full builds, dependency locks, wrapper, signing and cloud setup remain unverified/pending; see BUILD_STATE.md.

## Canonical repository initialization — 2026-12-16

- Initialized the existing public shbhmprdhi/ParkAI repository with canonical v2.1 planning documents; no duplicate handoff import is needed.
- Updated repository-only starting instructions; third-party references remain in the private handoff, with public text visual brief.
- Documentation only. No Android/Web code, build, releases, provider setup or deployment verified.

## Planning handoff v2.1 — 2026-12-16

- Made single-phone standalone All-in-one operation the default and mandatory core acceptance gate; additional devices/cameras/POS/IoT hardware optional.
- Promoted ParkAI Web to primary owner command, access, device administration, desktop POS and evidence/file/archive control console, with equal product priority.
- Reworked M0–M5 for coordinated Android/Web delivery, removed optional browser POS and mandatory multi-device acceptance.
- Aligned master plan, agent rules, build state, visual brief, Data Vault, security and single build prompt. No implementation or remote changes made at planning stage.

## Repository link update — 2026-12-16

- Recorded the owner-provided canonical repository: https://github.com/shbhmprdhi/ParkAI. No implementation or remote changes made at planning stage.

## Planning handoff v2.0 — 2026-12-16

- Finalized one public monorepo, Vercel Hobby + Supabase Free + GitHub Archive.
- Added Data Vault contract, JSONL backups, optional evidence, mutable release assets, encrypted real archives by default, deletion/restore and no-resurrection semantics.
- Added public-repo secrets/CI policy, direct public signed APK updates, separate release streams, private reference separation and fresh build prompt.
- Retained prior Android/web/AI, local-first, GPIO/IoT, zero-cost and deferred UPI decisions.
- Documentation only; no build, deployment or code milestone completed.

## Unreleased · 2026-12-17

- Android can scan a ticket locally, configure occupancy limits and resolve blank plates with revision checks. Added a non-destructive v1 SQLite upgrade and reopen test.
- Same-repository PR builds now package the isolated, debug-signed app for testing.
- Added administrator-only site bootstrap and GitHub identity binding. Existing owner access stays blocked until an administrator verifies and binds the GitHub ID.
- Added a responsive tab-local parking layout, cash history, recent tickets, camera QR lookup, a separate configurable owner POS and browser regression coverage. No real data is seeded. Owner configuration remains opt-in.
