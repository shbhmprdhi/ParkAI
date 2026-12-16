# ParkAI — public repository, credentials and CI/CD

**Revision 2.1 · 2026-12-16 · Planned**

One public GitHub monorepo for Android, web, schema, contracts, licensed models, docs and releases. Vercel Hobby (`web/`) hosts the first-class central owner console with desktop operations, access/device administration and data/file/backup controls. Android is a standalone All-in-one field application; extra devices are optional. Supabase Free handles GitHub owner auth, workspace-isolated PostgreSQL, private image storage and optional realtime. GitHub archives are independent copies, not the source of truth for operational data. See DATA_VAULT.md. No paid services or automatic upgrades. Hardware/internet are available.

## Visibility and credentials

Public source does not grant operational access. All dashboard/device controls require backend authorization. Keep live database and buckets private; only intended publishable configuration can appear in client code. Supabase RLS default deny, stable GitHub provider ID allowlist, device scope/expiry/revocation, secure OAuth redirect/PKCE, rate-limit pairing, CSRF protection for cookie mutations. Never use username/email alone as authority. Test arbitrary authenticated outsider, cross-workspace read/write, device role abuse, revoked device, storage access and deletion permissions. Do not expose unprotected device commands. Web owner access is broader than paired-device access but must remain explicitly scoped to ParkAI operations. Enforce authorization for file listing, viewing, download, deletion, restore, archive jobs and device revocation/configuration at the backend, not only the UI. Remote commands must be acknowledged, idempotent and expiring where applicable; never replay an expired gate command. Audit owner actions without logging secrets or erased data. Keep any release-writing credential server-only and prevent Data Vault from mutating source or Android/model/web releases.

| Item | Location / use |
|---|---|
| Supabase URL and publishable key | Client config or public env, RLS required |
| Supabase secret/service role or narrowly scoped export credential | Server-only Vercel env or isolated trusted backup job, only where necessary |
| DB password/connection string (if required) | Protected migration/backup environment, not client |
| GitHub OAuth Client ID/Secret | Supabase Auth provider settings; secret never public |
| Owner stable provider ID | Server/bootstrap configuration, not an authentication secret; no hardcoded real identity in generic public app |
| GitHub write token | Prefer job-scoped `GITHUB_TOKEN` for own repo releases; Vercel dispatch credential restricted to repository and operation, not exposed to app/browser |
| Android release signing key/password | Owner-managed offline backup + protected Actions environment |
| Update/model manifest signing key | Separate protected signing secret; public verification key pinned in APK |
| Backup encryption recipient public key | Non-secret config; private recovery key offline or isolated trusted restore job only |
| Device credentials | Keystore-backed local storage; scoped hashed server credentials, never included in exports |
| Future UPI secrets | Deferred; server-only when implemented |

Example variable names only: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `GITHUB_ARCHIVE_DISPATCH_TOKEN`, `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`, `UPDATE_MANIFEST_SIGNING_KEY`, `BACKUP_ENCRYPTION_RECIPIENT`. Actual names may be adjusted and documented. Do not request passwords in chat, commit values, log them, expose in Vercel `NEXT_PUBLIC_*`, public CI output, artifacts, screenshot, public repo issue, or diagnostics. Base64 is not encryption. `.gitignore` and secret scanning are guardrails, not sufficient protection. Rotate/revoke immediately if leaked; deleting Git history alone does not recover security. Use 2FA, protected default branch/tags and owner approvals. Open-source license selection (MIT suggested for original code) must verify third-party code, fonts, libraries and model weight redistribution terms before publishing. No paid model licensing.

## Workflows and releases

Use current stable verified versions, Gradle wrapper and version catalog, pinned JDK/Android SDK, pnpm/npm lockfile as appropriate. Public standard GitHub-hosted runners are preferred; do not let untrusted PRs run on personal self-hosted runners. Use least permissions (default contents read), pin third-party actions to full commit SHAs, separate trusted release/backup environments and restrict to owner-approved protected branch/ref. Fork PRs run secret-free validation only; never check out or execute untrusted PR code in privileged `pull_request_target`, `workflow_run`, cache or deploy jobs. Treat release inputs as untrusted until validated; no arbitrary shell execution. Production credentials unavailable to public PR previews; isolate test data and environment. Do not publish diagnostic logs with actual data.

| Workflow (proposed name) | Trigger / scope |
|---|---|
| android-build.yml | Push/PR Android code and shared Android-relevant contracts/config; lint/test/assemble; no signing secrets on untrusted PRs |
| android-release.yml | Explicit owner dispatch or protected `android-v*` tags; trusted code, signed APK + signed manifest + checksum |
| web-checks.yml | Push/PR `web/`, relevant shared contracts and config; lint/typecheck/test/build |
| database-tests.yml | Supabase migrations/policies/DB contracts; local or approved free test environment, RLS tests |
| model-release.yml | Owner-approved `models-v*` or manual; provenance/license/inference compatibility/hash/signature checks |
| database-backup.yml | Owner dispatch or opt-in schedule; encrypted JSONL + evidence release asset only; no source writes |
| archive-cleanup.yml | Owner-approved scoped job; only `archive-*` IDs, confirm/dry-run and log sanitized result |
| security.yml | Secret/dependency and public CI policy checks, appropriate free tooling |

Path filters must include relevant shared code and workflow files; required checks should still report correctly when no relevant path changes. Tags and path filters behave differently; verify event definitions rather than assuming filters apply to all triggers. Vercel uses Git integration with root `web/` and skips unaffected projects where supported; ignore-build cancellations may still count against some limits. Archive upload/delete does not create new source commits; avoid broad `release: published` triggers. Docs/reference-only changes should not compile Android or deploy web. A tag for an archive must not publish APK. No duplicate CI work without benefit. Use standard hosted runners, caches, concurrency control and short ordinary artifact retention; backup data must not go in CI artifacts. Verify quotas/terms at setup and never enable billing.

| Stream | Tag / channel convention | Payload |
|---|---|---|
| Android | `android-v0.1.0`, `android-v0.2.0-beta.1`, nightly if needed | signed APK, signed update manifest, checksum, changelog |
| Web | `web-v0.1.0` (optional) | notes and Vercel deployment reference, no APK |
| Models | `models-v1.0` | licensed redistributable ONNX, compatibility and signed manifest, hashes |
| Archive | `archive-2026-12` etc. | encrypted actual backups and optionally explicitly synthetic plaintext assets |

APK updater uses direct public GitHub asset URLs, no PAT, no general-purpose Vercel binary relay. Use explicit Android release prefix and channel manifests, not repository's generic latest release (may be a model/archive). Monotonic versionCode across update-compatible streams, check target package/cert/ABI/min SDK, signed manifest pinned trust key, hash and size checks, HTTPS, download progress/retry/resume where supported, data warning, installer permission/approval, tested Room migrations and post-update changelog. Release signing and update keys must never be included in archive. Standard Android OS confirmation may be required. Models have distinct version/manifest/trust checks. Keep immutable release setting disabled to preserve archive asset deletion; protect app binaries through signing rather than relying on mutable GitHub state.

## Official implementation references (checked during planning, recheck at build)

- GitHub release assets and limits: https://docs.github.com/en/repositories/releasing-projects-on-github/about-releases
- Mutable/immutable release behavior: https://docs.github.com/en/repositories/releasing-projects-on-github/managing-releases-in-a-repository
- Release API: https://docs.github.com/en/rest/releases/assets
- GitHub Actions secure use: https://docs.github.com/en/actions/reference/security/secure-use
- Untrusted PR guidance: https://docs.github.com/en/actions/reference/security/securely-using-pull_request_target
- Vercel monorepos: https://vercel.com/docs/monorepos
- Vercel plan: https://vercel.com/docs/plans/hobby
- Supabase pricing: https://supabase.com/pricing
- Supabase backups: https://supabase.com/docs/guides/platform/backups
- Supabase Storage delete: https://supabase.com/docs/guides/storage/management/delete-objects
- Supabase RLS: https://supabase.com/docs/guides/database/postgres/row-level-security

No cloud resource has been created or credentials generated. This is a design and implementation contract, not evidence that the setup is working.

## Owner setup — signed Android beta (M0.9)

The temporary CI preview is com.parkai.app.debug. The signed beta uses the permanent package com.parkai.app and persistent owner-held APK certificate; do not migrate production data into the debug preview. One first manual beta installation is required. Subsequent new versions are offered by the built-in updater at launch or Settings → Check for updates. Android requires user installer confirmation and may require allowing this app to install unknown apps. Never uninstall the signed beta to update it.

Owner creates and backs up **two different private keys offline** (example commands on a trusted computer with JDK and OpenSSL, prompts handled locally):

```sh
umask 077
keytool -genkeypair -keystore parkai-release.p12 -storetype PKCS12 -alias parkai -keyalg RSA -keysize 3072 -validity 10000
openssl ecparam -name prime256v1 -genkey -noout -out parkai-manifest.pem
openssl pkey -in parkai-manifest.pem -pubout -outform DER -out parkai-manifest-public.der
```

Keep keys and passphrases offline; do not use a public/shared computer or commit key files. Create GitHub environment android-release, restrict deployments to main, and require reviewer/branch protections where available. Add environment secrets ANDROID_KEYSTORE_BASE64 (base64 of PKCS12), ANDROID_KEYSTORE_PASSWORD, ANDROID_KEY_ALIAS (parkai), ANDROID_KEY_PASSWORD (PKCS12 generally uses store password), UPDATE_MANIFEST_SIGNING_KEY (base64 of private PEM). Add repository Actions variable PARKAI_UPDATE_PUBLIC_KEY (single-line base64 of public DER only). Base64 is not encryption; enter secrets directly in GitHub Settings. For encoding locally use e.g. openssl base64 -A -in path; do not paste output into chat. Only public DER may be shared. Back up keys securely: losing APK key prevents seamless upgrades; losing pinned manifest key requires a carefully planned signed migration.

Start via Actions → Android signed beta release → Run workflow on main. Verify signature and CI results, download the versioned APK from Releases, then install once. After owner has reviewed protected settings and first beta test, set repository variable PARKAI_AUTO_RELEASE=true to publish signed beta APKs automatically for Android/shared code pushes on main (not PRs or archive tags). Leave it unset until ready. Do not enable immutable releases: android-channel-beta is a mutable pointer to authenticated update.json; version-specific APK release assets are never intentionally overwritten. Rerun of a published version fails closed. A failed update never triggers uninstall. Repeated updates require actual device acceptance tests, including same-key install and storage migration. No external service fees added.

### Windows setup (Git Bash)

Install a free JDK 17+ and Git for Windows (includes OpenSSL), then open Git Bash. Check keytool -help and openssl version first. Work in a new private directory outside the repository (e.g. mkdir "$HOME/ParkAI-signing" then cd there; stop if it already exists, never overwrite keys). Run the three commands above with -dname "CN=ParkAI" on keytool if desired. Use a strong unique password saved in your password manager. PKCS12 uses the same password for both store and key. Back up the private files in encrypted offline storage. Never send private values through chat or put them in Vercel.

Create android-release under repository Settings → Environments, restrict deployment branches to main and enable available protection rules. Add five **environment secrets** in that environment: ANDROID_KEYSTORE_BASE64 (single-line base64 of parkai-release.p12), ANDROID_KEYSTORE_PASSWORD (the password chosen locally), ANDROID_KEY_ALIAS (parkai), ANDROID_KEY_PASSWORD (same password), UPDATE_MANIFEST_SIGNING_KEY (single-line base64 of parkai-manifest.pem). To copy base64 directly in Windows Git Bash use openssl base64 -A -in filename | clip.exe; disable clipboard history/cloud sync and clear clipboard after each use. Alternatively use trusted GitHub CLI secret set directly from local files. Public DER value PARKAI_UPDATE_PUBLIC_KEY belongs in Settings → Secrets and variables → Actions → Variables as a repository variable, not a private secret. Leave PARKAI_AUTO_RELEASE unset until the first signed beta has been installed and tested.

M0.10: Vercel project parkai in shxbhm was created with owner-confirmed Hobby, and production foundation deployed READY at https://parkai-tau.vercel.app. No cloud DB or owner auth configured yet; never use real data in this public shell. Keep Vercel secrets for future server-only credentials separate from Android release signing material.

### Release publishing provenance (M0.14)

GitHub Actions' built-in token cannot create releases targeting older revisions with differing workflow files (GitHub REST Create a release documentation). Keep the signed source revision and release tag identical. The publisher now checks the current main SHA before creating a release; if main advanced, dispatch a new build from current main. Never change the target to a newer SHA for an older APK, do not bypass permission protections, and do not add broad personal access tokens as a default. Existing signed artifacts remain a fallback for first installation only. Public versioned APK and signed channel envelope must exist before update availability is claimed.
