# ParkAI cloud foundation (not deployed)
Initial M2 PostgreSQL migration for explicitly provisioned owner workspaces, locations, immutable tariff snapshots, sessions, cash/free settlement and audit. RLS denies anonymous access and cross-workspace reads; authenticated clients cannot write directly. Owner-only RPCs use database clock, revision checks, same-generation entry idempotency and composite foreign keys. Settlement re-quotes at server time and rejects changed fee rather than trusting client time. A QR is only an identifier, not authorization. No physical gate actions.

Do not apply to a production project until the owner approves and the tests pass. Bootstrap is manual and privileged only after verifying the stable GitHub provider ID against the authenticated Supabase user identity; never promote the first visitor. Use GitHub OAuth, RLS and publishable configuration only; no service-role key in Web client/APK. Test against actual Supabase Auth and PostgREST before acceptance. The disposable PostgreSQL job uses synthetic auth.uid and roles; this is not an actual OAuth or Supabase deployment test. PostgreSQL service uses major 17 tag, not a fixed digest; pin digest before production-quality CI. Device enrollment, private evidence/storage, outbox, tombstones, owner UI, hosted project, auth redirects and live sync are not implemented by this migration.

## Owner setup for the Access tab

Use a dedicated Supabase Free project after owner approval. Keep the public demo unconfigured until these steps are complete. This version supports one owner and one initial site. The second migration deliberately blocks unbound existing workspaces.

1. Run both files in migrations/ in filename order in the trusted SQL editor. Never run tests/bootstrap.sql on Supabase.
2. Enable only GitHub OAuth. Disable email, anonymous users, phone and other providers. Create the GitHub OAuth app with the Supabase callback shown in Auth settings. Keep its client secret in that provider setting only. Allow the exact HTTPS console origin with trailing slash as the site and redirect URL. Do not allow wildcards or PR redirects.
3. Set the two public variables in web/.env.example in Vercel Production using the project URL and a publishable key. Redeploy. Never add a secret or service-role key. Open Access and sign in once. An unbound account sees no operational data.
4. Independently verify the intended account's numeric GitHub user ID. Match it to provider_id for provider github in auth.identities. As the database administrator only, replace the placeholder and run the example below once. Choose the site name, capacity and hourly rate in integer paise. For a pre-existing workspace insert only the verified pair into parkai_private.owner_bindings after checking its owner_user_id. Never authorize by email or signup order.

   ```sql
   select parkai_private.provision_owner('<verified numeric GitHub ID>', 'Main lot', 12, 3000);
   ```

5. Disable new signups after onboarding. Sign in again. Test the workflow in a disposable environment before using real data. Delete the corresponding private binding to revoke client access. Verify denied reads and RPCs using a second, unbound account. The SQL tests simulate Auth and cannot prove hosted OAuth configuration.

The Access tab uses PKCE and tab-scoped storage. Its connected POS queries actual records only. The other pages use an entirely separate, synthetic ledger. Cloud tickets cannot look up offline Room data. A disconnected or ambiguous write requires a refresh and reconciliation before making a new entry.
