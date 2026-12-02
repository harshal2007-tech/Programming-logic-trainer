# Staging Validation Runbook

**Status: NOT YET RUN as of 2026-11-14.** This is the gate that must pass before the Phase 2 hardening can be deployed. Nothing in this document has been executed on a Linux host; the Windows development machine has no Docker or WSL.

The purpose is to validate the Linux-only execution containment and the hardened HTTP/auth path in an isolated environment, using synthetic accounts and a disposable database. Do not point this at production, and do not mount production credentials.

## 1. Prerequisites

- A Linux host, VM, or Docker Engine with Linux containers. Docker Desktop on Windows/macOS is acceptable if it uses the Linux engine.
- Docker 24 or newer.
- A checkout of the reviewed repository at the commit you intend to deploy. If you are working from the private development history, use the `security/phase2` branch.
- At least 4 GB RAM, 2 CPUs, and 10 GB free disk. Java compilation is the heaviest step.
- No production `.env`, database, volume, or secrets mounted into the staging container.

All commands below are run from the repository root.

## 2. Build the exact production image

```bash
docker build -t plt-staging:phase2 .
```

The image includes the sandbox validator at `/app/scripts/validate-execution-sandbox.js`. Confirm it is present:

```bash
docker run --rm plt-staging:phase2 ls -l /app/scripts/validate-execution-sandbox.js
```

## 3. Start an isolated staging instance

Use a named volume so the database persists for the duration of the tests:

```bash
docker volume create plt-staging-data

docker run -d --name plt-staging \
  -p 127.0.0.1:3100:3000 \
  -v plt-staging-data:/data \
  plt-staging:phase2
```

Wait for health:

```bash
curl --fail --retry 30 --retry-delay 2 http://127.0.0.1:3100/api/health
```

The API runs as root inside the container so it can drop to the runner UID. This is a known residual risk; the staging gate verifies the drop, not the removal of root from the API process.

## 4. Run the sandbox validator inside the running container

```bash
docker exec plt-staging npm run validate:sandbox
```

The validator checks:

- runner UID/GID `10002`;
- `no_new_privs`;
- workspace writability;
- execution-root non-listability;
- `/data/app.db` and `/proc/1/environ` denial for the runner;
- absence of setuid/setgid files;
- Python, C, and Java compile/run as the runner;
- enforcement of the address-space limit.

It intentionally does **not** test network egress; the current design allows it. A non-zero exit code is a deployment blocker.

## 5. Run the HTTP suites against staging

The production image deliberately excludes `tests/` and dev dependencies. Run the suites from a full checkout on the Linux host (Node 22.13+), pointing at the staging container:

```bash
npm ci

BASE_URL=http://127.0.0.1:3100 npm run test:unit
BASE_URL=http://127.0.0.1:3100 npm run test:api:security
BASE_URL=http://127.0.0.1:3100 npm run test:api
BASE_URL=http://127.0.0.1:3100 npm run test:interactive
```

`npm run test:unit` does not need the server; it exercises the executor, auth, workspace, quiz, and UI guards directly. The one known Windows-only failure (Application Control blocking a freshly compiled C/C++ interactive child) should not occur on Linux.

### Queue backpressure

Restart the container with one worker and one waiting slot, then run the queue test:

```bash
docker rm -f plt-staging

docker run -d --name plt-staging \
  -p 127.0.0.1:3100:3000 \
  -v plt-staging-data:/data \
  -e MAX_CONCURRENT_EXEC=1 \
  -e MAX_QUEUE_EXEC=1 \
  plt-staging:phase2

BASE_URL=http://127.0.0.1:3100 npm run test:api:queue
```

Expected: three concurrent Run requests return **200, 200, 503**, the 503 carries `Retry-After: 5`, and both accepted runs really execute. Then restart the container without the two overrides for the remaining tests.

### Suites that read the database directly

`tests/api_mobile_auth.js`, `tests/daily_api.js`, and the browser E2E suites open the SQLite file. Against a container volume, mount the tests into a throwaway container that shares the volume:

```bash
docker run --rm --network host \
  -v "$PWD/tests:/app/tests:ro" \
  -v plt-staging-data:/data \
  -e BASE_URL=http://127.0.0.1:3100 \
  -e PLT_DATA_DIR=/data \
  plt-staging:phase2 \
  node tests/api_mobile_auth.js
```

For the browser suites, run them on the host against a **host-run** staging server with `PLT_DATA_DIR` pointing at a disposable directory, or use Playwright's remote browser support. Browser tests are optional for the Linux gate; the security, smoke, interactive, queue, and validator checks are mandatory.

## 6. Production-data migration drill

Do this against a **read-only copy**, never against production:

1. Take a consistent copy of `/data/app.db` (checkpoint WAL first, or use `npm run db:backup`).
2. Restore the copy into a separate staging volume.
3. Start the staging API once and wait for health.
4. Verify:
   - `PRAGMA integrity_check` returns `ok`;
   - user, progress, submission, and question row counts match the source;
   - every `sessions` row has a non-null `token_hash`;
   - no `sessions.token` value looks like a raw session token (migration replaces it with a UUID);
   - a synthetic account created inside the copy can register, log in, run code, and log out.
5. Delete the copy and the staging volume afterward.

The goal is to prove that the session migration preserves accounts without logging everyone out and does not corrupt the database. Do not use real user passwords or print session tokens.

## 7. Backup and rollback

Before any production deployment:

- Take a production database backup with `npm run db:backup` or a Railway volume snapshot.
- Record the backup path, size, SHA-256, and row counts (users, questions, progress, submissions).
- Keep the previous image tag and deployment ID available.
- Rollback plan: redeploy the previous image, restore the database backup if the migration changed data, and verify `/api/health` plus a read-only stats query.

## 8. Secret rotation

The historical `.env` committed in `bc53311` contained `SESSION_SECRET` and `LOGIN_PASSWORD`. Treat both as exposed:

- Rotate them in every environment where they are still used.
- Check whether the same values are reused in other systems.
- Confirm the current code does not reference them (it does not).
- Do not print the values or commit a new `.env`.
- Local Git history has not been rewritten; rewriting it requires explicit approval.

## 9. Go/no-go checklist

- [ ] `docker build` succeeds.
- [ ] `npm run validate:sandbox` passes inside the container.
- [ ] Unit suite passes on Linux (no host-policy failure).
- [ ] API security, smoke, interactive, and queue suites pass against staging.
- [ ] Production-data migration drill passes on a copy.
- [ ] Backup and rollback plan are recorded.
- [ ] Historical secrets are rotated or confirmed unused and non-reused.
- [ ] Load and penetration testing are approved and completed for the target scale.
- [ ] The project owner explicitly approves the deployment.

If any item fails, production stays on the pre-Phase-2 build.

## 10. Known limitations after this gate

Passing staging does not make the executor a complete multi-tenant sandbox. The following remain open and are documented in `SECURITY.md`:

- the API still runs as root in-container;
- all learners share runner UID `10002`, so one learner can signal or inspect another's processes/workspace;
- no seccomp/AppArmor profile, network namespace, or cgroup memory/disk quota;
- the execution queue is in-process, so multiple replicas would each have their own queue;
- single-node SQLite remains a scaling and availability constraint;
- CSP requires `'unsafe-eval'` for Monaco's AMD loader;
- C/C++ can use the external Paiza fallback on Windows or when explicitly enabled; it is off by default on Linux.
