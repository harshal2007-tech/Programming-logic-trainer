# Offline use and local recovery guide

This guide covers running Programming Logic Trainer without a cloud service. It is
written for the Windows development machine used to verify this delivery; the
backend also runs on Linux with native toolchains.

## What works offline

- The SPA, CSS, icons and Monaco editor are served from `frontend/` and
  `node_modules/monaco-editor/`; there is no CDN dependency.
- The 1,350-question bank, 120-question quiz bank and solution variants are local
  JSON files imported into `data/app.db` on first start.
- Java execution uses the installed JDK, Python uses the installed interpreter
  and Jedi, and C/C++ use the installed GCC/G++.
- C/C++ completion uses the bundled clangd at
  `vendor/clangd/clangd_23.1.0/bin/clangd.exe`; no download is needed.
- The Windows installer and portable build start their own backend on loopback.

The only network-dependent path is the optional Paiza.io fallback for
non-interactive C/C++ execution when Windows blocks a locally compiled binary.
Set `C_REMOTE_FALLBACK=0` to guarantee that no source leaves the machine.
Interactive runs never use the fallback.

## First install on a machine with internet

```powershell
git clone https://github.com/harshal2007-tech/Programming-logic-trainer.git JAVA-LOGIC-TRAINER
cd JAVA-LOGIC-TRAINER
npm ci
copy .env.example .env
```

Install the runtimes listed in `README.md` (Node 22.13+, JDK 21+, Python 3 +
`jedi==0.20.0`, GCC/G++). Then start the app:

```powershell
npm start
```

Open <http://localhost:3000>. The first start creates `data/app.db` and imports
the bundled bank. A fresh database reports 1,350 questions and 56 topics.

## After the initial install (no internet)

```powershell
npm start
```

No package download or external API call is required for the IDE, execution,
grading, quiz, progress, curriculum solutions or language services. The offline
AI Logic Coach is deterministic and does not call a provider.

## Windows desktop app

Build once while the Electron packages are installed:

```powershell
npm run desktop:build
```

Then use either artifact:

- `dist/desktop/Programming-Logic-Trainer-Setup-1.0.0.exe` — per-user installer,
  lets you choose the install directory and creates a desktop shortcut.
- `dist/desktop/Programming-Logic-Trainer-Portable-1.0.0.exe` — no installation.

The app stores its database under `%APPDATA%\java-logic-trainer`. To use a
separate profile (for testing or a second isolated copy), set
`PLT_USER_DATA_DIR` before launch:

```powershell
$env:PLT_USER_DATA_DIR = "$env:TEMP\plt-profile"
& ".\dist\desktop\win-unpacked\Programming Logic Trainer.exe"
```

Closing the window stops the backend. If the app is force-killed, a stale
backend may remain; check with:

```powershell
Get-NetTCPConnection -State Listen | Where-Object LocalPort -ge 1024 |
  Select-Object LocalAddress,LocalPort,OwningProcess
```

## Data and backups

The live database is `data/app.db` for the browser version and
`%APPDATA%\java-logic-trainer\data\app.db` for the desktop version. Back it up
while the app is stopped, or use SQLite's online backup:

```powershell
sqlite3 data/app.db ".backup 'backup-2026-10-29.db'"
```

Do not commit the database, `.env`, logs or `dist/desktop/` to Git.

## Troubleshooting

| Symptom | Check |
|---|---|
| `Cannot find module` on start | Run `npm ci` in the repository root. |
| Java completion unavailable | `javac -version` and `java -version` must work; the badge should say `JDK compiler + reflection`. |
| Python completion unavailable | `python -c "import jedi; print(jedi.__version__)"`; install `jedi==0.20.0`. |
| C/C++ completion unavailable | Confirm `vendor/clangd/clangd_23.1.0/bin/clangd.exe` exists, or set `CLANGD_PATH`. |
| C/C++ execution blocked (`spawn UNKNOWN`) | Windows WDAC/Smart App Control blocked the freshly compiled binary. The non-interactive path may use Paiza; interactive C/C++ cannot run until the policy allows it. |
| Desktop installer blocked by Smart App Control | The artifacts are unsigned. Use direct invocation for local testing or sign the build with an Authenticode certificate. |
| Console stuck in `Running` | Use Stop, check the program is actually waiting for input, and send Enter/EOF. The 180 s timeout and 6-minute session TTL bound the run. |
| Port 3000 already in use | Set `PORT=3100` (or another free port) in `.env`; the desktop app chooses a free port automatically. |
| SSE prompts appear only at the end | A reverse proxy is buffering. Disable `proxy_buffering` for `/api/execute/sessions/` and raise `proxy_read_timeout` above `INTERACTIVE_TIMEOUT_MS`. |

## Verification without internet

The test scripts use the installed Chrome and local toolchains:

```powershell
npm run test:unit
npm run test:interactive
npm run test:evaluation:api
npm run test:variants
npm run test:e2e:language
npm run test:desktop
```

Start the backend first for HTTP/browser suites. The packaged desktop E2E needs a
built `dist/desktop/win-unpacked` directory.

## Security boundary

Offline does not mean sandboxed. Submitted programs run as the backend OS user in
temporary directories with timeouts, output caps, a Java heap cap and process-tree
termination. There is no container/VM boundary, CPU quota or network egress block.
Use this build for trusted learners on a trusted machine, or add a hardened
execution worker before exposing it to untrusted public traffic.
