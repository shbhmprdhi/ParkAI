# ParkAI — Data Vault and archive contract

**Revision 2.1 · 2026-12-16 · Planned, not implemented**

This document expands the master plan's finalized Option C: Supabase remains the operational cloud database and private photo store. GitHub is an independent backup destination, not a transactional database. Android Room/SQLite is the local operational store, not an exported backup format. No CSV, SQLite database exports, Git LFS for evidence, or GitHub Pages for actual parking records. No paid services.

## 1. Owner experience

Data Vault is a first-class owner management area of ParkAI Web, the primary interface for viewing/previewing files and evidence, downloading, backups, restoration, selective deletion, retention and access-controlled data lifecycle operations. Android supports local storage/evidence management and local-only cleanup; no laptop is required for ordinary field operations. Cloud/archive administration is provided by Web; owner-authorized remote local cleanup is tracked per device and only completes once acknowledged. Do not require multiple devices or a connected phone to manage cloud/archives. For encrypted selective archive edits/restore requiring offline recovery keys, present the trusted local tooling or explicitly authorized maintenance-job workflow in the console with honest status; never collect private recovery keys into the browser bundle or source. Do not give the web console general GitHub file-management or provider-admin permissions. Show separate local device, Supabase database, Supabase Storage and GitHub archive usage, with last measured time, unavailable/unknown status, pending synchronization, last successful verified backup and configured quota budgets. Do not claim provider billing telemetry or local device free space without a measurement. Never sum identical copies as if they were distinct parking records.

Actions:

- Create a full or filtered backup; include/exclude evidence; choose local download or GitHub archive. Manual backup works first. Optional daily/weekly/monthly schedules; weekly is a suggested default if enabled. Scheduled jobs are not guaranteed exact timing. Never create artificial traffic to keep a free project active.
- List archives by ID/date/schema/scope, encrypted or synthetic, record and image counts, file size, integrity verification, restore compatibility and deletion state. Download an archive; preview/import selected records; delete a whole archive; selectively remove records/photos from archives by rebuilding them (requires decryption if encrypted).
- Preview targeted cleanup: individual image, both photos of event, photos only while retaining metadata, individual event/session, date range, device, recognition state, test-only records, all history, or full workspace reset. Explicitly choose local, cloud, archive, or all applicable copies. Keep tariffs/device settings if requested. Never let a broad cleanup silently delete active sessions or associated financial records without showing consequences and requiring confirmation.
- Reset history without deleting configuration, or full reset with device revocation/re-pairing. Recompute occupancy and derived reports; no orphaned payments/tickets/evidence. Clear only test data using explicit `is_test` or separate demo workspace, never plate text heuristics. Production/test records must not mix in analytics or gate actuation.
- Retention per storage and type; default destructive automation OFF. Suggested editable preferences: cloud photos 30 days, metadata/local indefinitely, archives 90 days, optional 70–80% free-quota soft ceiling. Provide pause-photo-upload mode when at budget; preserve unsynced data locally. Allow deliberately selected automatic cleanup after a verified archive if owner enables it. Do not re-upload photos removed only to save cloud space.

For irreversible actions, owner-only authorization, recent session verification for high-impact operations, typed confirmation for bulk/reset, scope/count/size preview, dry run, durable job status, partial-failure report and retry. Do not show success until relevant systems acknowledge. An offline device remains pending, with its ID and last-seen timestamp. A cloud-only deletion explicitly preserves local/archive copies unless selected; its removed cloud copies must not be recreated inadvertently.

## 2. Portable format

Use versioned UTF-8 JSON Lines (one JSON object per line) for datasets, ordinary JSON for manifests and configuration, WebP/JPEG for actual images. ZIP compression is a container, not encryption. No CSV or SQLite archive. Include only necessary app-domain data using an allowlisted field export, not a raw auth/system schema dump. Database migrations stay in Git; credentials and provider-managed auth state are not recoverable from a domain archive. Restore/re-pair owner/device auth separately.

Example archive payload (before encryption):

```text
parkai-backup-<uuid>.zip
  manifest.json
  checksums.sha256
  data/
    workspaces.jsonl
    locations.jsonl
    devices.jsonl          # public metadata only, no credentials or pairing codes
    tariffs.jsonl
    detection_events.jsonl
    parking_sessions.jsonl
    tickets.jsonl
    payment_records.jsonl # manual/cash only now
    slots.jsonl
    slot_observations.jsonl
    evidence.jsonl        # relative paths, checksum, bytes, kind, event id
    audit_log.jsonl       # sanitized, honor deletions
    settings.json        # allowlist; no secrets, IoT credentials or private endpoints
  evidence/
    <event-uuid>-vehicle.webp
    <event-uuid>-plate.webp
```

Manifest: format/schema version, backup UUID, creation time UTC, snapshot cutoff/revision, included workspace(s), data generation, filters, record counts by type, evidence count/bytes, optional missing-evidence list, test/real indicator, source schema revision, checksum algorithm and component references. Generate a consistent metadata snapshot (transaction or versioned export cutoff) and explicitly mark evidence missing or changed during export. Do not label partial archives as complete. Hash every included file; verify checksums on restore and test archive extraction. Checksum is integrity checking, not proof of authenticity; verify trusted manifest/signature or authenticated encryption as applicable.

Never include: Supabase secret/service-role keys, DB connection strings, auth.users/session data, refresh tokens, device token hashes, pairing code secrets, GitHub tokens, OAuth client secrets, Vercel tokens, Android signing keys, manifest signing keys, encryption private keys, real credentials in config/logs, provider payment secrets, raw diagnostic dumps or third-party design images. Opaque app ticket IDs are okay only inside protected archives; regenerate externally usable bearer credentials on restore if applicable.

## 3. One public repository — safe archive distribution

Use mutable GitHub Release assets, NOT Git commits, GitHub Pages, public workflow artifacts or source branches. `archive-YYYY-MM` is an example release stream; use unique backup IDs and filenames. Individual asset size must obey current GitHub limits; small bounded archives only, split into independently checksummed parts if justified. Release notes/filenames must not contain plate numbers, customer data, exact sensitive locations or credentials. Release size limits are not permission for unlimited storage. Maintain explicit archive count/size budgets; no automatic purchases.

The repository is public; every published release asset can be downloaded anonymously. **Real-data backups encrypted by default before upload.** Suggested minimal implementation: standard age recipient encryption of the ZIP (`.zip.age`) with a public recipient key; owner's private recovery key stored offline or in a trusted owner-controlled restore environment, never in source, browser bundle, APK, or the archive. Use maintained tooling and authenticated encryption, not custom crypto, ZIP legacy passwords or Base64. Public backup index holds only safe opaque ID, created time, encrypted byte count, outer checksum and format information; detailed manifest stays encrypted. Ensure encryption succeeds and validate expected output before publishing; fail closed if key/config absent. Test/synthetic archives may be plaintext if explicitly selected. Actual plaintext public publication is not the default; owner must explicitly approve a lawful dataset and accept that public downloads cannot be recalled. No need to publish actual records to use free GitHub storage.

Use one owner-controlled `workflow_dispatch` backup job with optional schedule, secrets limited to that job. Source export uses scoped server credentials; no record data printed to publicly visible Actions logs, summaries, artifacts or caches. Upload only the encrypted result. Vercel may enqueue a job through a narrow server-only GitHub credential and poll status; use small requests, not large binary proxying. Local/manual CLI backup is a valid first step. For downloads, directly fetch release assets; real archives require owner key to decrypt. For selective removal from an encrypted backup, use local trusted tooling or an explicitly approved trusted maintenance job with recovery key available, then upload sanitized encrypted replacement and remove affected older assets. If key unavailable, allow deleting the whole asset; never silently claim selective removal succeeded. A restore must be tested, not inferred from a successful export.

Keep repository-wide immutable releases disabled while deletable archive assets share the repository. Use signatures, hashes and protected tags for app/model releases instead. Release management operations must constrain release IDs/tag prefix `archive-` and never delete APK/model/web releases through Data Vault. A GitHub credential with contents write may be capable of broader modification, even if the application checks a prefix; use least privilege and protect it accordingly.

## 4. Deletion contract and no resurrection

Hard-delete application-controlled records and files, not just hide them. Supabase Storage objects are removed using Storage API, not deleting storage metadata via SQL. Remove app-domain rows with safe referential handling; remove cached derived analytics and images; do not retain sensitive old/new audit payloads for an erased record. Audit cleanup itself with opaque IDs, action, actor and result, not deleted content. Deletion jobs have unique IDs, idempotent steps and per-store acknowledgements. Design for partial failures; repeated execution safe.

Use minimal tombstones (opaque UUID, workspace, scope/evidence kind, revision/generation, deletion timestamp, no plate/photo) and generation counters. Keep markers long enough to reject old uploads and restores, or require stale devices to re-pair after marker compaction. A full reset increments workspace generation and revokes old tokens as appropriate; old-generation events cannot sync into a new history. Cloud-photo-only cleanup needs evidence-specific suppression markers without discarding retained local photos. Local-only cleanup must also prevent unintended automatic redownload to that device if user requested that. Sync pulls deletion directives before uploading, cancels affected outbox entries, checks generation on server for both metadata and final evidence registration, purges local/cache copies on reconnect. Expiring upload grants may race; check again at finalization and clean orphaned objects. A deleted event with unknown status cannot be reconstructed from a cached session. Device not reachable? Show pending, not complete.

For selective archive erasure, inventory ALL relevant retained archives and their parts. Delete affected whole archives or rebuild and validate them without selected data; delete original asset only when replacement is verified (or owner explicitly chooses full archive deletion). Coordinate backup/export and deletion jobs so snapshots cannot reintroduce removed data. No use of Git history for runtime data. Downloaded external copies, CDN caches, provider backups, provider retention and forensic storage cannot be guaranteed to be erased immediately or by ParkAI. Report the scope accurately: controlled live objects, controlled archives, connected devices, and pending/unknown third-party copies. No promise of universal permanent erasure. Archive deletion is not equivalent to erasing local or cloud copies.

Restore is owner-only, dry-run first, verify format/schema/hash/encryption, reject malformed archives, path traversal, oversized/unexpected files and cross-workspace identifiers. Use transactional import/upsert by UUID with conflict report, preserve audit semantics and tombstones, skip deleted IDs and disallow outdated generation unless owner explicitly chooses a separately isolated recovery workflow. Never import tokens, signing material or old gate commands. No gate signals during import. Default merge without duplicate sessions or fees; replace/reset requires explicit confirmation and generation handling.

## 5. Implementation sequence / acceptance

M2: secure owner permissions, private storage, schema with explicit test flag and opaque IDs. M3: sync generation/tombstone foundation. M5: functional owner Web Data Vault, evidence preview/download/delete and local Android cleanup; manual JSONL archive/export + restore + selective cloud deletion, then encrypted GitHub backup assets, owner controls for archive deletion, local cleanup propagation and optional schedule. Do not require cloud archive credentials to build the Android app. Data Vault can initially show honest disabled/not configured controls.

Tests: archive round trip from synthetic dataset; verify bytes/hash/count; photos-only mode retains event/session; test-only reset excludes real records; full reset rejects delayed outbox; deleted evidence cannot be finalized by stale upload grant; failed/partial cleanup retry; archive rewrite excludes targeted ID and removes original; offline devices pending then acknowledge; restore cannot resurrect tombstoned IDs or replay gate commands; encrypted archive cannot be opened without key; no plaintext real files in public logs/artifacts/releases; archive operations cannot touch app/model releases; zero-cost limits stop optional uploads. Track actual results in BUILD_STATE.md.

### M1.5 implementation boundary

A synthetic browser-tab Data Vault preview implements two separate local files (manifest JSON and sessions JSONL), SHA-256 corruption checks, validated restore into empty demo ledger and typed-confirmation closed-session cleanup. No production archive, encryption, authenticated owner operations, evidence, cloud/provider quota measurements or GitHub write capability implemented. Do not use the demo for actual records; production requirements above remain in force.
