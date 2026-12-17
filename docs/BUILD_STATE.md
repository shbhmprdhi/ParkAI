# ParkAI build state

**Canonical GitHub repository:** https://github.com/shbhmprdhi/ParkAI

Updated: 2026-12-17 — M1.7 scanner, demo dashboard and M2.1 owner POS.

| Milestone | Status |
|---|---|
| Product and architecture planning | Canonical handoff committed |
| M0 Android AND Web foundation, CI and updater contract | Builds and signed alpha.11 verified, physical upgrade pending |
| M1 one-phone offline parking and web demo operations | Implemented, physical device acceptance pending |
| M2 connected owner console, desktop POS, auth/access | Binding, schema and Web client implemented, hosted setup and devices pending |
| M3 async sync and remote configuration | Not started |
| M4 Android ANPR and Web evidence/review | Not started |
| M5 Web administration, Data Vault/archives and Android polish | Not started |
| M6 optional IoT and slots | Not started |
| M7 hobby release | Not started |
| UPI | Deferred |

Single-phone All-in-one operation and a fully functional first-class Web owner console are mandatory acceptance gates; no second physical phone or laptop is required for standalone parking operations. Both platforms must progress from M0.

## Initial repository handoff

The existing owner-provided repository was inspected on 2026-12-16: public, default branch main, no initial branches or commits, write access confirmed. The planning documentation is initialized at canonical paths, not duplicated in a nested handoff folder. Original third-party reference images and video remain in the private handoff; use the public visual brief to begin, and request original references privately only if needed. No ZIP is required for a repository-connected agent.

No application source code, test runs, APK, signed release, Supabase project or Vercel deployment was created by this documentation handoff. No credentials are included. One public monorepo, Vercel Hobby, Supabase Free and GitHub Archive are finalized. JSONL backups, mutable release assets, owner deletion/restore/reset and archive encryption remain unimplemented. Do not claim provider settings or runtime behavior are verified.

Next: complete M0 build verification and reproducible dependency locking before M1. Owner must authorize external resource creation/publishing where required.

## Increment log template

- Date / branch / commit:
- Milestone:
- Changes:
- Commands executed and exact results:
- Artifacts/deployments verified:
- Not tested / blockers:
- Manual setup needed:
- Next concrete task:

## M0.1 — initial coordinated source increment (2026-12-16)

- Native Kotlin/Compose Material 3 All-in-one shell with Home, Operations, Review and Settings navigation; no operational records, camera or updater downloads yet. Next.js responsive owner console with distinct desktop operations, evidence, devices, access, Data Vault and settings navigation; no fake KPIs or live access. Shared palette and update metadata schema/preflight with 14 negative/positive fixtures. Separate secret-free read-only CI workflows, pinned action commits.
- Versions selected from Android official AGP 9.6 compatibility notes (Gradle 9.9.3, JDK 17, Kotlin 2.5.0, SDK 37), Compose BOM 2026.12.00 and activity-compose 1.13.0; npm Next 16.5.2 and React 19.3.1. Dependency resolution and compatibility remain unverified. TypeScript/type declarations pinned provisionally. Plain CSS for the first shell; Tailwind/shadcn integration deferred until package resolution.
- Verification: 14/14 metadata preflight cases passed in JavaScript execution environment using the same function and fixtures serialized into source. Local git ls-remote failed with Could not resolve host: github.com; node v22.16.0, npm 10.9.2, JDK 21 available; Android SDK and Gradle unavailable. No npm install, Next production build, Android build, device test or CI result verified at commit creation.
- No wrapper JAR or npm lockfile generated because dependency network is unavailable. CI uses pinned Gradle and temporary npm lock generation until the actual lockfile can be committed. No signed APK, deployment, account creation, secrets, or service charges. No user data or private references committed. M0 acceptance remains open.
- Next concrete task: inspect CI results, fix compile issues, generate and commit official Gradle wrapper + checksum and npm lockfile, verify both builds, add Android updater preflight parity tests, shared token drift check, and owner-approved signed release/updater trust configuration. Then M1 Room-backed one-phone operations and isolated Web demo POS.
- Reference: this M0.1 source commit in Git history; no release artifact exists at commit creation.

## M0.2 — CI correction and native updater preflight (2026-12-16)

- M0.1 commit: 08f2ce7df3799e43220e7dc5a12e21736d32b46fa64b9066035cf9058a38a605. Android CI run https://github.com/shbhmprdhi/ParkAI/actions/runs/49782436412 failed before Gradle compilation: sdkmanager: command not found (exit 127). Added SHA-pinned Android SDK setup action to Android CI. No assumption that SDK 37 availability or compilation is verified yet.
- Web CI run https://github.com/shbhmprdhi/ParkAI/actions/runs/49782436255 completed the 14-case shared Node test step successfully; package installation/build was still running when this increment was prepared.
- Added native typed-map update metadata preflight and 14 matching JUnit tests. No signed manifest parser, trusted keys or download/install path; native tests pending CI. Kotlin accepts only decoded Int/Long numbers at this boundary. Do not treat metadata-only as a trusted update.
- Next: verify new Android CI, Web production build, lockfile and Gradle wrapper; add single shared fixture loader and signature verification once trust configuration is available. M0 remains open.

## M0.3 — verified Web build and Android SDK setup repair (2026-12-16)

- M0.2 commit: 01b9d775eab775a8608089c2bb802e7dcdcc075d28f64867e57caaa463416f98. Web run https://github.com/shbhmprdhi/ParkAI/actions/runs/49782436255 completed successfully: 14 tests passed, 0 failed; npm temporary lock generation and npm ci succeeded (36 packages installed, audit reported 0 vulnerabilities at execution time); npm run typecheck and npm run build succeeded; Next.js 16.5.2 compiled and generated 3 static pages. Second Web run https://github.com/shbhmprdhi/ParkAI/actions/runs/49782631030 also succeeded. No browser/hardware acceptance or deployment verified.
- Second Android run https://github.com/shbhmprdhi/ParkAI/actions/runs/49782631003 failed in setup-android v3: obsolete package 'tools' not found, sdkmanager exit 1. Updated to verified SHA of setup-android v4.0.4 (Node 24, modern SDK tooling) and explicit stable platform/build-tools packages. Android Gradle compilation and native tests were skipped in both failed runs. Check the next Android run for actual results.
- Rechecked public free-plan docs: Vercel Hobby free for personal/non-commercial use (https://vercel.com/docs/plans/hobby); Supabase Free $0, 500 MB database, 1 GB file storage, inactivity pause (https://supabase.com/pricing); standard hosted GitHub runners for public repositories remain free (https://docs.github.com/en/billing/concepts/product-billing/github-actions). No external resources created, no billing enabled, no credentials requested. Account-specific quotas/settings not inspected.
- Next: verify Android SDK setup and compilation; if green, record exact lint/test/assemble results. Generate reproducible npm lockfile and official Gradle wrapper, then complete updater trust/error handling and authorized release setup. Do not mark M0 complete yet.

## M0.4 — stable Android SDK correction

- Previous main commit 9d375b682a0d707b56a196c15bd2d02cd2784465d0df4648f42a5790df35ac48; Android run https://github.com/shbhmprdhi/ParkAI/actions/runs/49782861636 failed at SDK installation: Failed to find package 'platforms;android-37'. No compilation occurred. Official platform notes and stable sdkmanager example document API 36 (https://developer.android.com/tools/releases/platforms, https://developer.android.com/tools/sdkmanager). AGP 9.4 uses Gradle 9.6.0 and build tools 36.0.0 (https://developer.android.com/build/releases/agp-9-4-0-release-notes). Selected API 36, AGP 9.4.0, Gradle 9.6.0, Kotlin 2.4.10; minimum API remains 29. Dependency resolution remains subject to CI.
- Web CI temporary lock generation is successful; added a one-time main-push-only log output of the generated public dependency lockfile to retrieve it through the repository connector, which has no local network. No application/runtime data or credentials in that output. Disable Next telemetry. Remove the temporary output and require npm ci after committing the actual lock.
- Next: inspect both runs, retrieve and commit lock, complete native compile and wrapper, then continue updater trust implementation. No owner input needed for these checks.

## M0.5 — reproducible tooling

- M0.4 source commit c704b8ac251eae375f7c92d4658788d32cf8cb54cb373bf73a1e87cbba5b7ac3. Web run https://github.com/shbhmprdhi/ParkAI/actions/runs/49785075828 passed the test and production build step; captured actual npm lock v3 (73 entries including root and optional platforms), checked direct pins, integrity fields and npm registry URLs, committed it. Removed temporary public lock log and fallback generation; npm ci is mandatory. Android run https://github.com/shbhmprdhi/ParkAI/actions/runs/49785075796 successfully installed API 36; Gradle step in progress when checked.
- Added Gradle wrapper scripts and JAR from official gradle/gradle v9.6.0 tag. Replaced upstream bootstrap RC URL with stable 9.6.0 distribution and official SHA-256 from https://gradle.org/release-checksums/. CI validates JAR against official checksum before execution, and uses ./gradlew. Actual wrapper validation/build pending. Upstream scripts/JAR retain upstream Apache license notices.
- Next: verify Android compile, wrapper, locked Web build, then implement signature primitive and trusted updater. No owner input required yet.

## M0.6 — Android dependency compatibility and signature primitive

- M0.5 commit 35b9f8c6d0d921f3f434e3bb7cc9683ebfe87044fc18612b8ff86405adb25c94. M0.4 Android run https://github.com/shbhmprdhi/ParkAI/actions/runs/49785075796 reached Gradle but failed :app:checkDebugAarMetadata: 11 AndroidX dependencies in latest Compose BOM require higher compile SDK. Switched to stable Compose BOM 2026.02.01 and Activity 1.12.4, expected API 36 compatibility; actual resolution/compilation pending. No disabled metadata checks or preview SDK.
- Added bounded ECDSA P-256 exact-byte detached manifest signature verifier and seven JUnit cases (ephemeral keys only). No configured trusted key, downloader or install path. Native test results pending.
- M0.5 CI run links https://github.com/shbhmprdhi/ParkAI/actions/runs/49785459575 and https://github.com/shbhmprdhi/ParkAI/actions/runs/49785459592; queued at initial check. Next verify wrapper checksum, actual compilation, locked Web build and signature tests. Owner participation not required until authorized signing/release/cloud setup. No services provisioned.

### M0.6 verification checkpoint

- Source commit b4f9c476be3a45130973bee5c6ceb2ab6bc71bc3a185626c3b813dca5e228990. Locked Web build https://github.com/shbhmprdhi/ParkAI/actions/runs/49785600591: npm ci installed 36 packages; audit reported 0 vulnerabilities at run time; 14/14 shared tests, TypeScript check and Next.js 16.5.2 production build passed. Prior locked Web run https://github.com/shbhmprdhi/ParkAI/actions/runs/49785459592 also succeeded.
- Android wrapper SHA-256 check passed in https://github.com/shbhmprdhi/ParkAI/actions/runs/49785459575, which was cancelled by the newer source push before final compilation. Latest Android run https://github.com/shbhmprdhi/ParkAI/actions/runs/49785600705 passed SDK setup and wrapper checksum, but Gradle was still running at verification checkpoint; native build, lint and 21 unit tests not yet claimed as passed.
- No owner action needed for code/CI. Future owner-controlled steps: authorize Vercel Hobby deployment and Supabase Free project when appropriate, provision owner-controlled signing/manifest keys and protected GitHub release secrets outside chat, then test install on an Android device. No actual service creation, release publishing or real data ingestion in this increment. Next concrete task: inspect latest Android run and fix any remaining issues before completing M0.

## M0.7 — Android CI green and installable preview pipeline

- Android run https://github.com/shbhmprdhi/ParkAI/actions/runs/49785600705 completed successfully: Gradle :app:lintDebug :app:testDebugUnitTest :app:assembleDebug, BUILD SUCCESSFUL in 2m 39s; no artifact was retained by that workflow. Web run https://github.com/shbhmprdhi/ParkAI/actions/runs/49785600591 also passed. Both native and Web source now build successfully in CI.
- Owner requested an installable APK and Vercel deployment. Added main-only debug APK upload (seven-day retention), Android apksigner verification and SHA-256 checksum, isolated debug package com.parkai.app.debug and ParkAI Preview label. Debug signing is not production signing; clean hosted runner keys may change, requiring uninstall for another preview. Do not use for actual parking data. No production release or signing key configured. New artifact CI pending at commit creation.
- Vercel access check returned HTTP 403 for scope shxbhm; existing connection needs owner team-access authorization. No project/deployment created; verify Hobby scope before creation, set root web/ and include shared source outside root. Owner requested deployment, but access consent is required. Supabase remains unconfigured.
- Next: verify artifact upload and provide install instructions; verify Vercel access/plan and deploy foundation without real data; complete M0 acceptance and start M1.

## M0.8 — in-app updater and signed beta contract

- Previous CI https://github.com/shbhmprdhi/ParkAI/actions/runs/49786556675 passed lint, native tests, assemble, apksigner and upload. Debug preview artifact https://github.com/shbhmprdhi/ParkAI/actions/runs/49786556675/artifacts/16993856180 (expires 2026-12-23); debug ID cannot update to production ID. Owner requested in-app updates with a bottom sheet, signed changelog, size, metered warning, skip/later, progress and Android installer. Reference kept private, original ParkAI UI.
- Implemented automatic launch/manual check for pinned-key beta builds, signed envelope, verified download with cancellation, package/cert/version checks and OS installation handoff. No downloader in untrusted/debug builds. Actual APK upgrade, restart and data retention require physical testing. Retry starts from zero; no background/resumable worker yet. Web settings links to releases without claiming device state. New CI pending; no signed release or configured key yet.
- Next: add owner-controlled release signing workflow and bootstrap instructions, verify native/Web build, configure key pair and release environment with owner, install first beta once. Vercel authorization previously outstanding; no deploy claimed.

## M0.9 — signed release automation

- Added owner-gated Android signed beta workflow: protected android-release environment, main-only dispatch/opt-in auto-publish, lint/tests/assembleRelease, persistent owner APK key, separate manifest signature, versioned prerelease APK + checksum, mutable authenticated beta channel envelope. Signing job has read-only contents; publish job has write access but no private signing secrets. No workflow runs with credentials on fork PRs.
- Corrected temp APK extension for archive parsing and limited progress state updates to percentage changes. Added key setup and bootstrap instructions in SECURITY_AND_CI.md. No private keys generated or stored, no beta published, no release workflow executed with secrets; runtime upgrade not yet verified. Prior source commit 7e70374269a1d39dc24233d9a520fcf2c3d8fe35a4e552f8e0d8fa9a24ddeabd CI launched. Next verify current Android/Web CI, configure owner secrets/variable, dispatch beta, install once and verify second signed update. No fees or Vercel provisioning.

### M0.9 verification checkpoint

- Signed-release source commit 2decd11ec1efad4bf20318f587c1af84c7f0ed37ce197dc195cb9ea4d62cd98b. Web CI https://github.com/shbhmprdhi/ParkAI/actions/runs/49790507554 completed successfully for the updater-linked Web settings change. Latest Android check https://github.com/shbhmprdhi/ParkAI/actions/runs/49790717326 passed SDK setup and wrapper verification; final Gradle configuration failed before compilation because numerous Maven dependencies (including previously resolved commons-io, Guava and Kotlin) were not found in configured repositories. Requested retry of failed jobs on the same run; no new app build verified yet. Earlier updater check cancelled by newer code push. No runtime updater test claimed.
- Release workflow https://github.com/shbhmprdhi/ParkAI/actions/runs/49790717325 skipped as intended: auto-publish is not enabled. Owner needs to set up persistent APK key and separate manifest key following SECURITY_AND_CI.md, dispatch signed beta, install once and verify a subsequent signed update. Debug artifact from M0.7 remains available but cannot join signed beta.
- Vercel shxbhm scope access now works (team and project listing succeeded, no ParkAI project found). Connector did not expose billing plan; owner confirmation of Hobby/no paid usage required before project provisioning. No project created. Supabase not configured.

## M0.10 — first Vercel deployment and updater CI verification

- Android updater source CI https://github.com/shbhmprdhi/ParkAI/actions/runs/49790717326 attempt 2 passed SDK/wrapper, :app:lintDebug :app:testDebugUnitTest :app:assembleDebug, APK signature verification and artifact upload. New preview https://github.com/shbhmprdhi/ParkAI/actions/runs/49790717326/artifacts/16993884553 (9,770,029-byte ZIP; expires 2026-12-23). Debug package remains separate; trusted updater is disabled without a pinned key. Signed release and real-device updater still untested.
- Owner confirmed Vercel Hobby and requested deployment. Created Git-linked parkai project in shxbhm, project ID prj_W9z2INFuvxC6WNOeoft9Eb8EM5te; root web/, Node 22.x, npm ci, npm run build, shared source outside root enabled, telemetry disabled, affected-project deployment option enabled. No custom domain, paid add-ons, secrets or Supabase resources configured. Production deployment dpl_A82XCtdVCXghxfUD9q6mWkNgg1Z1 from d0fb46e1635100f913ab1dedf8f3292825cda1532e1b638de876608cbb0796da reports READY; Vercel logs show Next 16.5.2, TypeScript passed, 3/3 static pages generated, 0 npm audit vulnerabilities at run time, build completed in 20s. Assigned production domain https://parkai-tau.vercel.app and alias https://parkai-shxbhm.vercel.app. Project dashboard https://vercel.com/shxbhm/parkai. Browser smoke/runtime log verification pending; current web is unconfigured foundation only. Owner plan confirmation relied on owner because connector does not expose billing.
- Owner has PC access and requested key setup. Do not generate/disclose permanent private keys in chat; use local trusted JDK/OpenSSL commands and owner GitHub environment secrets, as documented in SECURITY_AND_CI.md. Next: owner configures keys and dispatches signed beta; verify first release and subsequent signed in-place update, then M1. Supabase not configured; no live parking data.

## M0.11 — owner signing verification and first beta bootstrap

- Owner requested verification of entered secrets/variables and continuation if valid. GitHub connector does not expose environment/secret/variable metadata or workflow dispatch; direct read-only API attempts rejected by connector. Added early protected-environment preflight to signed release workflow: checks presence of five secret names and public variable without printing values, opens PKCS12 with password and alias, verifies manifest key curve and pinned public key match, signs/verifies a challenge. No key values retrieved by agent. Actual APK signing verifies private key usability after build.
- One-time main-push bootstrap is constrained to previous main SHA 2b0e3be29a21e2795d52063cf5a481690c9cb8048564a763b00f26542b92db3c and exact commit message; owner-authorized first beta only. Existing manual dispatch and opt-in automatic publishing rules remain. No need to set auto-release before first device test. Preflight/build/publish status pending at commit creation. If environment approval required, owner must approve on Actions; no bypass.
- Next: inspect preflight and release job, verify published APK and channel metadata; then install first signed beta and test subsequent upgrade. No real parking data yet.

- Initial bootstrap run https://github.com/shbhmprdhi/ParkAI/actions/runs/49795476056 failed workflow parsing before any jobs (plain YAML condition contained colon-space). Changed condition to a folded scalar and bound the retry to previous SHA b460f541abe30b01ddceaadacf7afdfa407bae822d2e6566c855ce39d097274a; no secrets accessed in failed run.

- Bootstrap retry https://github.com/shbhmprdhi/ParkAI/actions/runs/49795556287 (release run 3) passed the non-disclosing signing preflight: all six settings accessible, PKCS12 opened with configured alias/password, manifest P-256 public key matches private key, challenge signature verified. No secret values retrieved. Signed beta compilation/publishing still in progress at checkpoint; do not claim release until successful. Auto-release remains opt-in; install first beta and test subsequent update before enabling it.

## M0.12 — reference-led UI refinement and signed beta correction

- Owner supplied additional dark analytical dashboard and soft-blue mobile UI references and Dribbble dashboard search. Updated canonical visual brief, kept private images out of public repo. Implemented original responsive Web bento dashboard, icon navigation, parking lane schematic explicitly labeled illustrative, truthful unavailable metrics, connection shortcuts, theme toggle; Android rounded cards, line icons, touch-first navigation, optional light palette. Shared tokens updated. No live records, fabricated charts or unimplemented operation claims. Theme selection is session/activity state only. No new dependencies.
- Signed beta run https://github.com/shbhmprdhi/ParkAI/actions/runs/49795556287 passed signing preflight but failed Gradle task selection: :app:testReleaseUnitTest does not exist. Changed to known passing :app:testDebugUnitTest alongside lintRelease and assembleRelease; one-time retry constrained to previous main SHA 8a3ebeb4be7292065a25d64a8b66e2a7d14918f16bde2e9287d3928b1c3b0ce3 and exact commit message. No change to keys. New CI/publish pending; verify before claiming APK release.
- Next: verify Android/Web CI, Vercel deployment and signed release, test on owner phone, then M1. No paid services added.

## M0.13 / M1.1 preliminary parking core slice

- Redesigned Web CI https://github.com/shbhmprdhi/ParkAI/actions/runs/49798288090 passed. Vercel deployment dpl_7sMh5fQtcZefcbpm59iyaFhkAay6 READY, https://parkai-tau.vercel.app, source 01709d286ed6d453856fcf4d18448cb257397d00e491e3a0102affb480725826. Android release run https://github.com/shbhmprdhi/ParkAI/actions/runs/49798288108 passed signing configuration but failed Gradle dependency resolution (many previously available Maven artifacts not found). Requested retry of same failed job; no signed APK yet verified. M0 remains open for signed beta and device acceptance.
- Started unblocked M1 business rules while release CI retries. Added integer-paise free/started-hour tariff in Kotlin and TypeScript and one shared TSV of 17 boundary cases. JavaScript reference implementation passed all 17 in execution environment; committed Node and JUnit tests pending actual CI. Grace is full waiver up to threshold, full elapsed billed after; max bounds documented. Web Operations now contains explicitly isolated in-memory synthetic POS with entry, duplicate guard, fee quotation, separate settlement and passage, history and ticket UUID; no actual data, QR, persistence or network. Android Room and UI integration next; do not mark M1 accepted. New CI pending.
- Owner asked whether Supabase setup required: M2 only; no resources provisioned, no credentials requested. Supabase Free official billing currently lists 500 MB DB, 1 GB storage; low-activity projects may pause after a week. Use one Free project with RLS and owner GitHub OAuth later, no paid services. Next: verify CI/release, Room manual sessions/ticket persistence, QR, parity and device testing; prepare cloud schema only after core.

### M1.1 verification checkpoint

- Source e9035ab2636ae014174ff348be404704e810a7cf88fa467427892d70b769f179. Web CI https://github.com/shbhmprdhi/ParkAI/actions/runs/49799062174 completed successfully, including 14 updater cases, 17 shared tariff fixtures, locked install, TypeScript and Next.js build. Vercel production deployment dpl_49aeg3CxWESfZpiB9c23CYkZpx8U reports READY at https://parkai-tau.vercel.app; Web Operations demo is deployed, browser interaction not independently tested. Prior redesigned Android debug CI https://github.com/shbhmprdhi/ParkAI/actions/runs/49798288089 completed successfully. Latest native fee CI https://github.com/shbhmprdhi/ParkAI/actions/runs/49799062083 and signed release retry https://github.com/shbhmprdhi/ParkAI/actions/runs/49798288108 attempt 2 still compiling at checkpoint; no first signed APK or native parity pass claimed yet.

## M0.14 — signed beta publishing recovery

- Release run https://github.com/shbhmprdhi/ParkAI/actions/runs/49798288108 attempt 2: release lint, debug unit tests, release assembly, permanent signing, manifest signing, APK verification and artifact upload succeeded. Artifact https://github.com/shbhmprdhi/ParkAI/actions/runs/49798288108/artifacts/16999607849 contains signed alpha.4 (7,962,082-byte ZIP, expires 2026-12-23). Publish job verified artifact digest and APK checksum, then GitHub REST release creation returned HTTP 403 Resource not accessible by integration despite contents: write. No releases listed afterward.
- Likely root cause: alpha.4 source 01709d286ed6d453856fcf4d18448cb257397d00e491e3a0102affb480725826 predates the Web workflow changes committed on main in M1.1. Confirmed web-checks.yml differs between source and current main: true. GitHub documents that Actions GITHUB_TOKEN cannot create releases targeting commits with differing workflow files relative to default branch: https://docs.github.com/en/rest/releases/releases#create-a-release. Cannot prove this is the only permission issue until a fresh release succeeds.
- Added prepublication current-main SHA guard and triggered one-time owner-authorized bootstrap on current main. No broad PAT, new signing keys, or permission escalation. Do not advance main while this initial release is building. Verify versioned APK and android-channel-beta/update.json publicly available before claiming automatic update delivery. If failure persists on unchanged main, inspect repo Settings → Actions → General / tag rules; owner may need to authorize a narrower recovery. Auto-release still opt-in pending first real-device update test.
- M1 native fee CI https://github.com/shbhmprdhi/ParkAI/actions/runs/49799062083 passed. No real device or Room acceptance claimed. No paid service changes.

## M1.2 — Web demo session management

- Owner requested continued Web work while the signed release builds. Work isolated on web/m1-session-management in existing repository so main SHA remains fixed during release f0068bc909ad430a8da23fbb8c821b4583e436dd2a317f8370d5755b3a3c6d48; do not merge before signed publishing completes. No Android source changes or release secrets.
- Replaced component-local POS transitions with tested pure TypeScript ledger functions; demo-only synthetic IDs, bounded 500 records, immutable tariff snapshots (free/started-hour, grace/cap), duplicate and stale quote/settlement/exit guards, separate cash/free settlement and confirmed passage. Tab-scoped sessionStorage survives navigation/refresh; invalid storage blocks actions until explicitly reset, storage errors fail before success. No real vehicle input, no server or cloud storage, no gate/payment. Browser tab close can clear data. Demo capacity 12; filtered/paginated history, occupancy and settlement metrics, print-ready watermarked ticket (QR not implemented), explicit demo reset, mobile responsive controls. No dependencies added. 13 new ledger tests plus existing fee/update tests; branch CI and preview pending.
- Next: verify branch CI and browser interactions, merge after release completion, deploy production; continue Android Room core, QR and connected owner authentication in later increments. No Supabase setup needed yet, no new fees.

### M0.15 / M1.2 verification checkpoint

- Signed release run https://github.com/shbhmprdhi/ParkAI/actions/runs/49815174322 completed successfully, both signed-build and publish jobs green. GitHub Releases API confirms https://github.com/shbhmprdhi/ParkAI/releases/tag/android-v0.1.0-alpha.6 with 21,981,570-byte APK https://github.com/shbhmprdhi/ParkAI/releases/download/android-v0.1.0-alpha.6/ParkAI-0.1.0-alpha.6-universal.apk, SHA256SUMS.txt and update.json. Public beta pointer asset https://github.com/shbhmprdhi/ParkAI/releases/download/android-channel-beta/update.json exists. Source f0068bc909ad430a8da23fbb8c821b4583e436dd2a317f8370d5755b3a3c6d48, same owner keys. Actual installation, update check and in-place upgrade on physical device remain unverified. Owner should install alpha.6 directly once. Auto-release remains opt-in pending physical update test; no new secret needed.
- PR https://github.com/shbhmprdhi/ParkAI/pull/1 completed Web CI https://github.com/shbhmprdhi/ParkAI/actions/runs/49815930121 successfully (14 updater tests, 17 fee fixtures, 13 ledger tests, locked npm ci, TypeScript, Next build). Prior branch check https://github.com/shbhmprdhi/ParkAI/actions/runs/49815827371 also passed. Vercel preview dpl_FXTgeXhy4A4XHr3n6sbAKHenoo34 READY; preview https://parkai-hxct72swb-shxbhm.vercel.app. After release success, PR squash merged into main 1bbd3e35430a216e859317c1715b56b2c3d8ec3b7822c1b3658c530a30d8e33c. Production redeploy pending at checkpoint. Browser interaction and print testing remain pending; no real parking records.
- Next: verify production deployment and user installs alpha.6; implement Android Room sessions, QR, and subsequent signed beta upgrade test, then connected Web M2. No cloud provisioning or fees incurred.

## M1.3 — native Room manual operations

- Added Room 2.8.4 (stable compatible candidate; Java DAO/entity annotation processing to avoid introducing KSP version coupling) with version-1 private SQLite DB, unique open-plate index per isolated demo/actual workspace, no destructive fallback. Manual entry (including blank/no-read), frozen tariff snapshot, 5-minute quotation, revision-guarded separate cash/free settlement and confirmed exit. Android Home derives open/awaiting-exit counts and today's IST entries/cash, Operations offers search/pagination and opaque ticket IDs. Demo default; actual mode explicitly selected; no data uploaded. No QR, backup, cloud sync, camera/ANPR or capacity setup yet. Nine new native rule tests. Database schema export generated by compiler; capture and commit schema from successful build before future migration. Room runtime and build compatibility pending CI; real-device restart and transactional acceptance pending.
- Previous merged Web CI https://github.com/shbhmprdhi/ParkAI/actions/runs/49816114470 passed. No changes to owner signing keys. Existing alpha.6 remains published; do not claim new APK until signed CI and release verify. Supabase still not required for this slice.

## M1.4 — Web demo reports

- Added Reports navigation and an isolated demo analytics view from the same tab-scoped session ledger. Seven/30-day IST buckets, separate confirmed exits and cash settlement dates, mean closed duration, traffic chart with exact daily table, empty/unavailable states, refresh and responsive layouts. Four new reporting tests include midnight boundary, future records, empty data and range selection. No third-party dependency, no fabricated analytics or real records. Web CI and Vercel deployment pending at commit creation.
- M1.3 Android debug CI https://github.com/shbhmprdhi/ParkAI/actions/runs/49843329122 still in progress at previous check. First signed alpha.6 remains valid; do not claim new signed beta without release verification.

### M1.3/M1.4 verification checkpoint

- Web CI https://github.com/shbhmprdhi/ParkAI/actions/runs/49843584888 completed successfully: 14 updater, 17 fee, 13 demo session and four reporting tests (48 total), locked npm install, TypeScript and Next.js build. Vercel production deployment dpl_CbGtEwxbGvghMHwNgtzkVB4Rtenk READY with production alias https://parkai-tau.vercel.app. Browser interaction/printing still not independently tested.
- Android M1.3 source a1e24c400b72af2546bf09f96d692e8be076a0550c043b7572f7b4edc72c3858, debug check https://github.com/shbhmprdhi/ParkAI/actions/runs/49843329122 in progress at checkpoint. New one-time release bootstrap from current main, subject to existing signing/build/test/publish gates; no auto-release variable change. Added release CI output of generated Room v1 schema (code only, no actual records) for later commit and migration review. Keep main stable during signing. No native DB execution/physical acceptance claimed. Alpha.6 remains the verified public signed APK until new release succeeds.
- Owner should install alpha.6 if not yet installed and try next signed beta through Settings → Check for updates when published. Use synthetic demo first. Next: verify native compile, capture generated schema, test database persistence/restart and actual in-place upgrade, implement QR tickets on both platforms. No Supabase setup required yet.

## M1.5 — isolated Web Data Vault preview

- Native Room debug CI https://github.com/shbhmprdhi/ParkAI/actions/runs/49843329122 passed. Signed alpha.8 release https://github.com/shbhmprdhi/ParkAI/actions/runs/49843888188 still running at start of increment; main kept stable by branch web/m1-demo-vault.
- Implemented Data Vault demo: measured serialized tab-local ledger bytes (not provider quota), synthetic JSONL + separate JSON manifest download, exact SHA-256 check, bounded file parsing, allowlisted validated session reconstruction, empty-ledger-only restore with typed confirmation, closed-session targeted cleanup with search/selection/typed consent and stale snapshot guard. No real records, evidence, cloud access, archive upload, encryption or schedules. Production archive contract unchanged; this is a deliberately limited synthetic plaintext preview. Seven new tests; CI and preview pending. Browser file handling/interaction acceptance pending. No paid services or new credentials.

### M1.5 verification checkpoint

- Android signed release https://github.com/shbhmprdhi/ParkAI/actions/runs/49843888188 completed successfully (release lint, native unit tests, release assembly, Room schema generation, APK signing/verification, signed envelope and publish). GitHub Releases API confirms alpha.8 direct APK (22,641,387 bytes) https://github.com/shbhmprdhi/ParkAI/releases/download/android-v0.1.0-alpha.8/ParkAI-0.1.0-alpha.8-universal.apk plus checksum and signed manifest. Beta channel pointer updated at https://github.com/shbhmprdhi/ParkAI/releases/download/android-channel-beta/update.json. Owner can test alpha.6 → alpha.8 in-app upgrade; real-device update, database persistence and UI not yet independently tested. Auto-release still opt-in pending device acceptance.
- Preserved actual compiler-generated Room schema v1 from signed CI job 153584508685 at android/app/schemas/com.parkai.app.ParkingDatabase/1.json, identityHash dabf6ba2991e37f2662514980d86f21e. This is schema-only, no records. Future migrations must preserve it.
- Web PR https://github.com/shbhmprdhi/ParkAI/pull/2 passed checks https://github.com/shbhmprdhi/ParkAI/actions/runs/49844677939 (55 tests total: 14 updater, 17 fees, 13 lifecycle, four reports, seven vault; typecheck/build). Vercel preview dpl_AX3DGZ7s9Yavg8t9yPKd1vijFBbS READY. Merged after signed release success into 636c3db73bf7a9473bfb35f349a834e46899003e6574d3dfd3118af3c368e006; production deployment pending at checkpoint. No live auth, cloud/actual archive or browser E2E claim.
- Next: verify production deploy; cross-platform QR tickets, device acceptance and DB persistence/migration tests; then M2 Supabase owner auth, RLS and device pairing. No new secrets or fees.

## M1.6 — cross-platform parking QR ticket

- Added shared opaque versioned PARKAI:1:D/A:UUID ticket contract and 10 shared parser fixtures; rejects wrong workspace, malformed UUIDs, unknown version, arbitrary URLs/payment payloads. QR does not authenticate holder, authorize payment/gate or transfer real data. Exact lookup remains local/tab-only until sync. Added actual local QR rendering on both platforms, printable Web ticket QR, paste/scanner-text lookup; camera scanning and physical decode acceptance pending. Android ZXing core 3.5.4 (Apache-2.0), Web qrcode-generator 2.0.4 (MIT), pinned, no remote QR service. npm lock entry integrity sourced from existing public lock and must pass npm ci registry verification. Android unit test decodes generated matrix via ZXing. CI/build pending; no new APK claimed. No Room schema changes. Sources: https://central.sonatype.com/artifact/com.google.zxing/core/3.5.4 and https://www.npmjs.com/package/qrcode-generator. No paid services.

## M2.0 — preliminary owner-only cloud schema (not deployed)

- Added initial Supabase migration for owner workspaces, sites, versioned tariffs, sessions, cash/free settlement and audit with default-deny RLS, composite tenant FKs, scoped security-definer RPCs, revision checks, idempotent entry, server-clock fee recalculation and separate confirmed passage. Disposable PostgreSQL 17 CI with synthetic auth roles tests owner isolation, anonymous denial, direct write denial, duplicate and repeated settlement prevention, audit and sample fee cases. Actual Supabase auth/PostgREST, pairing, evidence and sync remain pending. No live project provisioned. M1 remains open for real-device acceptance.
- M1.6 Web run https://github.com/shbhmprdhi/ParkAI/actions/runs/49845712981 passed ticket fixtures but failed npm ci EINTEGRITY for QR library: external lock checksum differed from fetched tarball. Added official registry metadata check in CI to diagnose; do not bypass integrity or trust unexpected hash alone. Android QR CI https://github.com/shbhmprdhi/ParkAI/actions/runs/49845712954 still pending at checkpoint. No new signed release claimed. Current signed alpha.8 remains available. 

- Official npm registry metadata query in run 49846153589 returned qrcode-generator 2.0.4 dist.integrity sha512-mZSiP6RnbHl4xL2Ap5HfkjLnmxfKcPWpWe/c+5XxCuetEenqmNFf1FH/ftXPCtFG5/TDobjsjz6sSNL0Sr8Z9g==, exactly matching the fetched archive checksum. Corrected the pinned lock using this independently retrieved metadata (npm ci integrity checks remain enabled); removed temporary query step. Tightened SQL session constraints to disallow NULL settlement/exit times in settled/closed states. New CI pending.

### M1.6 / M2.0 checkpoint

- Native QR CI https://github.com/shbhmprdhi/ParkAI/actions/runs/49845712954 completed success, lint, tests (including shared parser and ZXing decode roundtrip), assembly and debug artifact. One-time signed beta build from current main authorized by ongoing beta development; keep main stable during signing. Auto-release remains opt-in; physical camera scanning not implemented and in-app upgrade still unverified by owner.
- Initial database CI https://github.com/shbhmprdhi/ParkAI/actions/runs/49846153594 passed disposable PostgreSQL authorization and transaction tests. Tightened-constraints run https://github.com/shbhmprdhi/ParkAI/actions/runs/49846313048 and corrected QR Web build https://github.com/shbhmprdhi/ParkAI/actions/runs/49846313668 pending at checkpoint. Prior QR deploy failed npm integrity; existing deployed Web remains available. Vercel redeploy pending. No live Supabase or OAuth configured. Next: verify signed release and Web/DB CI; implement camera QR lookup, local persistence acceptance, owner bootstrap/auth and device pairing on an owner-approved free Supabase project. No additional service costs.

## M1.7 · Local operations (2026-12-17)

Verified signed alpha.11 release assets and successful Actions run 49846447932 for the previous QR build. Web 49846313668 and database 49846313048 passed. New work on build/parking-operations adds opt-in rear CameraX 1.5.3 QR scanning with ZXing, local per-workspace capacity, and a manual no-read queue. Resolution is one-way, records the review timestamp and increments revision without changing payment or occupancy. Room v1 → v2 adds a nullable timestamp. No destructive fallback. Host SQLite migration/reopen test passed via python3 android/check-migration.py. Added native padded-frame and workspace tests. Native CI, generated schema v2 capture, physical camera and signed upgrade acceptance remain pending. No ANPR or photo retention in this scanner.

- Android PR head 0260ae06f548270bfe98ee8300ab674c7f86ccfdbb923c991a8ffc57ff4fd263 passed lint, unit tests, debug assembly and host migration smoke tests in run 50044070479. Enable the same seven-day debug preview for same-repository pull requests. No release signing access. Inspect generated Room schema before finalizing.

## M2.1 · Owner binding (2026-12-17)

Second migration gates reads and operational RPCs on both owner UID and a private administrator-provisioned binding to a GitHub provider ID. Existing workspaces require explicit binding. Setup is described in supabase/README.md. Applied bootstrap, both migrations and tests/parking_core.sql to a disposable local PGlite instance. All statements passed, including denied self-provisioning, inaccessible binding rows, unbound accounts and changed identity. Hosted Supabase, GitHub OAuth and connected device tests still require separate configuration.

### M1.7 / M2.1 · Web console and verification

- PR #3 native build 6351074fa561396a49f1db9d4e7a5dff83d1d09c3f3194c98cbf608431c2d061 passed lint, JVM tests, debug build, schema generation, SQLite checks, signing verification and upload in [run 50044886487](https://github.com/shbhmprdhi/ParkAI/actions/runs/50044886487). [Debug APK zip](https://github.com/shbhmprdhi/ParkAI/actions/runs/50044886487/artifacts/17111370896) expires December 24. Room v2 schema captured from job 154276241583, identity a991b44f362868ffbc85f5d40f0f47a9. Debug is separate from signed alpha.11.
- Web uses a synthetic week generated through the session rules once for an absent tab ledger. Reset preserves the empty ledger. Each synthetic vehicle ID maps to a demo bay. New overview, recent tickets, cash trend, QR camera, responsive POS and separate GitHub PKCE owner panel backed by M2.1. Owner operations use database authorization and revision-checked RPCs. No live OAuth or device services configured.
- Node 22.16.0 locked npm ci, 67 Node tests, tsc --noEmit and Next.js production build passed. Python Playwright Chromium ran web/tests/demo_browser.py against the production build and passed 360, 390, 768, 1050 and 1350 px navigation, duplicate rejection, reload, workspace rejection, rendered QR via simulated camera and track stop, print CSS visibility, checkout through passage, export, reset and restore. No physical printer or camera test.
- The documented Vercel project and prior deployment returned 404 under the connected Hobby account. Linked the same GitHub repo to parkai with web/ root, Next.js and shared source enabled. Initial deployment dpl_22uiSJVe1R7MTsWbtQuS3mLXLbFy reached READY and returned HTTP 200. Updated deployment pending at commit creation.
- Next: validate physical QR and signed migration on a test device, configure the approved free Supabase project and provider using supabase/README.md, test the live access boundary and add narrow, expiring device enrollment. Keep real records out of demo and CI.
