# Deployment recipe (single node)

> **Vercel split deployment:** for a Vercel static frontend plus a persistent
> Node backend, see [Managed deployment (Vercel + Railway)](#managed-deployment-vercel--railway)
> below. The rest of this file is the all-in-one single-node recipe.

> **Security warning:** this app executes user-submitted code with local compilers. Phase 2 adds a local Linux UID/GID drop, `no_new_privs`, `prlimit` limits and a capped execution queue, but that is still not a complete multi-tenant sandbox: there is no seccomp/AppArmor, network namespace or cgroup quota, and Phase 2 is not yet validated in a Linux container. For public traffic, put execution behind an isolated worker, or keep the practice app private. See [`../SECURITY.md`](../SECURITY.md).

## Requirements

- Linux VM with Node.js **22.13+** (24 LTS recommended)
- OpenJDK 21+ (`javac`, `java`)
- Python 3 with `jedi==0.20.0` (`pip install jedi==0.20.0`)
- `gcc` and `g++`
- clangd 23+ for C/C++ completion. The repository bundles a **Windows**
  `clangd.exe`; on Linux install the `clangd` package and set
  `CLANGD_PATH=/usr/bin/clangd`. Execution itself does not need clangd.
- nginx (TLS termination and reverse proxy)
- A domain name and DNS pointing at the VM

This recipe uses systemd directly. The repository also includes a `Dockerfile` and `railway.json` for the managed deployment described in [Managed deployment (Vercel + Railway)](#managed-deployment-vercel--railway).

## Install

```bash
sudo apt update
sudo apt install -y nginx python3 gcc g++ openjdk-21-jdk
# Install Node 24 from your preferred NodeSource/nvm package source.

sudo useradd --system --create-home --shell /usr/sbin/nologin plt
sudo mkdir -p /opt/plt
sudo chown plt:plt /opt/plt
# Copy the repository to /opt/plt, then:
cd /opt/plt
sudo -u plt npm ci --omit=dev
```

Create `/opt/plt/.env`:

```ini
PORT=3000
NODE_ENV=production
MAX_CONCURRENT_EXEC=2
RUN_TIMEOUT_MS=8000
INTERACTIVE_TIMEOUT_MS=180000
JAVA_MAX_HEAP_MB=256
PYTHON_PATH=python3
# Linux only: use a native clangd; the bundled binary is Windows-only.
CLANGD_PATH=/usr/bin/clangd
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=replace-with-a-long-random-password
ADMIN_USERNAME=admin
# Optional AI provider
# AI_API_BASE=
# AI_API_KEY=
# AI_MODEL=
```

`data/app.db` is the live database; back it up before upgrades. Do not commit `.env` or the database.

## systemd

`/etc/systemd/system/plt.service`:

```ini
[Unit]
Description=Programming Logic Trainer
After=network.target

[Service]
Type=simple
User=plt
Group=plt
WorkingDirectory=/opt/plt
EnvironmentFile=/opt/plt/.env
ExecStart=/usr/bin/node backend/src/index.js
Restart=on-failure
RestartSec=3
NoNewPrivileges=true
PrivateTmp=true

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now plt
curl http://127.0.0.1:3000/api/health
```

## nginx + HTTPS

```nginx
server {
    listen 80;
    server_name trainer.example.com;

    client_max_body_size 1m;

    # Interactive runs stream over Server-Sent Events. Buffering would hide
    # prompts until the program exits, so disable it for the stream endpoint
    # and keep the read timeout above INTERACTIVE_TIMEOUT_MS.
    location /api/execute/sessions/ {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header Connection '';
        proxy_buffering off;
        proxy_cache off;
        proxy_read_timeout 240s;
    }

    # Arena room updates also stream over SSE. If buffering stays on, the
    # browser falls back to polling and updates arrive later. The read timeout
    # must cover the longest five-round game.
    location ~ ^/api/arena/rooms/[^/]+/stream$ {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header Connection '';
        proxy_buffering off;
        proxy_cache off;
        proxy_read_timeout 1200s;
    }

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 60s;
    }
}
```

Then:

```bash
sudo certbot --nginx -d trainer.example.com
```

Set `NODE_ENV=production` and keep the app behind HTTPS. Cookie sessions are HttpOnly; do not terminate TLS without a trusted proxy configuration.

## Security, CORS and persistence

The web app is served from the same origin as the API, so the server does not
enable permissive CORS. Do not add `Access-Control-Allow-Origin: *` to a public
deployment. If you later split the frontend onto another origin, add a strict
allowlist for that exact HTTPS origin and keep credentials/bearer tokens scoped
to it. The Expo client is native and sends its own `Authorization: Bearer`
token; it does not rely on browser CORS.

Rate limits are enforced server-side and stored in SQLite, so they survive a
restart:

- registration: 10 attempts per IP per 15 minutes;
- login and mobile login: per-IP limits in `backend/src/rateLimit.js`;
- code execution/submission: 60 requests per user per 5 minutes;
- interactive sessions: at most 3 live runs per account and 12 globally, with a 6-minute session TTL;
- completion/definition: 180 requests per user per minute;
- quiz: 40 requests per user per 10 minutes;
- AI coach: per-user limit when a provider is configured.

Other production controls to keep enabled: `NODE_ENV=production` (Secure
cookies behind HTTPS), the scrypt password hashing, HttpOnly web sessions,
hashed mobile bearer tokens, hidden-test masking, path validation, 256 KiB JSON
body limit, execution timeouts and the global execution concurrency cap.

`data/app.db` is the only persistent data store. Keep it on a durable volume,
not an ephemeral container filesystem, and back it up on a schedule:

```bash
# Preferred: SQLite online backup while the service is running.
sqlite3 /opt/plt/data/app.db ".backup '/var/backups/plt/app-$(date +%F).db'"
# Or stop the service and copy the database with its WAL/SHM files.
sudo systemctl stop plt
cp /opt/plt/data/app.db* /var/backups/plt/
sudo systemctl start plt
```

Store `.env`, the database and backups outside Git. `ADMIN_PASSWORD`,
`AI_API_KEY` and `PAIZA_API_KEY` are server-side secrets; never put them in
`EXPO_PUBLIC_*` variables or the mobile bundle.

## Verification after deploy

```bash
curl -fsS https://trainer.example.com/api/health
curl -fsS https://trainer.example.com/api/stats
```

Register a real account, complete one question in each language, and confirm `/api/execute` and `/api/submit` work from the deployed origin. Also open a Java `Scanner` exercise, type live input and confirm prompts appear before the program exits — that proves nginx is not buffering the SSE stream. The API-level check is:

```bash
BASE_URL=https://trainer.example.com npm run test:interactive
```

Run the bank verifier on the server before trusting content:

```bash
node backend/src/verify_bank.js java/variables
```

## Managed deployment (Vercel + Railway)

The live topology is a static Vercel frontend and a persistent Railway backend. The same shape works with any Docker host that can mount a volume.

1. Build the static bundle:

   ```bash
   npm run build:vercel
   ```

2. Deploy `dist-vercel/` as a static Vercel project. Configure `/api/*` rewrites to the backend origin so the SPA keeps a same-origin API.

3. Build the Docker image from the repository root and deploy it to Railway (or another Docker host). Mount a persistent volume at `/data` and set:

   ```ini
   NODE_ENV=production
   PLT_BIND_HOST=0.0.0.0
   PLT_DATA_DIR=/data
   PLT_TRUST_PROXY=1
   ```

4. Set the toolchain paths required by the image. The included `Dockerfile` sets `JAVA_PATH`, `JAVAC_PATH`, `PYTHON_PATH` and `CLANGD_PATH` for the Linux container.

5. Verify the backend and the SPA:

   ```bash
   curl -fsS https://your-backend.example.com/api/health
   ```

   The response should include `{"ok":true,"topics":56}`. Then open the Vercel URL and check the landing page, login, editor, Run, Submit and the quiz.

6. Pushing to GitHub does **not** deploy either project. The live Vercel and Railway projects are managed separately and must not be changed without approval.

## What is not done here

- This document is a single-node recipe, not the current managed deployment. The
  live site is **https://programming-logic-trainer.vercel.app** (Vercel SPA +
  Railway API/SQLite); see [Managed deployment (Vercel + Railway)](#managed-deployment-vercel--railway). The old
  Quick Tunnel hostname is dead and must not be used.
- The Phase 2 execution hardening is local-only and not yet deployed. Do not
  treat temp-directory execution as safe for untrusted public users until the
  Linux sandbox validator and staging gate in [`../SECURITY.md`](../SECURITY.md)
  pass.
- No Docker image is published.
- The Expo release APK built in this repository is signed with the Android
  debug keystore for installation testing. It is **not** a production-signed
  Play Store artifact. A legacy private keystore exists outside the repository
  at `<local-keystore-dir>`, but the Expo Gradle config is not wired
  to it. A production build needs an explicit release signing config and an
  HTTPS `EXPO_PUBLIC_API_URL`; see [`../mobile/README.md`](../mobile/README.md).
- No public QR code points at the new Expo APK. QR generation is blocked until
  a verified public HTTPS URL and the final signed APK exist.
- The Windows desktop installer and portable executable are built locally but
  are **not code-signed**. Windows Smart App Control may block them; distribute
  a trusted certificate-signed build for public use.
- The bundled clangd is a Windows binary. A Linux server must install a native
  clangd and set `CLANGD_PATH`; Java and Python completion need `javac` and
  Jedi respectively.

## Hosting options and rough cost

- **Oracle Cloud Always Free (recommended free option):** Ampere A1 VM with up to
  4 OCPUs / 24 GB RAM (subject to regional capacity), 200 GB block storage and
  10 TB/month egress. Requires an Oracle account, card verification, an SSH key
  and an available region. An `nip.io`/`sslip.io` hostname can provide DNS, but a
  real domain is better for the APK.
- **Paid VPS:** Hetzner CX22-class from roughly €4/month, DigitalOcean from
  $6/month, or similar. Requires payment authorization and an SSH key.
- **Free PaaS tiers are not suitable as-is:** ephemeral filesystems lose SQLite
  data, services sleep, and managed runtimes usually cannot execute Java/C/C++
  submissions. Moving to Postgres plus an isolated execution service would be a
  larger architecture change.

The laptop must not be part of the serving path. A Quick Tunnel or any other
laptop-hosted tunnel is a temporary demo only and is explicitly not production.

