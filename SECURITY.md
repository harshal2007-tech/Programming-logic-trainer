# Security

This document records the security posture of Programming Logic Trainer after the local Phase 2 hardening work and the publication of the reviewed source snapshot. It is a deployment gate, not a claim that production is fully hardened.

## Current status

- The reviewed source snapshot is published in the public GitHub repository. It is a **single root commit** built from the reviewed working tree; the private local development history was not pushed.
- **Production has not been changed.** Vercel, Railway, DNS, environment variables, services and production data were not modified.
- The live deployment still runs the pre-Phase-2 build until a validated deployment is explicitly approved.
- Phase 2 hardening is present in the source tree but has not passed Linux staging validation and is not deployed.

## Public snapshot policy

The public snapshot was curated and reviewed before publication:

- No `.env`, database, SQLite journal/WAL file, keystore, private key, credential file or local backup is included.
- Historical `login.json`, `env.txt` and the local Windows shortcut were removed from the published tree.
- Local scratch scripts, test JSON, captured output, internal worklogs and the duplicate Word report were excluded.
- The unused legacy `backend/server.js` prototype was excluded because it contained a default login fallback and logged credentials.
- Login screenshots that showed a visible test password were excluded.
- Documentation was reviewed for personal email addresses, account names, production user counts, local Windows paths, private LAN addresses and password-hash references.
- The public commit has no parent, so the historical `.env` commit is not reachable from the published branch.
- Local development history remains private. **Do not push local history, tags or branches to the public remote.**

## Confirmed historical exposure

An earlier local commit tracked a `.env` file:

- Added in the audit-baseline commit.
- Removed from tracking in a later security cleanup commit.

The audit also found two additional tracked local files in the same baseline:

- `login.json`, containing a local login username and password.
- `env.txt`, an empty scratch file.

The historical `.env` and `login.json` values were non-empty and matched the current local `.env` for the session/login settings. **Treat those values as exposed:**

- Rotate them if they are still used anywhere.
- Check whether the same password or secret is reused in other systems.
- Do not rely on deleting the files from the current working tree; the private local Git history and any local/cloud backups may still contain them.
- The current authentication code does not reference the old `SESSION_SECRET`, `LOGIN_PASSWORD` or `LOGIN_USERNAME` variables, but that does not make the historical values safe.

No secret values are reproduced in this repository. Removing the files from the private local history would require a deliberate history rewrite and explicit approval; it is not performed automatically because it changes commit hashes and can disrupt existing local branches/checkpoints.

## Controls implemented locally

### Authentication and sessions

- Passwords use salted `scrypt`.
- HTTP auth routes use asynchronous `scrypt` so login/registration cannot block the event loop.
- Web session tokens are random 256-bit values stored only as SHA-256 digests.
- The raw web token exists only in the `HttpOnly`, `SameSite=Lax` cookie; it is `Secure` in production.
- Legacy raw session tokens are migrated in place without logging users out.
- Mobile bearer tokens are stored as SHA-256 digests.
- Auth rate limits fail closed on database/limiter errors.
- Login has both per-IP and hashed per-account limits.
- Unknown-account logins perform a dummy scrypt verification to reduce timing enumeration.
- Malformed cookie encoding cannot throw out of session middleware.

### HTTP boundary

- CSP, Permissions-Policy, COOP, CORP, `X-Content-Type-Options`, `X-Frame-Options` and `Referrer-Policy` are set by Express and Vercel.
- HSTS is set when `NODE_ENV=production`.
- State-changing API requests are checked against `Origin` / `Sec-Fetch-Site`.
- Allowed origins come from `PLT_ALLOWED_ORIGINS` or the built-in production/local list.
- JSON body parsing happens after the cross-site guard.
- SQL uses prepared statements.
- Hidden test inputs/outputs are not returned to clients.

### Execution containment

- Learner processes run as UID/GID `10002` when the API is root on Linux.
- `setpriv` clears supplementary groups and sets `no_new_privs`.
- `prlimit` applies address-space, CPU, process-count, file-size, file-descriptor and core limits.
- Batch Run, Submit and interactive execution all share the same global concurrency queue.
- The queue is capped by `MAX_QUEUE_EXEC` (default `100`); excess work receives HTTP 503 with `Retry-After`.
- Workspaces live under `/run/plt-exec` (mode `711`), are chowned to the runner and are deleted after use.
- Learner environments exclude API secrets and use a workspace-local `HOME`/`TMPDIR` on POSIX.
- C/C++ remote execution is disabled by default on Linux.
- The image removes setuid/setgid bits and installs `util-linux` for `prlimit`/`setpriv`.

## Known residual risks

These are not fixed by Phase 2 and must be addressed before claiming a fully hardened multi-tenant execution platform:

1. **The API process runs as root** inside the container so it can drop privileges. A vulnerability in the API itself would still be high impact.
2. **All learners share runner UID `10002`.** One learner can potentially inspect or signal another learner's processes/workspace. Per-run UIDs or a per-run sandbox are required for stronger isolation.
3. **No seccomp/AppArmor profile and no network namespace.** Learner code can make network connections and reach internal services.
4. **No cgroup memory/disk quota.** RLIMIT values are best-effort and do not provide per-run aggregate accounting.
5. **CSP requires `'unsafe-eval'`** because Monaco's AMD loader uses `new Function()`. Replacing it with a bundled ESM Monaco build is a future improvement.
6. **Single-node SQLite** remains a scaling and availability constraint. It is not suitable for 40,000 concurrent users without a migration plan.
7. **The execution queue is in-process.** Multiple API replicas would each have their own queue and concurrency limit.
8. **Production session migration is not tested** against a copy of production data.

## Required staging validation

The complete procedure, including image build, container startup, backup/rollback and the production-data migration drill, is in [`docs/STAGING_VALIDATION.md`](docs/STAGING_VALIDATION.md).

Before any production deployment, build the image and run this inside the Linux container as root:

```bash
npm run validate:sandbox
```

The validator is included in the image (it is the only file from `scripts/` that the production image copies).

The validator checks:

- runner UID/GID;
- `no_new_privs`;
- workspace writability;
- execution-root non-listability;
- denial of `/data/app.db` and `/proc/1/environ`;
- absence of setuid/setgid files;
- Python, C and Java compile/run as the runner;
- enforcement of the address-space limit.

It does **not** test network egress; the current design allows it.

Also required in staging:

1. Run `npm run test:unit` from a full checkout with dev dependencies. The production image intentionally excludes `tests/` and dev dependencies.
2. Run `tests/api_security.js`, `tests/api_smoke.js` and `tests/interactive_api.js` against the staging server.
3. Run `tests/api_queue.js` against a staging server started with `MAX_CONCURRENT_EXEC=1` and `MAX_QUEUE_EXEC=1`.
4. Exercise session migration against a copy of production data.
5. Verify CSP/Monaco through the staging proxy.
6. Run load testing only after explicit approval and only against staging.
7. Run penetration testing only after explicit approval and only against staging.

## Deployment gate

Do not deploy until all of the following are true:

- [ ] Linux sandbox validator passes.
- [ ] Unit, API security, smoke and interactive suites pass in staging.
- [ ] Session migration is tested on a production-data copy.
- [ ] A database backup and rollback plan are in place.
- [ ] Secrets exposed in historical `.env`/`login.json` are rotated or confirmed unused and non-reused.
- [ ] Load and penetration testing are approved and completed for the target scale.
- [ ] The deployment is explicitly approved by the project owner.

## Secret handling rules

- Never commit `.env`, databases, private keys, keystores, tokens or credentials.
- `.env` and common secret/database patterns are ignored by `.gitignore`.
- Do not paste secret values into chat, logs, issues or test output.
- Use synthetic accounts and test data for security tests.
- Keep production database inspection read-only.
- The reviewed public snapshot is approved. Never push the private local development history or its tags/branches.

## Reporting a vulnerability

Use GitHub's private security advisory flow for this repository, or contact the maintainer at [@harshal2007-tech](https://github.com/harshal2007-tech). Do not open a public issue containing a secret, a working exploit or production data. Include the affected route/component, a minimal reproduction with synthetic data, and the impact you observed.
