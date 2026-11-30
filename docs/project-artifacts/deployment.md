# Vercel deployment and backups

This is the operating runbook for MindAtom on Vercel with a private Neon PostgreSQL database. The user selected **free plans only** and **new online accounts** on November 25, 2026. Existing local SQLite accounts and their PIN pepper stay on the development computer. Do not copy them into GitHub or the online database. Actual provisioning, publication, backup runs, and restore evidence belong in [Project status](status.md); configuration in the repository alone does not establish that the website is online.

## Service responsibilities

| Service | Responsibility |
| --- | --- |
| Public `RamMarthi9/MindAtom` repository | Source code, reviewed SQL lesson content, tests, project artifacts, and pull requests. Private account records are not Git files. |
| Vercel | Build and serve the Vite website over HTTPS; execute its same-origin Node account API. |
| Neon | Persist private accounts, hashed sessions, topic progress, and authentication counters independently of Vercel deployments. |
| Private `RamMarthi9/MindAtom-backups` repository | Run the scheduled backup caller and retain encrypted database exports as private Actions artifacts for 30 days, separate from Git history and public source. |

The production function must never write an account database or generate a PIN pepper on its temporary filesystem. The browser never receives the database URL or server secrets. Using PostgreSQL for account storage does not change the general SQL learning syllabus. Vercel supports Node functions under `api/`, including a standalone frontend alongside them. See [Vercel's Node runtime documentation](https://vercel.com/docs/functions/runtimes/node-js).

## Provisioning and settings

### Current provisioning state

MindAtom is online at **[https://mindatom-rammarthi9.vercel.app](https://mindatom-rammarthi9.vercel.app)** on Vercel Hobby with the existing Neon Free account database. GitHub repositories `RamMarthi9/MindAtom` and private `RamMarthi9/MindAtom-backups`, Vercel project `mindatom`, and Neon project `MindAtom` retain their existing resource IDs. The implementation merged through [PR 8](https://github.com/RamMarthi9/MindAtom/pull/8), and its [post-merge CI](https://github.com/RamMarthi9/MindAtom/actions/runs/46345813021) passed. The documentation follow-up [PR 9](https://github.com/RamMarthi9/MindAtom/pull/9) merged at `4711df2ca4ea9dfe656de3fbce08a08d3f442338`; production deployment `dpl_62gELXix4XWT7NohZWYxndV5oKhp` reached READY.

At 03:16:44.776 UTC on November 30, real HTTPS checks passed new signup, two existing test-account sign-ins, saved progress, account isolation, completion/reopening writes, logout/fresh sign-in, cookie attributes, no-store responses, and authorization/origin guards. Browser assets contained no production secrets. Public checks at 03:19:48 UTC confirmed the MindAtom title, favicon/touch-icon references, and exact supplied-logo bytes. Both old canonical and beta hostnames redirect to the new origin with paths and query strings preserved. A new hostname requires fresh sign-in, after which existing server progress is available. The renamed private workflow passed production backup `46345700417`, and `BACKUPS_ENABLED=true` is verified. The original production restore drill and current CI backup/restore checks remain the restoration evidence; no new production restore drill was run. Browser automation remained unavailable, so visual, viewport, keyboard, and native refresh/reopen scenarios are unverified for the rebrand.

| Resource | Value and verification state |
| --- | --- |
| Neon organization | `Ram`, `org-old-water-82945713`, plan `free` |
| Public source repository | `RamMarthi9/MindAtom`, repository ID `1461796713`; rename verified |
| Private backup repository | `RamMarthi9/MindAtom-backups`, repository ID `1472069855`; rename and private visibility verified |
| Neon project | `MindAtom`, `curly-night-94282919`; rename and 21,600-second restore history verified |
| Database version and region | PostgreSQL 17; Singapore, `aws-ap-southeast-1` |
| Production branch | `production`, `br-morning-band-bi4xexlh` |
| Database and owner role | `sqlflashcards`; `sqlflashcards_owner` |
| Application schema | `sqlflashcards`, schema version 1 and pepper marker initialized transactionally; account, session, progress, and attempt-limit tables with indexes |
| Backup role | `sqlflashcards_backup`, read-only access scoped to this database/schema and current/future tables; configured only in the private backup repository |
| Compute endpoint | `ep-bold-waterfall-bic9mlyh`; minimum and maximum 0.25 CU |
| Restore history | 21,600 seconds (six hours), confirmed in project settings |
| Idle suspension | Returned `suspend_timeout_seconds=0`, which selects the Free plan's five-minute default |
| Vercel workspace and project | `rammarthi9s-projects`, `team_6pW6G8ol6ArDKHBxXRK3PTsl`; `mindatom`, `prj_PlBWCTWWQQdir7vI0WcA4ErnbT90`; rename verified |
| Runtime and canonical origin | Node 24, Singapore `sin1`; `https://mindatom-rammarthi9.vercel.app`, domain/deployment and live account flow verified |

The production PIN pepper and a separate backup-encryption key are retained in a Windows-user DPAPI-encrypted file outside the repository. Vercel Production has the pooled database URL, new canonical `APP_ORIGIN`, stable pepper, and `NODEJS_HELPERS=0`; previews receive no production secrets. The preferred `MINDATOM_PIN_PEPPER` key contains the original pepper value. The legacy sensitive key could not be renamed directly, so its identical value remains under `SQLFLASHCARDS_PIN_PEPPER` for rollback; conflicting values fail closed. The private backup repository has only its read-only database connection and encryption key. Temporary restore credentials and the pepper were removed from GitHub after the drill. Queries confirmed schema version 1 and the backup role's schema USAGE and table SELECT, no INSERT/DELETE, and no neon_superuser membership. Windows-user encryption protects the local recovery copy; retain a separately recoverable private copy before relying on it for production recovery.

### Rebrand deployment continuity

The [branding reference](branding.md#compatibility-and-data-preservation) records identifiers retained to protect existing accounts and backups. Rename repository and provider display names without recreating their resources. Keep the original database, roles, schema, encryption key, and PIN pepper. Update Vercel's Git connection and `APP_ORIGIN`, publish the reviewed source, and verify saved progress through sign-in at the new HTTPS origin. A new hostname requires a fresh sign-in because cookies are host-scoped. Update both SHA-pinned references in the private caller after the renamed reusable workflow passes checks, then run a real encrypted backup and confirm its artifact. Historical run links and restore artifacts remain evidence for their original runs.

The first deployed `vercel.json` host-rule probe returned 200 rather than a redirect. Manual Vercel alias settings initially produced 307 redirects, but those settings reset after PR 9's automatic deployment. The operating fix is now the enabled **Vercel project routing rule** `MindAtom legacy website redirects`, ID `8589c9cc-ad34-40c7-b288-c5deec20ee43`. Its staged version `a40486e8-c75e-41c5-b52c-21e4ad46b9cc` was promoted to production:

| Rule field | Value |
| --- | --- |
| Source | `^/(.*)$` |
| Host condition | `(?:sqlflashcards-rammarthi9\|sqlflashcards-beta)\.vercel\.app` |
| Destination | `https://mindatom-rammarthi9.vercel.app/$1` |
| Status | `308` |

At 03:27:59 UTC on November 30, HTTP checks passed the canonical homepage title, exact logo, favicon, and both old hostnames' root/path/query redirects after this project rule was promoted. The route readback confirmed `enabled: true`, `staged: false`, and `routeType: redirect`; at 03:29:09.412 UTC, all four old-host root and asset-path/query checks explicitly returned 308. Retain this project-level routing configuration; do not depend on manual alias redirects or source rules alone. Persistence across the next automatic deployment is a separate check, with its actual result to be recorded in the follow-up PR release record.

### Deployment procedure

1. Connect the intended Vercel and Neon accounts, confirm their free plans, and create a dedicated Neon **PostgreSQL 17** database. Match the database region to the Vercel function region where available. Do not purchase services or upgrade a plan without a new budget instruction.
2. Create the Vercel project from `RamMarthi9/MindAtom`. Use the repository's `vercel.json`, **Node 24** for the Vercel runtime, build command `npm run build`, and output directory `dist`. Development and CI also support Node 22 through `.nvmrc`; do not select an unsupported runtime merely because a newer local version exists. `api/[...path].js` serves the single-segment account routes; `api/progress/[topicId].js` explicitly serves nested topic writes. Both export the same built server handler and bundled catalogue. Vercel's standalone Node route mapping must be verified with an actual nested progress write, rather than assuming Next.js catch-all routing. Publish reviewed source only; record the commit, deployment URL, and outcome in status.
3. Set the following values in **Vercel Production** environment settings, never as `VITE_*` variables or checked-in files. The adapter requires Vercel production execution and rejects API requests in Preview deployments. Do not give previews the production database connection or PIN pepper.

| Vercel setting | Required value |
| --- | --- |
| `DATABASE_URL` | Neon pooled PostgreSQL connection URL with verified TLS, for this application's database only. |
| `APP_ORIGIN` | Exact canonical `https://` website origin, without path or trailing slash. Mutation requests must match it. |
| `MINDATOM_PIN_PEPPER` | Preferred name, with legacy `SQLFLASHCARDS_PIN_PEPPER` accepted for compatibility. Preserve the same value during rename. Stable, privately generated random secret of at least 32 characters; retain a separate recoverable copy. |
| `NODEJS_HELPERS` | `0` at build time and runtime, so the shared request handler receives the Node request stream. Vercel's Production environment setting supplies both. |

`VERCEL` and `VERCEL_ENV` are platform-provided execution settings, not values to imitate on another host. The API uses Vercel's overwritten `x-vercel-forwarded-for` header for the client IP, requiring one valid address; arbitrary forwarding headers are not trusted. Local development and the standalone Node server retain their separate socket-peer proxy configuration.

The PostgreSQL store initializes its `sqlflashcards` schema transactionally, validates the schema version and PIN-pepper marker, and refuses incompatible state. Its bounded pool uses at most two connections per function instance. Account authorization, shared attempt limits, and progress version checks still run in the database. Once accounts exist, changing the pepper without a migration makes their PIN verifiers unusable; restore the original secret instead.

4. Deploy and confirm the canonical HTTPS address. If its origin changes, update `APP_ORIGIN` and redeploy. The production adapter does not infer a trusted mutation origin from a visitor-supplied host header.
5. Complete the release checks below. Enable the backup workflow only after configuring its secrets and running a successful backup/restore drill.

## Free-plan operating limits

Neon's Free restore history is limited to **six hours or 1 GB of changes**, whichever is reached first. This is useful for recent mistakes but does not replace a retained export. Confirm the actual project setting rather than assuming it was activated. Longer restore history and scheduled provider snapshots may require a paid plan, which is not authorized. See [Neon's history-window documentation](https://neon.com/docs/postgres/backup-restore/history-window).

On Free, compute automatically suspends after five minutes without activity. The API value `suspend_timeout_seconds=0` means the plan default; it does not disable suspension. An explicit 300-second setting was rejected during provisioning because Free does not permit changing the interval, so the project was created with the permitted default and no plan upgrade. See [Neon's scale-to-zero guide](https://neon.com/docs/guides/scale-to-zero-guide) and [endpoint API reference](https://neon.com/docs/reference/api/endpoints/update-project-endpoint). This confirms the setting's meaning; an observed idle transition has not yet been recorded.

Monitor Vercel, Neon, and private GitHub Actions usage against their free allowances. Quotas can pause service or backup execution; persistent storage means data survives function restarts and redeployments, not unlimited capacity or guaranteed availability. Keep paid spending disabled and report quota problems before considering an upgrade. Recheck provider limits when provisioning rather than relying on this document as a pricing guarantee.

## Daily encrypted backup

The public source repository exposes the reusable `Database backup` workflow in [backup.yml](../../.github/workflows/backup.yml); it has no public schedule or manual backup trigger. A separate caller in the private `RamMarthi9/MindAtom-backups` repository schedules **03:17 UTC / 08:47 India time** daily and supports manual dispatch. Both the reusable-workflow reference and its checked-out `source_ref` must use the same reviewed, full 40-character commit SHA from the public source repository. Do not use a moving branch reference for secret-bearing backup execution.

The private [MindAtom-backups repository](https://github.com/RamMarthi9/MindAtom-backups) and its artifact visibility are verified. Its [caller workflow](https://github.com/RamMarthi9/MindAtom-backups/blob/main/.github/workflows/backup.yml) at commit `f9ee8c53a1210b9c81d7d6bdf49aa89c4d8c227a` pins reviewed MindAtom source `7ae149e113bbbaeead52a9fe554ceaa57f2bf44d` in both the reusable-workflow reference and `source_ref`. [Production backup 46345700417](https://github.com/RamMarthi9/MindAtom-backups/actions/runs/46345700417) succeeded after the rename and created private artifact `15343694200`, named `mindatom-backup-46345700417-1`, expiring December 30, 2026 at 03:14:08 UTC. `BACKUPS_ENABLED=true` was read back after the update.

The earlier production backup [46290907898](https://github.com/RamMarthi9/MindAtom-backups/actions/runs/46290907898) and isolated restore drill [46291075395](https://github.com/RamMarthi9/MindAtom-backups/actions/runs/46291075395) remain the production restoration evidence. That drill verified original-pepper sign-in, progress isolation, empty old sessions, and a new write surviving reconnection in `sqlflashcards_restore_20261129`. Rebrand CI also passed encrypted backup/restoration; no new production restore drill was run for the rename.

The caller permits manual dispatch and requires `BACKUPS_ENABLED=true` for scheduled runs. The daily schedule is enabled on the private repository's default branch after a temporary pause for the rename. GitHub scheduling can be delayed or dropped; this is a daily target, not a guaranteed recovery-point SLA. The recorded production backups were manually dispatched; a scheduled invocation is not yet recorded. Check the latest successful run and artifact age. See [GitHub's scheduled-workflow guidance](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule).

Configure these **GitHub Actions secrets only in the private `MindAtom-backups` repository**. Do not add database access or backup keys to the public source repository:

| Secret | Purpose |
| --- | --- |
| `BACKUP_DATABASE_URL` | Direct, unpooled TLS connection for a dedicated read-only backup role in the production database. |
| `BACKUP_ENCRYPTION_KEY` | A separate cryptographically random 32-byte key encoded in base64; retain a private recovery copy outside GitHub. |

Grant the backup role connection access, `USAGE` on schema `sqlflashcards`, and `SELECT` on all its tables. Configure default table privileges for the role that owns future migrations so new tables remain readable by backups. Do not grant the backup role permission to alter or delete application records. Create its password privately; never put credentials in SQL examples, Git, CLI arguments, logs, or pull requests.

The workflow uses PostgreSQL 17 tools and Node 22. [backup-database.mjs](../../scripts/backup-database.mjs) streams a consistent custom-format `pg_dump` of the `sqlflashcards` schema directly into AES-256-GCM encryption; the archive includes accounts and PIN verifiers, progress, counters, and schema metadata. It retains the sessions table definition but excludes its rows, so restoration requires everyone to sign in again and does not revive revoked sessions. The archive contains no raw PINs, raw session cookies, encryption key, or PIN pepper. `pg_dump` provides a consistent snapshot while writes continue; see the [PostgreSQL backup-tool documentation](https://www.postgresql.org/docs/17/app-pgdump.html).

New encrypted exports use `mindatom-backup-<run-id>-<run-attempt>`; historical artifacts keep their original names, with 30-day retention in the private caller repository. Reusable backup execution requires the private caller boundary; no backup artifact belongs in the public source repository. Artifacts expire and consume the backup repository's storage allowance. Download a recovery copy before expiry when a longer retention period is required; such a change must stay within the user's budget and use private storage. Do not commit archives, decrypted files, private keys, or database records.

With secrets supplied privately in the process environment, a manual backup is:

```text
node scripts/backup-database.mjs --output <private-output-path>
```

The command must succeed and produce an encrypted archive before the backup is counted as completed. A workflow file, a skipped job, or an upload without a usable archive is not backup evidence. Retain the original PIN pepper separately from both the database archive and backup key; restoring the database without the pepper does not restore usable sign-in.

## Restore drill and recovery

1. Download a successful encrypted artifact privately. Keep the production website pointed at its current database during the drill.
2. Create an **empty, isolated PostgreSQL 17 database** for restoration. It must not be the live database or contain unrelated tables. Supply its direct TLS URL through `RESTORE_DATABASE_URL`, its exact database name through `RESTORE_DATABASE_NAME`, and the matching `BACKUP_ENCRYPTION_KEY` through private environment settings.
3. Run the guarded restore script. It requires the explicit empty-target flag, refuses a populated target, authenticates the encrypted archive, and restores transactionally without `--clean`:

```text
node scripts/backup-restore.mjs <encrypted-archive> --confirm-empty-target
```

For private inspection only, the separate decrypt command writes to a new file and removes partial output on authentication failure:

```text
node scripts/backup-crypto.mjs decrypt <encrypted-archive> <new-private-dump-file>
```

4. Confirm the restored sessions table is empty. Point an isolated application instance at the restored database with the **original PIN pepper**. Verify schema/pepper acceptance, fresh account sign-in, expected completion/incompletion values, and separation between two accounts. Test a new write and fresh sign-in. Record the archive/run ID, time, target identity without credentials, counts or expected test results, and outcome in status.
5. For an actual recovery, compare the restored data against the recovery objective before switching the production `DATABASE_URL`; redeploy and repeat the HTTPS checks. Preserve the previous database until recovery is verified. Do not overwrite production merely to test restoration.

The private `restore-drill.yml` workflow can download a backup by its run ID and execute this procedure, with two dedicated account fixtures. Its rename update `a7bb3cdae30e22c553f197b3bc08223f94a01de9` accepts the MindAtom or legacy SQLFlashCards artifact naming convention, pins public source `7ae149e113bbbaeead52a9fe554ceaa57f2bf44d`, and pins the private verifier at `4e24060`. Its temporary restore URL, database name, original pepper, and fixture secrets were removed after the November 29 drill. Supply those privately again for a future drill and use a new empty database; the verified `sqlflashcards_restore_20261129` database is populated and must not be reused as an empty restore target.

An export restores the database snapshot time; later changes are absent. Consider Neon point-in-time recovery for incidents within its retained history, while keeping the encrypted export path for an older or independent restore. Provider restore operations and destination changes must be explicit and verified.

## Release verification

Record actual results, not inferred success, in [status](status.md):

- Repository checks and real PostgreSQL integration tests pass for the published commit; deployment reports success for that source.
- The public HTTPS URL loads the app; API responses are JSON with `no-store`, and session cookies are Secure, HttpOnly, and SameSite=Strict.
- Create two test accounts; completion in one does not appear in the other. Sign out/in, refresh/reopen, and use another browser to verify saved progress.
- Redeploy the same source or exercise a new function instance; saved records remain in Neon. Verify invalid origins, forged account IDs, and excessive attempts are rejected.
- Complete an encrypted backup and isolated restore drill, including restored sign-in with the retained pepper. Confirm the private caller is on its default branch, pins the reviewed source SHA in both places, has its private secrets configured, and is enabled; verify the latest artifact is usable and private.
- Check narrow layout, keyboard navigation, and sign-out. Confirm production secrets are absent from browser assets and logs, and preview API execution cannot access production records.

Hosting, backup activation, and the restore drill are currently separate verification items; use the latest status entry for their completion state.
