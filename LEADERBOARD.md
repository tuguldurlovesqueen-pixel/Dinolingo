# Dinolingo weekly competition

## Applying this patch

1. Overlay the ZIP at the repository root. Keep the rest of the existing project, including package.json, vercel.json, avatar-v1.js, lib/course.js and the original assets. Deploy HTML, scripts, service worker and functions together after staging checks. Ask anyone with an old tab open to reload. The offline cache is now v22.
2. Verify the existing leaderboard.rules fragment is published inside the Firestore database documents match. All client reads and writes to competition/** must be denied, including authenticated users and subcollections. Remove any overlapping broad grant if present. Preserve unrelated ownership rules. No rules change is needed if already configured. Leave automatic single-field indexes enabled for w, due, purgeAt and archiveAt. No composite index or data reset is required.
3. Keep the existing private DINOLINGO_ADMIN_JSON, Google sign-in, owner settings and auth proxy. The existing service account needs Firestore read/write and Firebase Auth lookup access. Keep the API project guard. Never commit a key. The maintenance gate defaults to enabled if its settings document is missing. Developer settings and gifts still require the original owner check. Server mutations check live maintenance settings. Access decisions on a warm instance can lag by 25 seconds. A visible page rechecks after 120–135 seconds and on return or reconnect. An already public snapshot may stay on the CDN until its three-minute expiry.
4. No new service, billing change or cron is needed. The existing protected GET without a view action remains optional and requires CRON_SECRET. Avoid running the previous payout function alongside this release. For an uncomplicated transition, switch at a week boundary.

## Migration and rollover

Weeks start Monday at 00:00 in Ulaanbaatar (Sunday 16:00 UTC). The cutoff is absolute. With no traffic, writes happen lazily. Requests drain up to three due groups at a time and a returning account resolves its own outstanding group before rank lookup or joining. Each group closes in one transaction. Its durable receipt, updated ranks, balance increments and numbered inbox entries commit together. Dismissing a notice acknowledges its sequence and never credits the wallet a second time.

The previous single table stops taking scores on upgrade. Its recorded scores remain eligible for the original formula at the normal cutoff. The migration processes at most 40 old rows per pass and respects competition/weeklyPayout. Large legacy tables may take several requests. No participant is copied into the new competition. Everyone starts at Хүрэл and must explicitly join. Old inbox records, balances, avatars and local progress are retained.

Under competition/state, ranks stores persistent tier, inactivity markers, optional weekly enrollment and latest result. seats allocates sequential groups. groups holds the closing receipt and a capped rows subcollection. snapshots stores leased public results. A public seat number is local to a single weekly group. Only the private response associates it with the viewer. Cleanup after eight weeks removes bounded pages of temporary data and keeps receipts, rewards and inbox history.

Only a positive enrolled score resets inactivity. Two complete missed weeks consume one decay step. If a competitive demotion falls on that same step, the step is recorded as satisfied and only one tier is lost. The Bronze floor always applies.

## Scoring limits

This archive contains one test lesson with nine exercises. The app awards lesson XP only on first completion. Consequently an account with the lesson already credited has no fresh competitive lesson in this build. Sustained advancement through five ranks needs more curriculum. When adding content, extend both the embedded catalog and lib/course.js, including prerequisite validation. Existing cumulative earned XP maps to the only lesson in this release.

A correct response for each exercise and a matching enrollment ticket are required for competitive credit. The server grades answers and awards 10 base XP once per lesson per account. It ignores client totals and dates. Local inventory boosts still affect personal progress. Local-only boosts, gifts, previews, practice and replays never increase competition scores. A lesson resumed from an older version without a full answer record remains local. As the offline app contains answer keys, grading cannot prove human participation.

The account-scoped browser queue retries on reopen or reconnect and normally sends after about three minutes. It attempts an early flush 25 seconds before cutoff. Suspended browsers and offline devices cannot guarantee delivery. A late valid submission earns personal XP only. The existing local lesson history, quest earnings and inventory remain device-local. Wallet credits, debits and reward acknowledgments use the server. A refill waits for confirmation of its wallet portion. No new cosmetic purchase system is introduced.

## Verification

Run from the project root after installing the existing dependencies.

```sh
python3 tools/check_curriculum.py
node tools/check_grading.js
node tools/check_maintenance.js
node tools/check_queue.js
node tools/check_ranks.js
# With an isolated local Firestore emulator running
FIRESTORE_EMULATOR_HOST=127.0.0.1:8791 node tools/check_ranks.js
```

The integration script uses a unique demo project and rejects non-loopback emulator hosts. SDK instrumentation counted returned documents, charging at least one read per empty query. One sequential request per viewer with an expired snapshot, all Bronze, no CDN, yielded the following counts.

| Viewers | View requests | Old reads | New reads | Old / new row queries | New cache writes |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 40 | 40 | 1,600 | 83 | 40 / 1 | 2 |
| 100 | 100 | 10,000 | 209 | 100 / 3 | 6 |

The old view made zero cache writes. This measures the public view only. It excludes access, personal state, joins, XP, migration, settlement and network or billing overhead. Each subsequent warm view used one snapshot read before CDN caching. The browser now schedules a visible board refresh around every three minutes with jitter. Idle XP batches make zero API calls. These measurements do not establish production capacity. Verify Google identity, rules, CDN headers, maintenance, the first real rollover and quota usage on the intended deployment.
