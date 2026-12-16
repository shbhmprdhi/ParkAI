# ParkAI — master product & implementation specification

**Canonical GitHub repository:** https://github.com/shbhmprdhi/ParkAI

Use this existing repository; inspect its actual branch, contents and permissions before changes. Do not create a replacement repository. The public repository and write access were verified on 2026-12-16; inspect current state before each increment. No deployment has been verified.

**Revision:** 2.1 FINAL (2026-12-16) — supersedes revisions 1.0, 2.0 (including repository-linked versions) and all earlier chat proposals  
**Status:** Planning complete enough to begin incremental development. The owner supplied the GitHub repository URL above. No app, cloud resources, signing keys, models or deployments have been verified in this handoff. Verify actual repository state before acting.  
**Purpose:** Personal, non-commercial hobby project for the owner and family; professional-quality experience, not a commercial SaaS product.  
**Budget:** ₹0 recurring or one-time third-party service/software fees for the planned implementation. Existing devices, hardware, electricity, internet and local disk are available and are not the limiting budget.  
**Product:** Standalone native Android smart parking application AND a first-class central web command and administration console.

**Two first-class products.** ParkAI Android is the self-contained field-operations and local AI application; ParkAI Web is the primary owner command, access, administration and data/file-control console. Neither is an optional development deliverable. The web console has broader management authority than a scoped field device, but no credentials or authority bypass in the browser. The owner may run all daily parking operations with one phone and no laptop, cloud connection, additional cameras, POS terminal or IoT hardware; cloud services and a browser add connected management. All-in-one is the recommended default; specialized roles are optional. Both products must be developed, tested and polished together from M0.


This is the canonical handoff for future coding agents. It consolidates the planning conversation and supersedes earlier proposals. Choices described as provisional are engineering defaults, not claims of completed work. Use `AGENTS.md` for contribution rules, `docs/BUILD_STATE.md` for actual progress, and `docs/VISUAL_REFERENCES.md` for the visual brief. Original references are supplied separately in the private-reference-pack folder of the full handoff ZIP, outside the Git repository. `docs/DATA_VAULT.md` and `docs/SECURITY_AND_CI.md` specify the archive, deletion and public-repository requirements; read them before implementing related features.

## 1. Non-negotiable requirements

- Name: **ParkAI**. Tagline proposal: Detect. Park. Pay. Exit.
- Native Kotlin Android app, Jetpack Compose and Material 3; no WebView wrapper or cross-platform runtime.
- First-class central web application on Vercel Hobby; primary interface for owner access, device administration, remote operations, evidence and file/archive control, with functional desktop POS, not a read-only companion. Use Supabase Free for PostgreSQL, Auth, Storage and optional Realtime. Use free provider subdomains. One public GitHub monorepo for source, agent handoffs, GitHub Actions compilation/testing, signed APK/model releases and independent backup release assets. No additional repositories required.
- No paid plan upgrades, paid AI inference, paid software licensing, paid domains, SMS services, payment gateway setup or other paid services. Check current quotas and terms before provisioning. Do not enable metered spending. Core operations survive quota exhaustion, inactivity pausing and network loss.
- Single owner account using GitHub OAuth initially; no public registration or automatic access for arbitrary GitHub users. Workspace-ready schema so family members can be added later if useful. No enterprise tenancy, subscriptions or billing for ParkAI itself.
- One APK with default All-in-one mode and optional specialized device roles: entry camera, exit camera, handheld scanner, POS, monitor, and optional slot monitor. Each paired installation has its own stable ID, friendly name, location and assigned role. A single phone must cover scanning, entry/exit, POS, tickets, review, history, occupancy, analytics and local persistence/offline operation. Switch modes without reinstalling or losing data; combined entry/exit direction detection is supported where camera view permits, otherwise manual mode selection. Separate gates or slots outside the camera field of view cannot be observed simultaneously. Support built-in Android cameras; external USB/UVC cameras on compatible devices are optional. **IP CCTV/RTSP/ONVIF are removed from scope.**
- AI runs locally using existing lightweight pretrained detectors and OCR libraries. No custom OCR training as a default; no cloud AI calls. Prefer reliable recognition and measured thermal performance over flashy model/version names.
- Save a real vehicle photo and a plate crop where available for each genuine entry/exit attempt, including failed recognition. Explicit no-read/review status, manual correction, audit trail. Never silently drop a detected vehicle because OCR fails.
- No continuous video recording or cloud video upload. Camera frames are temporary in memory; only small event snapshots persist. Local imported video is allowed for test inference, not recording/archiving video in production.
- Device data persisted locally first, asynchronous uploads when connected: JSON metadata first, compressed images afterwards. No requirement for hard real-time bidirectional sync. Devices normally have Wi-Fi/5G; dashboard must visibly distinguish delayed data from current data.
- Parking sessions, entry/exit, occupancy, fee calculation, tickets/receipts, search/history/reports, manual operation and diagnostics. Basic cash/manual payment records or free parking are supported; **UPI implementation deferred** including actual UPI QR generation, while architecture anticipates it.
- Barrier integration is a small authenticated IoT authorization signal, not a custom industrial automation system. No live physical actuation until hardware is available and safely tested.
- JSONL + JSON manifest + optional compressed WebP evidence in downloadable archives; no CSV or SQLite backup exports. Room/SQLite remains the local operational database. User-controlled Data Vault provides backup, restore, selective permanent deletion of controlled copies, retention and test cleanup. Never commit runtime data to Git history. Actual backups encrypted by default; public synthetic archives only unless owner explicitly approves lawful public data.
- GitHub Actions build pipeline and native in-app updater are early milestones, not afterthoughts. Preserve app data during updates.
- Premium original blue/dark visual design informed by the supplied screenshots. Reuse design ideas, not third-party branding, assets or exact screen copies.

## 2. Scope and decisions

| Feature | Initial direction |
|---|---|
| Authentication | Owner GitHub account via Supabase Auth; stable provider identity allowlist and server-side authorization |
| Multi-tenancy | Single default workspace; workspace IDs and isolation from day one; family invitations and role management later |
| Locations | Simple multiple locations/zones in same workspace; no enterprise hierarchy |
| Camera sources | CameraX front/rear, optional compatible USB/UVC; photo and prerecorded video import for testing |
| ANPR | Pretrained lightweight number plate/vehicle detector, local OCR, validation and best-frame selection |
| POS | Manual entry/exit, lookup, tariff, receipt, cash/manual record, QR ticket scanner |
| Occupancy | Count confirmed entries/exits; optional per-slot manual/device/sensor reporting |
| Slots | Assign a device to a slot; no overhead multi-slot computer vision requirement |
| Sync | Persistent outbox, batch JSON events first, photos separately; incremental download of relevant sessions/config |
| Central web console | Primary owner access and control; desktop POS, entry/exit/session management, tickets, evidence/review, permissions, device commands, tariffs, reports, Data Vault and file/archive lifecycle |
| IoT | HTTP adapter initially; MQTT only if existing controller needs it; virtual controller before real hardware |
| Payments | Deferred provider interfaces and schema; no payment gateway onboarding or transaction verification now |
| Archive | Mutable GitHub release assets, versioned JSONL and optional photos; owner-controlled Data Vault |
| Local server | Not required; optional laptop AI/archives only if later justified |
| UI | Dark-first, light/system/AMOLED options; adaptive phone/tablet/desktop layouts |

### Explicitly out of scope or postponed

IP CCTV, RTSP, ONVIF, FFmpeg streaming stack, 24/7 cloud inference, continuous stored video, remote live video streaming, dedicated edge server, Kubernetes, Redis, Kafka, custom WebSocket infrastructure, complex distributed consensus, custom OCR training, enterprise SaaS onboarding/payroll/SSO, separate database per customer, white labeling, paid hosting, Google Play publication, cloud subscriptions, production UPI payments and automatic payment confirmation, CSV/SQLite backup exports, GitHub as operational database, and GitHub Pages as runtime photo store. Do not quietly reintroduce these.

Optional later features (not prerequisites for first release): family accounts/invitations, printer adapters, voice announcements, biometric lock, Hindi localization, monthly passes/whitelist, laptop inference, optional live viewing without recording. These were suggested during planning, not individually confirmed; choose incremental scope and document decisions. Do not confuse a QR parking ticket (in scope) with a UPI payment QR (deferred).

## 3. System architecture

```mermaid
flowchart TD
  A[One Android phone: all-in-one or optional camera role] --> B[Local detector + OCR]
  B --> C[Room DB + private snapshot files]
  P[Same Android phone or optional dedicated POS / monitor] --> C2[Local Room DB + outbox]
  C --> S[Authenticated sync API]
  C2 --> S
  S --> DB[Supabase PostgreSQL + RLS]
  C --> F[Authorized private Supabase Storage]
  DB --> W[First-class Next.js owner console on Vercel Hobby]
  F --> W
  W --> S
  G[One public GitHub repository + Actions] --> U[Android updater]
  DB --> BK[Owner-approved archive job: JSONL + optional evidence]
  F --> BK
  BK --> GA[GitHub mutable release assets: encrypted actual backups]
  W --> BK
  C --> I[Optional authorized local IoT adapter]
```

The cloud is a coordination/monitoring layer, not the recognition engine. Vercel serves the web UI and small authenticated request/response APIs if necessary. Supabase owns the canonical cloud records, access policies, object storage and optional change subscriptions. Avoid a redundant Python cloud backend or separate API stack. Direct Supabase access with RLS is appropriate for authorized owner reads; sensitive mutations and device ingestion need narrow validated RPCs or server endpoints. Select one minimal API design and document it.

Android works offline after setup using Room, private files, cached configuration and a persistent outbox. Standalone All-in-one mode must support actual camera/ANPR (when local model is available), manual entry/exit, billing, tickets, evidence/review, local analytics and history without first configuring cloud services; a test/demo workspace must be clearly isolated from actual records. Cloud-backed device enrollment and GitHub login need connectivity. An existing camera may continue collecting scoped events during an outage; revocation cannot be enforced instantly on a disconnected device. Never assume a cloud outage means the lot is empty or a remote command should execute later.

## 4. Technology stack and dependency policy

Use **current stable, mutually compatible releases verified from official release notes at project initialization**. Do not copy speculative December 2026 version numbers from prior brainstorming. Pin the Android Gradle/Kotlin/KSP/Compose compatibility matrix, JDK, Gradle wrapper, target SDK, dependency catalog, Node/package manager and JS lockfile. No alpha/beta dependencies in core flows without a documented reason. Record resolved versions and model hashes in Git.

| Layer | Preferred stack |
|---|---|
| Android | Kotlin, Jetpack Compose BOM, Material 3 (stable Expressive components where available), Material 3 Adaptive, Navigation 3 if stable/compatible, Coroutines/Flow, ViewModel, UDF |
| Build | Android Studio-compatible Gradle Kotlin DSL, version catalog, KSP, JDK compatible with AGP, GitHub Actions Linux runner |
| Persistence | Room + SQLite; DataStore; Android Keystore-backed secret handling; private file storage |
| Network/sync | WorkManager persistent jobs, OkHttp (or Supabase Kotlin SDK's compatible transport; avoid redundant stacks), Kotlinx Serialization |
| Android UI utilities | Coil 3 for snapshots, Vico if charts are needed, Compose Canvas for overlays/maps, native Android PdfDocument, ZXing for actual QR/barcodes |
| Dependency injection | Lightweight explicit DI initially or Hilt if complexity warrants; no unnecessary layers/modules |
| Camera | CameraX Preview/ImageAnalysis; optional external camera via platform support or isolated UVC adapter |
| Vision | Lightweight licensed pretrained YOLO-family model (e.g. YOLOX-family candidate), ONNX Runtime with XNNPACK baseline; OpenCV only where measured useful |
| OCR | Bundled Google ML Kit Text Recognition v2 Latin as first candidate; pretrained PaddleOCR mobile as alternative; choose based on test evidence, do not ship both by default |
| Web | Next.js (App Router), TypeScript, React, Tailwind CSS, shadcn/ui, Lucide, Recharts when required, TanStack Table if justified, Zod |
| Cloud | Vercel Hobby, Supabase Free PostgreSQL/Auth/Storage; Realtime optional convenience, not dependency for correctness |
| Tests | Android JVM unit tests + Compose/instrumentation tests as needed; web Vitest and Playwright; SQL/RLS integration tests; representative ANPR fixtures |
| IoT | Small HTTP contract, optional MQTT adapter later, no dedicated broker initially |

Android defaults pending build verification: app ID `com.parkai.app`, minimum API 29 (Android 10), arm64-v8a primary device ABI, version `0.1.0-alpha.1`. Do not change application ID or signing identity casually once distributed. Consider x86_64 emulator build separately. India-first plates, INR, display time zone Asia/Kolkata, English initially with Hindi-ready string resources. Store times in UTC; display local time. All monetary values in integer paise.

Before downloading any model: verify code, weights and data/license provenance independently. A repository's permissive code license is not proof all weights are redistributable. No paid license. Record URL, version, checksum, license and preprocessing/output contract. If no suitable weights exist, report the blocker and use clearly labeled manual/demo mode rather than fabricate AI results. Standard COCO vehicle detectors are not necessarily plate detectors.

## 5. Android user experience

### First launch

1. Native splash, welcome, offline/demo vs connected workspace option.
2. Owner sign-in using GitHub (system browser/PKCE and verified redirect; no embedded GitHub passwords) OR pair a dedicated device with short-lived one-time code/QR from dashboard.
3. Choose name, location, capacity, camera source and auto/semi-auto/manual behavior. All-in-one is the default; optional dedicated role or assigned slot can be selected or changed later without reinstall/reset.
4. Grant camera permission only as needed; check available storage and camera access. Show practical USB compatibility diagnostics where relevant.
5. Calibration: camera preview, polygon monitoring zone and optional crossing line/direction, test plate capture, performance mode.

### Screen map

| Screen | Primary contents |
|---|---|
| Home/overview | Entries, exits, active vehicles, no-read count, recent records, sync and device status |
| Camera monitor | Large actual preview, ROI polygon, plate bounding box, recognition status, selected snapshot, device/time/mode, recent events, manual correction |
| Handheld scan | Quick scan from live camera or photo, editable OCR result, entry/exit selection |
| POS | Search plate or scan ticket QR, session detail, duration, fee, cash/manual checkout, receipt, optional gate authorization |
| Active parking | Search/filter, plate/ticket, entry time, location, status and evidence |
| Ticket/receipt | Pass-like design, actual QR/barcode, issue time, plate, duration/fee if known, share/export/print where available |
| History | Paginated searchable records with date/device/type/recognition/sync filters |
| Review centre | No-read/low confidence/unmatched exit/duplicate conflict, actual photo and crop, original OCR, edit/approve/reject/retry |
| Slots | Optional compact occupancy map, manual or assigned-device reports, last observation timestamp |
| Devices/settings | ID, role, configuration, diagnostics, storage, network, tariffs and update channel |
| AI testing | Import photo/video locally, view actual inference output/latency, clearly separate from real records |
| Updater | Release notes, file size, connection warnings, download progress, verification, installation guide and history |

Portrait: compact navigation with 3–5 relevant destinations and More. Tablet/landscape: navigation rail or sidebar, split camera/record panels, large touch controls. Camera-only devices may boot directly into their assigned screen after local setup, but do not assume permission to launch camera silently in background or after reboot. Ordinary Android camera/foreground-service rules apply. Keep continuous monitoring visible and user-controlled; support screen dimming and explicit stop. Managed kiosk lockdown is later/optional.

## 6. Visual design direction

Reference images are in the separate private-reference-pack (see `docs/VISUAL_REFERENCES.md`). Do not commit or publish those source images/video without redistribution rights. The visual concept is an original **premium dark-blue parking OS**, combining clean consumer-grade mobile passes and structured technical monitoring. This is a direction, not pixel-perfect screen artwork.

Use the supplied palette board as inspiration. Proposed initial tokens (check contrast):

| Token | Hex / direction |
|---|---|
| Royal Blue | `#1B2EB9` — deep brand surface/primary in light contexts |
| Midnight Blue | `#030939` — deep navy hero accents |
| White | `#FFFFFF` — primary text on dark, ticket paper |
| Space Black | `#000710` — deepest dark canvas |
| Neo Blue | `#567CF1` — active actions and focus on dark |
| Surface | `#101A24` — proposed blue-black panels |
| Outline | `#263344` — proposed restrained borders |
| Success | `#10B981` — verified/entry success |
| Warning | `#F59E0B` — low confidence/review |
| Error | `#EF4444` — no-read/failure |
| Overlay | `#22D3EE` — camera ROI and detection guide only |

Typography: prefer Libre Franklin for UI (Inter acceptable if simpler), Urbanist selectively for display/brand, platform monospace or one lightweight monospace for plate/IDs. Do not bundle numerous font families or weights without need; verify font licenses and include notices. Use tabular numerals for timers/fees. Use a consistent spacing scale (4/8/12/16/24/32), 20–28dp feature card radius, 12–16dp compact controls, clear contrast and large accessible touch targets. Compact web tables may use smaller radii. Avoid gratuitous gradients/glass effects, excessive badges, tiny text or heavy animation. Use motion only for state change, scanner feedback, progress and sheet transitions; support reduced motion. Light/system/AMOLED themes use shared semantic colors, not separate screen implementations.

Tickets: white/light pass card against dark UI, subtle perforation/notch motif, prominent plate and ticket ID, entry/exit times and amount, actual scannable code, separate digital receipt. Do not copy erroneous timestamps/duration from references. QR should encode a versioned opaque ticket identifier or authorized lookup link, not personal details or payment instructions. Thermal printer layout must be high-contrast black/white if added.

Camera: large real preview with ROI/boxes, confidence and status at a glance. Web: left navigation, KPI strip, latest entry/exit snapshots (label as latest snapshot, **not live video**), records table, device health, alerts. Use original design, actual image evidence in production and labeled sample data in demo. The owner's additional design references may revise details later; keep tokens/components centralized.

## 7. ANPR pipeline and performance

1. Preview at device-supported rate (e.g. 15–30 FPS). Analyze latest frames only; bounded queue/drop stale frames; rotate correctly and map coordinates back onto preview.
2. Cheap motion/ROI check and periodic detection even when stationary. Use a pretrained plate detector and vehicle detector only as needed. ROI/line/direction and camera role establish event context, not the OCR text alone.
3. Track candidates across frames (simple IoU/time-based tracking initially; ByteTrack if needed). Choose sharp, well-exposed evidence frames and crop plate from appropriate source resolution. Optional perspective correction/contrast enhancement; preserve original result and crop.
4. OCR via existing bundled Latin library (ML Kit first candidate); normalize whitespace/separators/upper case while preserving raw output. Validate plausible Indian plates including BH series/two-line/commercial/motorcycle variations. Do not automatically change ambiguous O/0, I/1 etc without evidence or manual confirmation. OCR and detector confidence are distinct; if unavailable, store null, not invented percentages. Use multi-frame consensus and calibrated thresholds.
5. Persist one event per genuine attempt/crossing. A repeated stationary detection should not generate new tickets. Cooldown/tracking must not suppress a later legitimate re-entry. Record vehicle photo even if no plate crop can be detected. Flag low-confidence, no-read, no-plate, unmatched exit. Store null plate or partial raw OCR, not a made-up plate.
6. In automatic mode accept validated detections under rules; in semi-auto require confirmation; in manual use human entry. Preserve event even if rejected. Only confirmed entry/exit affects occupancy. If physical passage cannot be confirmed by a sensor, record the operator or configured crossing-line confirmation basis.
7. Release camera frames and inference buffers promptly. No continuous saved video. Import tests must not alter real occupancy, billing or hardware.

Power/heat: Eco ~1–2 analyses/sec, Balanced ~3–5, Performance ~8–12 as provisional ranges (not measured guarantees). Preview FPS is independent of analysis rate. Motion-adaptive throttling, ROI crops, quantized model only if tested, XNNPACK baseline with other hardware providers only when measured beneficial, use Android thermal status to reduce work, pause scanning safely at severe heat, manual mode fallback. Screen/charging also cause heat. Benchmark target phone/tablet with sustained 30–60 minute realistic scan test, capture latency, temperature/thermal status, false positives, recognition rate, memory and battery. Use no unmeasured promises about accuracy, app size or latency.

USB: use platform external camera if exposed; otherwise optional UVC adapter with USB host permission, OTG, supported format/power and disconnect handling. Test actual devices, no universal compatibility guarantee. Do not add CCTV/FFmpeg as workaround. No special training dataset required for OCR initially; use consented/appropriately licensed representative Indian plate test fixtures.

## 8. Parking operations and billing

Model detection events independently from parking sessions. A detection is evidence, not proof of completed passage. Entry confirmation creates an active session and opaque ticket ID. Exit recognition matches an active session in the same workspace/location by verified plate or ticket ID; no match goes to review. The exit flow retrieves entry time and tariff version, computes fee, records authorized cash/manual settlement or free/exempt status, optionally authorizes gate, then closes when passage is confirmed. A previously paid session awaiting exit is not automatically closed. For hobby/test installations without sensors, the configured operator confirmation or direction-crossing event can close it. A no-read entry may get a temporary opaque ticket and be matched later without a plate.

State examples: detected → pending_review/verified/rejected; session pending_entry → active → exit_pending → closed/cancelled. Track payment separately: not_required/pending/recorded/verified (verified API status reserved for future provider), failed/refunded later. Gate state/ack is separate. Record who/what confirmed and when. Store exact entry and exit times, never silently assume both clocks are correct. For duplicate active sessions of a verified plate at one location, flag conflict rather than silently overwriting.

Tariffs: versioned rule configuration, integer paise, fixed fee, hourly or per-minute charges, rounding policy, grace period, cap and optional discounts/exemptions; start with free and simple hourly tariffs. More elaborate overnight/monthly passes later. Save fee breakdown and tariff version; do not recalculate historical paid amounts under new tariff. Example ₹30 per started hour × 2h30m = ₹90; exact prorated ₹75, depending on selected rule. Tests cover boundary minute, zero duration, midnight, caps, invalid timestamps and duplicate exits. QR parking tickets are in scope; real payment QR is not.

Occupancy: derive from confirmed active sessions, show capacity and available count with stale/unresolved event warnings. No-read attempts are not automatically active unless allowed/confirmed. Slot map optional: device role is mapped to a slot; device ID is not evidence of occupancy. Slot observation source (camera, sensor, manual), state (occupied/vacant/unknown/reserved), observed_at and device ID must be explicit. Stale/offline observations become unknown, not vacant. No multi-space camera model required.

## 9. Data model and security

The following is a logical schema, not already-created migrations. Design local and cloud representations together with shared enums and versioned contracts. Use UUIDs generated offline, UTC timestamps, foreign keys, indexes, unique constraints, and migrations. Include `workspace_id` on tenant-owned tables with composite FK relationships where appropriate to prevent cross-workspace references. Schema may be simplified without dropping semantics; document deviations.

| Entity | Core fields/meaning |
|---|---|
| workspaces | id, name, owner user id, created_at, data_generation |
| memberships | workspace_id, auth_user_id, role; owner only initially; future family access |
| locations | id, workspace_id, name, capacity, zone/timezone/settings |
| devices | id, workspace_id, location_id, friendly_name, role, assigned_slot_id, version, config_revision, last_seen_at, revoked_at |
| device_credentials / pairing | server-only hashed tokens or scoped identity, expiry, one-time pairing codes, revocation; never client-readable secrets |
| detection_events | id, workspace/location/device, captured_at, received_at, event_type, raw_ocr, normalized_plate nullable, detector/OCR scores nullable, recognition_status, failure_reason, vehicle_type optional, model_version, passage/decision status, is_test, data_generation |
| evidence | id, event_id, workspace_id, kind (vehicle/plate), object_key, byte_size, checksum, mime_type, sync/retention status; local path only in Room |
| parking_sessions | id, workspace/location, verified_plate nullable, entry/exit event IDs, opened/closed times, status, tariff_version, fee_paise, currency, revision |
| tickets | id, session_id, opaque ticket token/reference, issue_at, kind |
| tariffs | id, workspace/location, version, rule definition, effective_at |
| payment_records | id, session_id, amount_paise, currency, method, status, provider/reference nullable, verification_basis, recorded_by, timestamp; provider transaction ID/refund fields reserved |
| slots / slot_observations | slot id, location, label, device, state, observed_at, source |
| gate_commands | id, workspace/device, action, issued_at, expires_at, authorization actor, ack/result; no replay of expired commands |
| audit_log | actor/device, action, target id, old/new or reason, at; corrections retained |
| deletion_markers / cleanup_jobs | opaque target ID, workspace, scope, generation, timestamp, state and per-store acknowledgement (no deleted plate/photo) |
| backup_index | safe opaque archive ID, release asset reference, creation time, outer hash, status; sensitive manifest encrypted |
| sync_outbox (local) | event/action id, payload version, stage, attempts, next_retry_at, error, local evidence refs |

Use indexes on workspace + time, workspace/location + plate, session state, device last_seen, event unique ID, evidence kind. Paginate large queries. No Base64 or binary image columns in PostgreSQL; don't store sensitive image data in logs.

### Authentication and authorization

- Supabase GitHub OAuth initially. Establish the owner's stable GitHub provider user ID (not editable username/email) through a secure out-of-band bootstrap. Lock signups/allowlist as supported and deny unauthorized users all application data/API access even if an OAuth account is created. Do not make first visitor owner. No owner ID fabricated in docs.
- Workspace membership enforced on server and in PostgreSQL RLS. Enable RLS on every exposed table and private Storage bucket. Default deny; no public buckets. Protect RPCs/functions, grants, search_path and any server-side service role usage. Test owner, arbitrary outsider, revoked device and wrong workspace. App UI checks are not authorization.
- Pair devices using time-limited single-use random codes, rate-limited attempts and owner authorization. Give device scoped revocable credentials; do not give camera owner access to all records. One feasible implementation: server endpoints authenticate hashed device credentials and derive workspace/location/role from stored binding; issue constrained storage upload URLs. Device tokens stored securely, never log raw values. If using direct Supabase scoped JWTs, document claims, expiration, refresh and RLS testing. No long-lived admin token in APK. POS role may read only relevant sessions and perform authorized mutations. Owner can change role or revoke device. No large custom auth platform.
- Use secure HTTPS, server-side session checks and proper OAuth redirect allowlists; protect cookie-based state changes from CSRF. Never include GitHub PAT, Supabase service-role key, OAuth secret, signing keystore/password or privileged Vercel token in client bundle, APK, repo, screenshots or diagnostic exports. Only public Supabase project URL/publishable key may be in client with correct RLS. Store secrets in provider secrets/GitHub environments; provide `.env.example` placeholders.
- Privacy: owner/family only, restrict image access via private signed URLs, avoid unnecessary person/location details, configurable retention and deletion, consented testing, no public operational evidence by default. Real vehicle archives are encrypted before publication to GitHub; public synthetic datasets are permitted. Publicly visible plates do not make timestamped movement histories harmless. Real vehicles may contain identifiable people/plates. Keep audit trail for corrections; do not use third-party screenshots as production evidence or model training without permission.

## 10. Synchronization contract

Keep it simple: durable local outbox, small metadata request, photo upload, acknowledgement. No need for realtime presence protocol or distributed consensus. Realtime dashboard events are optional; polling/refresh is acceptable. All devices are usually online. Offline records must not disappear.

Example **illustrative** payload (not final wire schema):

```json
{
  "schema_version": 1,
  "data_generation": 1,
  "is_test": false,
  "event_id": "<offline-generated-uuid>",
  "device_id": "CAM-001",
  "event_type": "ENTRY",
  "captured_at": "2026-12-16T09:30:00Z",
  "device_sequence": 127,
  "plate": "MP04AB1234",
  "raw_ocr": "MP 04 AB 1234",
  "ocr_confidence": 0.98,
  "recognition_status": "RECOGNIZED",
  "vehicle_type": "CAR",
  "evidence": [
    {"kind": "VEHICLE", "status": "PENDING"},
    {"kind": "PLATE", "status": "PENDING"}
  ]
}
```

Server derives workspace, site and device authority from credential, not untrusted client fields. Device identifier above is friendly example; use actual UUID in protocol. Server returns canonical event ID/ack and permitted evidence upload info. Workflow:

1. Write metadata, evidence files and outbox durably before showing locally saved. Handle atomicity between files and DB with staged writes and orphan cleanup. Local event stays visible even if uploads fail.
2. WorkManager sends batch of metadata when connected; server validates type/role/size/timestamps and uses event UUID as idempotency key. Same UUID with conflicting content is an error, not an overwrite. Save server receive time separately. Dashboard shows photo pending/failed/unavailable, not empty evidence treated as success.
3. Upload images independently to private Storage with deterministic paths/authorized short-lived grants, checksum and size checks. Retry partial failure, finalize evidence state once confirmed. No upload through Vercel merely to proxy image bytes. Never delete unsynced evidence merely because upload failed.
4. Pull only relevant session/config changes via cursor or revision; cache required data for POS. Refresh when app resumes and on connectivity; batch where sensible. If entry has not arrived, exit remains unmatched/pending; operator can review or reconcile later, not assume free exit or generate invented entry time.
5. Central transactional session processor handles cloud reconciliation; keep raw append-only events during normal operations (subject to explicit owner hard deletion), derive canonical session transitions and flag conflicts/out-of-order data for owner. Do not require hard realtime. If multiple offline devices disagree about a session, show review instead of double charging/closing. Local capture can continue during outage. Local standalone checkout is provisional if canonical session unavailable. Server receipt order is not necessarily event order; consider timestamp/sequence and explicit matching, detect clock anomalies.
6. Exponential backoff with jitter; stop repeated authorization failures until re-pair/login; surface pending count, last sync and retry. Config updates versioned, apply safely, do not overwrite local unsynced work. Device heartbeat infrequent, e.g. every few minutes when active, not required for every frame.

Before accepting queued mutations or finalizing evidence, verify current data generation, deletion markers and scope-specific retention/cleanup rules. See Data Vault contract. A deleted record must not reappear from an offline outbox or old archive; a reset increments the workspace data generation.

Test event replay, offline capture, app kill/restart, metadata success + photo failure, network reconnect, unmatched exit before entry, concurrent duplicate checkout, unauthorized device and revoked credential. A simple durable protocol is enough for this hobby workload.

## 11. Image storage and ₹0 policy

No video storage. Persist one selected actual vehicle image and one plate crop if available per event. No mandatory enhanced copy/extra thumbnail on disk; generate derived image only if needed. No camera frame upload. Use local private files and Supabase Storage private bucket; metadata/references only in Room/PostgreSQL. WebP preferred, JPEG fallback. Provisional vehicle ~640×480 or aspect-preserving equivalent (20–45 KB); crop up to ~320×120 where suitable (5–15 KB), retain adequate resolution for two-line plates. Aim 25–60 KB combined; do not destroy readability to meet byte target. Failed OCR evidence can need higher quality. Lazy-load and paginate snapshots in dashboard.

Estimate: 30 vehicles/day × 2 events × 40 KB × 30 days = 72 MB/month, 432 MB for six months (decimal units), before failed attempts/overhead. Planning assumes ~1 GB Supabase file storage and ~500 MB database per free project, subject to current provider limits; check actual account before use. No claim of unlimited storage. Suggest 30-day cloud photo retention, indefinite metadata/local retention and 90-day archive retention as editable starting preferences; automatic destructive cleanup OFF by default. No deletion until explicitly authorized by owner or enabled by a confirmed retention policy. Preserve metadata/local files longer if desired. Soft usage ceiling ~70–80% of current quota, warn and pause new optional uploads before hard limit; owner can export/archive/delete old confirmed cloud snapshots, keep unsynced files and flag missing cloud evidence. Distinguish retained vs pruned vs unavailable. Local free-space warning and safe cleanup only for eligible backed-up/expired evidence.

Use Vercel Hobby only for non-commercial hobby use. Supabase Free projects can pause or exhaust quotas; no paid upgrade or artificial keep-alive traffic to evade provider rules. Local operations continue, remote dashboard may be temporarily stale/unavailable. Use standard GitHub-hosted runners for the public repository within applicable free terms and limits; artifact storage and other resources can still have quotas. Disable paid usage, use path filters, caching, short retention, manual release builds. Never run untrusted public PR code on a personal self-hosted runner. Do not enable Cloudflare R2, paid SMTP, paid custom domains, paid logging/APIs or any billing plan. Free provider subdomains and GitHub OAuth are enough. Use quota estimates and provider dashboards, not fictional real-time billing telemetry. If free limits change, propose local/self-hosted alternative without implementing paid service. No commercial hosting or service commitments are required. Existing local hardware/network costs are excluded by owner.

## 12. ParkAI Web — first-class central control console

Responsive Next.js on Vercel, dark-first premium command console with laptop/desktop/large-screen layouts and adaptive tablet/mobile support. Equal product priority with Android; primary administration, access and data/file control. Web operations must be functional, not static cards or links back to the phone. Single owner GitHub login and simple workspace selector if needed. No landing-page marketing site, public tenant registration or subscription UI needed.

- Overview: entries/exits, active sessions/capacity, recognition issues, cash/manual revenue, recent events and devices, freshness indicators. Latest entry/exit snapshot panels with plate, confidence if available, time, status. Distinguish sample data and actual events.
- Monitoring/history: searchable paginated table by timestamp, plate/ticket, event type, device, location, confidence/status, sync/evidence. Record detail drawer with actual car/plate images, entry/exit pair, correction/audit. Filters and JSONL backup/export through Data Vault (no CSV).
- Review centre: no-read queue, snapshot zoom, raw OCR, manual verify/edit, unmatched exit and duplicates; save audited decisions.
- Operations and desktop POS: create manual entry/exit records, lookup and manage sessions, calculate fees, record cash/manual payments or free parking, issue/reprint/share tickets and receipts, resolve conflicts and correct records via audited transactional APIs. Share business rules with Android; no silent double charge or stale checkout. No remote physical command by default until adapter configured.
- Access and devices: owner identity, active/revoked devices, scopes/roles, one-time pairing codes, name/role/location, online/last-seen, battery/temp/version if reported, configuration revisions, revoke, updater status. GitHub owner only initially; no family invitation UI required until future scope. Provide authorized remote configuration, requested sync and optional gate authorization through a connected device/adapter; expose acknowledgement, failure, expiry and pending states. No pretending offline device is controllable or silently replaying stale physical commands. Android camera/inference remain local; no remote video requirement. OS install approval and local permissions cannot be bypassed.
- Settings: parking capacity, simple tariffs, site, owner workspace, retention, free-tier usage guidance, backup/export, device config and IoT adapter settings. Basic reports: daily/weekly traffic, occupancy, durations, recorded cash and unresolved events; charts only where useful.
- Data Vault and file control: primary owner interface for browsing, previewing, downloading and selectively deleting evidence; manage backups/archives, restore, cleanup and retention across connected devices and cloud. Per-store usage and last backup, manual/optional scheduled archives, JSONL and optional evidence download/restore, integrity status, retention settings, targeted cleanup, test-only reset and full parking reset with preview and explicit confirmation. See `docs/DATA_VAULT.md`.
- Slots: optional assigned-device/manual observations with timestamp, unknown state and simple grid. No external map API needed.

All applicable non-hardware operational and management functions should be accessible from Web. Use shared versioned contracts, authoritative server mutations and cross-platform business-rule fixtures; show synchronization freshness and do not pretend offline Android data is immediately visible. For remote commands use scoped authorization, unique IDs, revision/expiry, idempotency and acknowledged result; queued configuration/cleanup can apply on reconnect, but gate authorization expires and never replays. The console is not a generic GitHub repository or provider-admin shell: source files, credentials, APK signing and unrelated release streams are outside Data Vault authority. Do not route image bytes via Vercel for routine viewing; authorized direct short-lived URLs. Respect caching boundaries for protected data; no cross-user/shared public cache of records. Use RLS-backed user client wherever practical. Validate data mutations server-side; no service-role key in frontend. Keep web preview/test data separate from production, using local Supabase or an available free test project. Do not provision extra resources beyond free allowances.

## 13. GitHub Actions, releases and built-in updater

Use one **public** source monorepo; no separate APK, web or data repositories initially. Public APK/model assets download directly from GitHub, without embedded PAT or proxying large APKs through Vercel. Source openness does not authorize access to the owner dashboard or devices. All runtime data stays outside Git history. Backup assets use mutable GitHub releases; encrypt actual archives before uploading, no secrets in any archive. Do not enable repository-wide immutable releases while deletable archives share the repository. Independent streams: `android-v*` (stable/beta/nightly, with explicit channel and signed manifest), `web-v*` (optional release notes/deployment references), `models-v*` (compatible model artifacts), `archive-*` (mutable backup assets only). Never use generic latest-release lookup for the updater: select only Android manifests matching channel, package and compatible ABI/SDK, verify signatures and monotonic versionCode. No actual account/repo access or creation assumed.

Configure Vercel root `web/`, skip unaffected builds where supported, with relevant shared contracts included. GitHub workflow filters distinguish Android, web, database, models, docs and archive jobs; archive release assets do not commit source changes. Avoid broad release/tag triggers that compile every stream. See `docs/SECURITY_AND_CI.md` for triggers and credentials.

CI workflow: path-filter Android/web/db checks; Gradle wrapper with dependency cache, pinned toolchain/actions, least privilege, lint + tests + assemble; web lint/typecheck/test/build; SQL migration/RLS tests; release on approved manual trigger/tag. Produce signed APK, optional AAB for future (not required now), checksum, release notes, signed version manifest. VersionCode monotonic across update-compatible channels; test migrations. Use dedicated owner-controlled release signing key stored in protected secrets, backup securely offline. Debug builds are not install-compatible with release key unless explicitly configured; use separate applicationId suffix for debug if needed. Keep signing and manifest verification trust anchors documented, never invent keys or publish secrets.

Updater UX inspired by MeeTube screenshot: Material 3 bottom sheet with current/new version, release channel, download size, cumulative changes since installed version, mobile data warning, Wi-Fi preference, skip this version, later, update; Settings > About > check for updates. Show actual bytes/percentage, speed/ETA when measurable, determinate/indeterminate progress, pause/resume when server supports ranges, cancel/retry, background notification where platform allows, verified/ready state, OS installation steps, post-update what's new. Do not fake progress. Stable/Beta channels optional initially; nightly later if useful. Respect quota and user choice, avoid auto-install in the middle of parking operation.

Manifest includes versionCode/name, channel, min SDK, supported ABI, APK size/URL, SHA-256, release notes and timestamp. Verify signature using pinned public trust anchor, validate URL/HTTPS/expected package name, signing certificate and strictly newer version before installation. Verify downloaded file; do not trust unverified manifest/checksum alone. Use native package installer (PackageInstaller or supported Android install intent), guide unknown-app install permission and OS confirmation; ordinary unmanaged phones cannot guarantee silent install. Resume after permission/settings flow. Keep existing DB/evidence/settings; use Room migrations and tests, no destructive migration in production. Rollback via newer versionCode recovery release, not silent downgrade. Use separate model manifest/checksum/license and compatibility with runtime; model updates are optional, allow fallback and never load unverified files. No independent model server required initially.

## 14. IoT integration and deferred payments

Gate integration is intentionally small: configurable local controller address, authenticated `AUTHORIZE_OPEN` request, UUID, short expiry, gate ID, decision/session ID, acknowledgement/result, optional health test. Default no controller configured; include a clearly labeled simulator. HTTP first; MQTT only if needed. No cloud command replay after offline reconnect, no duplicate actuation on retry, no claim of movement based solely on HTTP success. Physical controller handles obstruction sensors, interlocks, stop/closing and emergency handling. Test with simulator or isolated LED first; actual barrier controlled only after owner verifies hardware and local safeguards. Do not expose unauthenticated controller to internet. Optional slot devices report state via same scoped identity pattern.

**UPI is explicitly deferred.** Preserve payment provider interface and ledger fields, but no UPI QR, bank credentials, payment SDK or gateway webhook in first build. Later: owner-configured VPA, amount/reference-specific standard UPI QR and optional manual acknowledgement; can generate QR locally. A VPA/QR alone cannot verify credit receipt. Automatic confirmation needs supported merchant/bank/provider API with signed server verification, amount/currency/reference/status checks, replay protection and idempotent transactions. Do not scrape SMS/notifications/accessibility or trust client success/screenshots. Any future payment provider fees/onboarding must be discussed separately under ₹0 policy. Keep parking payment state independent of passage/gate state. Manual cash records and ordinary ticket QR are not deferred.

## 15. Milestones and acceptance checks

Build coordinated Android + Web vertical slices; keep each milestone runnable. Both must receive design, implementation and test work from M0. No Android-only first half of roadmap; no web-only mock placeholder counted as delivered functionality. Do not attempt every feature in one huge commit. First usable APK and dashboard should arrive before optional extras. No delivery-date promises. Verify actual tools/environment before reporting completion.

| Milestone | Work | Done when |
|---|---|---|
| M0 Foundation | Repo/docs, compatible toolchains, shared design tokens, Android and Next.js skeletons, independent CI checks, first release/updater contract, Vercel setup | Both projects build/test; native All-in-one shell and responsive web console shell; installable APK artifact if available; updater contract/error paths tested; no paid services |
| M1 Parking core on both | Android Room, All-in-one setup, manual entry/exit, sessions, fee/tickets, history; web operations/session/POS UI with explicitly isolated demo fixtures and shared rule tests | One phone runs manual entry/POS/exit offline; restart preserves records; real QR resolves session; tariff/duplicate cases pass on both; web demo is functional and labeled, not claimed connected |
| M2 Connected owner console | Supabase schema/RLS, GitHub owner auth on both, Vercel, desktop POS and audited session mutations, private evidence, device pairing/access management | Owner can read AND manage authorized records from laptop; outsider/wrong device blocked; actual deploy only with configured credentials; one device paired; no secrets leaked |
| M3 Async sync and control | Outbox, metadata-first, photo upload, relevant session pull, retry/ack; web remote configuration, sync and freshness states | Offline/reconnect and replay tests pass; web shows pending images and actual latest data; unmatched events flagged; remote config acknowledged or honestly pending |
| M4 ANPR + web review | CameraX, pretrained detection/OCR, evidence, ROI and basic tracking; actual snapshots and audited review on both platforms | Real image/live capture recognizes sample plates; failed OCR saves true evidence; no duplicates from stationary vehicle; tests document actual accuracy and latency |
| M5 Web administration/Data Vault + Android polish | Desktop and mobile POS, monitoring, adaptive layouts, settings, reports, JSONL archives, evidence file controls, selective cleanup/restore, thermal modes, updater real download/install | End-to-end entry/POS/exit with ONE phone without laptop/cloud plus connected phone-and-web workflow; optional multi-device coverage (no extra physical hardware required for core acceptance); tested signed upgrade retains data; archive round-trip, selective deletion, offline no-resurrection and secret exclusion tests pass; real thermal/USB tests if hardware available |
| M6 Optional IoT & slots | Virtual controller, simple HTTP adapter, assigned-slot reports | Expiry/duplicate command tests; unknown stale slots; hardware remains disabled until safe validation |
| M7 Hobby release | Reliability/privacy/zero-cost review, model provenance, docs and fixes | All required acceptance gates pass or remaining limitations explicitly listed; no paid plans; installable build and usable dashboard |
| Later | Family invitations/multi-workspace, optional printer/laptop inference, UPI | Separate scope approval; no paid services introduced silently |

Tests: unit (tariff, plate normalization, state machine, retry, version comparison), DB (RLS and constraints, migration), API (auth/device role/idempotency), UI (manual capture, no-read, POS, onboarding, updater), end-to-end (offline, photo pending, entry/exit out-of-order), vision (consented day/night/angled/two-line plates; report whole-plate accuracy/false accepts and no-read rate, not just OCR confidence), hardware (actual USB, thermal soak, gate simulator). Required product acceptance: a single phone can independently complete parking operations including ANPR once the verified local model is available, manual fallback, billing, tickets, review and history; the authenticated laptop console can independently manage all cloud-backed non-hardware functions, including access/device revocation, evidence files and archive controls, without requiring a second phone. Test browser workflows with Playwright and cross-platform tariff/session parity, remote command status and authorization. Minimum safety acceptance: no cross-workspace access, no dropped locally committed events, no duplicate charge/session due to replay, no unsafe stale gate triggers, no fake recognition/evidence or unverified payments, no automatic paid upgrades. Performance goals are empirical, not promised numerical accuracy.

## 16. Repository structure and agent continuity

```text
ParkAI/
  AGENTS.md
  README.md
  android/                   # Gradle wrapper, app; feature packages initially
  web/                       # Next.js dashboard + minimal APIs
  supabase/                  # migrations, seed/demo, RLS tests
  contracts/                 # versioned event/manifest schemas, examples
  models/                    # model manifest/licenses; large binaries via releases if appropriate
  scripts/backup/            # trusted JSONL export/restore/cleanup tooling, added when needed
  hardware/                  # optional IoT simulator/adapter
  docs/
    PARKAI_MASTER_PLAN.md
    BUILD_STATE.md
    VISUAL_REFERENCES.md     # text-only brief; original assets outside repo
    DATA_VAULT.md
    SECURITY_AND_CI.md
    START_BUILD.md
  .github/workflows/
  .gitignore
  CHANGELOG.md
```

Do not create empty microservices or dozens of Gradle modules for this structure. Add directories only when useful. Record architectural decisions and updated version matrix in docs. Maintain `docs/BUILD_STATE.md` after each working milestone with commit SHA, actual commands/results, known failures, what was not tested, next task and manual setup required. Keep plan canonical; update it when owner changes scope, rather than letting chats diverge. Commit small logical changes on appropriate branches; preserve user changes and don't reset branches or force push. Never claim a deployed dashboard, build or model works unless verified; report artifacts, logs and blocked steps explicitly.

## 17. Start here (next agent)

1. Read `AGENTS.md`, this document, `docs/BUILD_STATE.md`, `docs/DATA_VAULT.md`, `docs/SECURITY_AND_CI.md`, `docs/VISUAL_REFERENCES.md` and locally supplied reference screenshots; inspect actual GitHub repository/branch if connected. Verify whether project already exists. If no repo access, create local files/patch only when asked; explain the exact missing connection rather than invent a repository.
2. Confirm compatibility from current official Kotlin/AGP/Compose/Android SDK and Next.js docs; choose stable pins, capture in version catalog and lockfiles. No hardcoded speculative versions from earlier chat.
3. Implement M0 as the first concrete increment for BOTH Android and Web. Use actual native Compose All-in-one UI and a responsive Next.js central console shell with honest offline/demo state. Set up GitHub Actions and updater foundations; build/test if tools available, report what ran. Do not claim a release until artifact exists. Keep reference files outside the public repo unless redistribution rights are confirmed; do not include them in runtime bundles.
4. Owner will need to supply/authorize actual GitHub repo, Vercel project and Supabase project configuration when applicable. Start local development without these wherever possible; don't request passwords or private keys in chat. Use provider dashboard/secret settings. GitHub OAuth app setup, owner stable ID and Android signing/manifest key creation are setup tasks, not already decided values. Select free region if available and record.
5. Proceed milestone by milestone after first build. Payments, CCTV, enterprise multi-tenancy, custom model training and paid services remain excluded. Scope decisions are already documented; no need to repeat the planning conversation.

### Outstanding decisions / constraints

- Canonical repository and initial write access were verified; owner stable OAuth identity, OAuth client setup and signing key remain unverified. Public repo/APK visibility is decided; real backup encryption key and optional schedule require owner setup. No repo or cloud service was provisioned in this handoff.
- Exact compatible stable toolchain/library versions and licensed pretrained plate weights require verification. ML Kit first is a proposed engineering choice, PaddleOCR alternative retained. No accuracy/heat/APK size verified yet.
- USB hardware, camera mounting, slot sensors and physical barrier protocol need actual hardware details/testing. No need to block local manual application on them.
- Exact palette/font rendering, app icon and detailed layout remain creative implementation choices informed by provided images; optional family/voice/printer/biometric/Hindi features are not release blockers.
- Photo size/retention and free quotas are starting assumptions, to be measured and monitored. Strict ₹0 service fees are the goal, not a guarantee of unlimited third-party service uptime or capacity.

## 18. Final decision record (revision 2.1)

This revision supersedes any earlier instruction to use private source or three repositories, private APK downloads, CSV exports, SQLite backup files, Git-committed data, Cloudflare, or a GitHub-only operational backend. Option C is final: Vercel Hobby + Supabase Free + GitHub Archive. One public repository, private authenticated administration, direct public APK/model downloads, JSONL backups, deletable archives and owner-controlled Data Vault. Existing Room/SQLite remains mandatory for local persistence. No continuous video. No UPI or CCTV. No paid service. No new cloud provider merely to support backups. Original reference images/video are private handoff material; original design tokens/text briefs may be public. Real archives encrypted by default; plaintext public data only for synthetic/explicitly authorized publication with deletion limitation understood. See supplemental documents for details.

Revision 2.1 additionally makes single-phone All-in-one operation a required acceptance gate and the web console the primary owner administration, access, file/data control and desktop operations product. Both platforms advance from M0; multi-device deployment is optional. This supersedes any earlier optional browser POS or mandatory multi-device acceptance language.

**End of specification.**
