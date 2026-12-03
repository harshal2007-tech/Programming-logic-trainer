# Programming Logic Trainer

<p align="center">
  <img src="frontend/assets/plt-mark.svg" width="72" alt="Programming Logic Trainer logo">
</p>

<p align="center">
  <img src="frontend/assets/logos/java.svg" width="38" alt="Java logo">
  &nbsp;&nbsp;
  <img src="frontend/assets/logos/python.svg" width="38" alt="Python logo">
  &nbsp;&nbsp;
  <img src="frontend/assets/logos/c.svg" width="38" alt="C logo">
  &nbsp;&nbsp;
  <img src="frontend/assets/logos/cplusplus.svg" width="38" alt="C++ logo">
</p>

<p align="center">
  <strong>Build your logic. Master the basics. Prepare for DSA.</strong><br>
  A beginner-first, execution-verified practice platform for Java, Python, C and C++.
</p>

<p align="center">
  <a href="https://programming-logic-trainer.vercel.app"><img alt="Live app" src="https://img.shields.io/badge/live-programming--logic--trainer.vercel.app-2ea44f?style=flat-square"></a>
  <a href="https://github.com/harshal2007-tech/Programming-logic-trainer"><img alt="GitHub repository" src="https://img.shields.io/badge/GitHub-Programming--logic--trainer-181717?style=flat-square&logo=github"></a>
  <img alt="Node.js 22.13+" src="https://img.shields.io/badge/node-%3E%3D22.13-339933?style=flat-square&logo=node.js&logoColor=white">
  <img alt="MIT license" src="https://img.shields.io/badge/license-MIT-blue?style=flat-square">
</p>

---

## Overview

Programming Logic Trainer is a four-language practice platform for beginners and early-intermediate learners. It combines a real multi-file editor, real compilers and interpreters, progressive hints, bilingual explanations, public and hidden tests, structured quizzes, a daily challenge and a multiplayer logic arena.

Every question in the main bank has a reference solution that is compiled and executed against its tests before the question is marked verified. The platform is intentionally a **learning bridge**, not a competitive-programming ladder or a LeetCode clone: it starts with variables, conditions, loops and input/output, then moves through arrays, strings, methods, searching, sorting, frequency counting, two pointers, matrices and simple recursion.

## Purpose

The project is built around a simple idea: beginners should get the same fast, honest feedback that experienced programmers take for granted. Instead of checking source text, the platform runs the learner's code, compares real behaviour and reports the difference between a wrong answer, a compile error, a runtime error, a timeout and a memory limit.

The curriculum and explanations are original work written for this project. Public topic references are kept in internal source metadata only; no copied statements, editorials or solutions are included.

## Live demo

| Resource | URL |
|---|---|
| Web app | **https://programming-logic-trainer.vercel.app** |
| API | **https://plt-api-production.up.railway.app** |
| Health check | **https://plt-api-production.up.railway.app/api/health** |
| GitHub | **https://github.com/harshal2007-tech/Programming-logic-trainer** |

> The live site is the existing Vercel + Railway deployment. Pushing to this repository does not redeploy it; deployment is manual and is described in [Deployment](#deployment).

## Screenshots

<p align="center">
  <img src="docs/screenshots/landing-desktop.png" alt="Programming Logic Trainer landing page on desktop" width="720">
</p>
<p align="center">
  <img src="docs/screenshots/landing-mobile.png" alt="Programming Logic Trainer landing page on mobile" width="240">
</p>

## Features

### Real execution, real feedback

- Runs Java with `javac`/`java`, Python with the local interpreter, C with `gcc -std=c11` and C++ with `g++ -std=c++14` in isolated per-request directories.
- Compiles multi-file workspaces together and executes the selected entry file.
- Enforces time, output, memory, process and file limits; a shared execution queue applies backpressure with HTTP 503 and `Retry-After`.
- Distinguishes Accepted, Wrong Answer, Compilation Error, Runtime Error, Time Limit Exceeded and Memory Limit Exceeded.
- Grades behaviour, not text: variable names, comments, whitespace and equivalent implementations do not change the verdict.
- Keeps hidden test inputs and expected outputs out of public API responses.

### A complete learning loop

- Per-question starter code, progressive hints and worked solutions with English and Hindi explanations.
- Curriculum-aware solution variants that unlock only after the required topic has been taught.
- Bookmarks, drafts, autosave, progress history and submission history.
- A dashboard with completion, accuracy, weak topics and personalised next steps.
- A four-language comparison view that shows the same idea in Java, Python, C and C++.

### A real IDE

- Monaco editor served locally, with syntax highlighting, line numbers, bracket matching, auto-indent, find/replace, folding, snippets and diagnostics.
- A file explorer, editor tabs, create/rename/delete, entry-file selection, save/autosave and unsaved-change warnings.
- Java public-class/file-name enforcement and duplicate-name rejection.
- Real language services: Java compiler semantics plus JDK reflection, Jedi for Python, and clangd for C/C++.
- An interactive console with streaming stdout/stderr, live stdin, prompt detection, EOF, Stop, exit code and elapsed time.

### Practice modes

- **Quiz Arena**: 120 curated questions, 30 per language and 10 per level, covering all ten question types. Practice and test modes, server-side scoring, mark-for-review and saved-attempt review.
- **Daily Challenge**: five questions per Indian calendar date (`Asia/Kolkata`), selected deterministically, persisted once in SQLite and shared by every account. Supports resume, anti-replay scoring, streak, leaderboard and dated history.
- **PLT Logic Arena**: solo or 1–4 player rooms with six-character codes and a server-authoritative five-round game covering MCQ, output prediction, debugging, logic building and a final coding challenge. Supports Java, Python, C, C++ and mixed-language rooms.
- **AI Logic Coach**: an offline fallback is always available; a live provider can be configured with `AI_API_BASE`, `AI_API_KEY` and `AI_MODEL`.

### Clients and operations

- Responsive dark SPA with accessible navigation, keyboard shortcuts and mobile layouts.
- Windows desktop app built with Electron that starts its own loopback backend and shuts it down on exit.
- Expo/React Native Android client in `mobile/`, plus a legacy Capacitor project in `android/`.
- Admin console with question CRUD, audit logging and hidden-test isolation.
- SQLite persistence through Node's built-in `node:sqlite`; no external database service is required.

## Supported languages

| Language | Logo | Execution | Notes |
|---|---|---|---|
| **Java** | <img src="frontend/assets/logos/java.svg" width="24" height="24" alt="Java logo"> | `javac` / `java` | Statically typed, class-based and common in university courses and enterprise work. |
| **Python** | <img src="frontend/assets/logos/python.svg" width="24" height="24" alt="Python logo"> | local CPython | Readable and dynamically typed; the gentlest first language in the platform. |
| **C** | <img src="frontend/assets/logos/c.svg" width="24" height="24" alt="C logo"> | `gcc -std=c11` | Strictly procedural; a practical place to meet pointers and manual memory. |
| **C++** | <img src="frontend/assets/logos/cplusplus.svg" width="24" height="24" alt="C++ logo"> | `g++ -std=c++14` | Adds classes, templates and the STL on top of C. |

C is kept strictly procedural. Java, Python and C++ use their normal object-oriented and standard-library idioms where appropriate.

## Learning levels

| Level | Focus | Typical topics |
|---|---|---|
| **Level 1** | Fundamentals | Variables, input/output, operators, conditions, loops and basic patterns. |
| **Level 2** | Combined concepts | Arrays and lists, strings, functions/methods, searching, sorting, frequency counting and two pointers. |
| **Level 3** | DSA bridge | Matrices, simple recursion, pattern construction and short algorithmic problems. |

Most topics use an 8/7/5 question split across Levels 1-3; OOP decks use 10/9/6. The bundled bank contains **56 topics and 1,350 execution-verified questions**, including 200 original DSA-bridge questions. The existing live deployment currently serves 1,150 of them; the remaining 200 are imported on its next content sync. The screenshots below show the current live deployment.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | Vanilla JavaScript SPA, CSS, locally served Monaco Editor |
| Backend | Node.js 22.13+, Express 4 |
| Data | SQLite through Node's built-in `node:sqlite` |
| Execution | OpenJDK, CPython, GCC, G++, clangd, Jedi |
| Authentication | Async scrypt, hashed server-side sessions, hashed mobile bearer tokens, CSRF guard, rate limits |
| Desktop | Electron with a loopback backend |
| Mobile | Expo / React Native; legacy Capacitor Android project |
| Deployment | Vercel static frontend + Railway Docker backend with a persistent `/data` volume |
| Testing | Node test runner, API scripts, Playwright/Chrome E2E, ADB/uiautomator mobile E2E |

## Architecture

```text
┌──────────────────────────────────────────────────────────────┐
│ Browser / Electron / Expo Android client                     │
└───────────────────────────────┬──────────────────────────────┘
                                │ HTTPS
┌───────────────────────────────▼──────────────────────────────┐
│ Vercel: static SPA (frontend/)                               │
│   /            landing, dashboard, editor, quiz, arena       │
│   /api/*       same-origin rewrite to the backend             │
└───────────────────────────────┬──────────────────────────────┘
                                │
┌───────────────────────────────▼──────────────────────────────┐
│ Railway: Express API (backend/src)                           │
│   auth · content · progress · quiz · arena · admin           │
│   executor → javac/java · python · gcc · g++                 │
│   language services → Jedi · clangd · javac model            │
│   SQLite → /data/app.db (persistent volume)                  │
└──────────────────────────────────────────────────────────────┘
```

The Express server also serves `frontend/` directly for local and desktop use. The Vercel build (`npm run build:vercel`) copies the static SPA and assets into `dist-vercel/`. The Docker image contains the backend, frontend, content bank, execution toolchains and the public artifacts served by explicit routes.

## Getting started

### Prerequisites

- **Node.js 22.13+** (24 LTS recommended; the app uses `node:sqlite`)
- **JDK 21+** with `javac` and `java` on `PATH`
- **Python 3** with `jedi==0.20.0` for Python completion
- **GCC/G++** (MinGW on Windows, native on Linux)
- **clangd 23.1** for C/C++ completion. A Windows build is bundled under `vendor/clangd/`; on Linux install native clangd and set `CLANGD_PATH`.
- A modern browser. The E2E scripts use an installed Google Chrome.

### Installation

```bash
git clone https://github.com/harshal2007-tech/Programming-logic-trainer.git
cd Programming-logic-trainer
npm ci
```

Create a local environment file:

```bash
cp .env.example .env       # macOS / Linux
copy .env.example .env     # Windows PowerShell / cmd
```

Edit `.env` for your machine. Never commit it.

### Environment variables

The full template is [`.env.example`](.env.example). The most important values are:

| Variable | Purpose |
|---|---|
| `PORT` | HTTP port, default `3000`. |
| `NODE_ENV` | Set to `production` behind HTTPS. |
| `PLT_DATA_DIR` | SQLite data directory; point at `/data` on a mounted volume. |
| `PLT_BIND_HOST` | Bind address. The desktop app uses `127.0.0.1`; leave unset for all interfaces when a phone or emulator must connect. |
| `PLT_TRUST_PROXY` | Trust one proxy hop behind Vercel, Railway, Render or nginx. |
| `PLT_ALLOWED_ORIGINS` | Comma-separated extra origins allowed by the CSRF guard. |
| `MAX_CONCURRENT_EXEC` | Maximum concurrent compiler/runtime jobs. |
| `MAX_QUEUE_EXEC` | Maximum queued execution requests before HTTP 503. |
| `RUN_TIMEOUT_MS` | Per-run timeout for non-interactive execution. |
| `INTERACTIVE_TIMEOUT_MS` | Interactive session timeout, default `180000`. |
| `JAVA_MAX_HEAP_MB` | Java heap cap per run; heap exhaustion is reported as MLE. |
| `PYTHON_PATH` | Python executable. |
| `JAVA_PATH`, `JAVAC_PATH`, `GCC_PATH`, `GXX_PATH` | Override compiler/interpreter paths. |
| `CLANGD_PATH` | Override the bundled clangd executable. |
| `COMPILE_TIMEOUT_MS`, `COMPLETION_TIMEOUT_MS` | Compile and language-service timeouts. |
| `C_REMOTE_FALLBACK` | `1` enables the bounded Paiza.io fallback for C/C++ when a local process is blocked; `0` disables it. |
| `C_EXEC_MODE` | `auto` tries local execution first; `remote` uses Paiza first for C/C++. |
| `PAIZA_API_KEY` | Optional Paiza key; the default is the public `guest` key. |
| `ADMIN_USERNAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Optional one-time admin bootstrap when the email is not already registered. |
| `AI_API_BASE`, `AI_API_KEY`, `AI_MODEL` | Optional live AI tutor; without all three the offline coach is used. |

`.env`, SQLite databases, keystores, credentials and local test artifacts are ignored by Git. Do not commit them.

### Run locally

```bash
npm start
```

Open <http://localhost:3000>, register an account and start practising. `npm start` applies a changed content bundle once, then starts the API. Use `npm run dev` to start the API without the content-sync step.

The first start creates `data/app.db` and imports the bundled content. To use a different location, set `PLT_DATA_DIR`. To create an admin account, set the three `ADMIN_*` variables before starting; the account is created only when the email is not already registered.

### Desktop and mobile

```bash
npm run desktop          # Electron shell against the source backend
npm run desktop:build    # NSIS installer + portable executable
npm run android:sync     # sync the legacy Capacitor project
npm run android:build    # Windows Capacitor debug build
```

The Expo client lives in [`mobile/`](mobile/) and has its own [README](mobile/README.md). The legacy Capacitor project is documented in [`android/README.md`](android/README.md).

## Project structure

```text
backend/src/          Express API, auth, database, executor, content sync
frontend/v2/          Responsive SPA: app, quiz, arena, game, audio, CSS
frontend/assets/      Brand mark, language logos and topic thumbnails
data/bank/            Main question bank, organized by language and topic
data/quiz/            Curated quiz bank
scripts/              Build, verification, QR, audio and deployment helpers
tests/                Unit, API, browser E2E and mobile E2E suites
desktop/              Electron shell
mobile/               Expo / React Native Android client
android/              Legacy Capacitor Android project
docs/                 Deployment, offline, security and design documentation
vendor/clangd/        Bundled Windows clangd language server
dist/                 Public build artifacts served by the Docker image
```

## Verification and tests

Start the server first for API and browser tests, then run the suites you need:

```bash
npm run test:unit             # executor, auth, queue, curriculum, quiz, UI and game units
npm run test:api              # four-language execute + C++ submit
npm run test:api:security     # auth, CSRF/CSP, sessions, validation and rate limits
npm run test:api:queue        # execution queue backpressure
npm run test:interactive      # streaming stdin/stdout, prompts, EOF and cancel
npm run test:evaluation:api   # real-execution grading matrix
npm run test:e2e              # browser smoke: register -> editor -> run -> submit
npm run test:e2e:ide          # IDE, completion, diagnostics, quiz and comparison
npm run test:e2e:quiz         # structured quiz flow
npm run test:e2e:language     # real completion and definition across four languages
node scripts/verify_arena.js  # execute every Arena reference/starter/answer
node scripts/verify_quiz.js   # validate the quiz bank and execute its output answers
npm run audit:starters        # compile every starter template
npm run validate:sandbox      # Linux-only execution-containment gate
```

The bank verifier compiles and executes every reference solution against its tests:

```bash
node backend/src/verify_bank.js java/variables
node backend/src/verify_bank.js cpp/patterns
```

Do not run two verifier processes at once; they share the report path. The importer writes `verified=0`; only `mark_verified_from_report.js` sets verified flags after a successful run.

**Known local limitation:** on some Windows hosts, Windows Application Control or antivirus policy blocks a freshly compiled C/C++ interactive child process (`spawn UNKNOWN`). Non-interactive C/C++ execution can use the bounded Paiza fallback; interactive sessions always run locally. This is a host policy issue, not a grading rule.

`npm audit --omit=dev` reports **0 vulnerabilities** for the production web/backend dependency tree. Development-only tooling may report separate advisories; see the notes in `SECURITY.md`.

## Deployment

### Static frontend (Vercel)

```bash
npm run build:vercel
```

The build copies the SPA, Monaco, assets and language logos into `dist-vercel/`. Deploy that directory as a static Vercel project. The frontend calls `/api/*` on the same origin; configure the Vercel rewrites to the backend origin.

### Backend (Railway or any Docker host)

The repository includes a `Dockerfile` and `railway.json`. The image installs Node 24, OpenJDK 21, Python + Jedi, GCC/G++, clangd and `util-linux`, then runs the Express API. Mount a persistent volume at `/data` and set:

```ini
NODE_ENV=production
PLT_BIND_HOST=0.0.0.0
PLT_DATA_DIR=/data
PLT_TRUST_PROXY=1
```

Verify the deployment with:

```bash
curl -fsS https://your-backend.example.com/api/health
```

The response should include `{"ok":true,"topics":56}`.

> Pushing this repository does not deploy it. The live Vercel and Railway projects are managed separately. See [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) for a single-node recipe and the managed-deployment section, and [`docs/STAGING_VALIDATION.md`](docs/STAGING_VALIDATION.md) for the mandatory Linux gate before deploying execution hardening.

### Desktop and mobile

The Windows desktop build produces an NSIS installer and a portable executable. They are not code-signed; Windows Smart App Control may block a freshly built unsigned executable. The Expo Android client is a test build signed with the Android debug keystore; it is not a production-signed Play Store artifact. See [`docs/OFFLINE.md`](docs/OFFLINE.md) and [`mobile/README.md`](mobile/README.md).

## Security

Security is documented in **[SECURITY.md](SECURITY.md)**. Two points deserve emphasis:

1. **Execution isolation is not complete.** The app runs learner code with local toolchains. The Phase 2 hardening adds a Linux UID/GID drop, `no_new_privs`, `prlimit` limits and a capped queue, but it has not passed Linux staging validation and is not deployed. There is no seccomp/AppArmor profile, network namespace or cgroup quota. Do not expose untrusted public execution without stronger isolation.
2. **Historical local secrets must be rotated.** An early local commit contained a `.env`, and the audit baseline also tracked `login.json` and `env.txt`. The public snapshot excludes those files and does not publish the historical commit. If you have a clone of the old local history, treat the values as exposed and rotate them. No secret values are reproduced in this repository.

Report vulnerabilities privately through GitHub's security advisory flow or by contacting the maintainer at [@harshal2007-tech](https://github.com/harshal2007-tech). Do not open a public issue containing a secret or a working exploit.

## Contributing

Contributions are welcome. Read **[CONTRIBUTING.md](CONTRIBUTING.md)** before opening a pull request. In short: keep the existing architecture, add tests for behavioural changes, never commit `.env`/databases/keys, and run the relevant unit, API and browser suites before submitting.

## Author

**Harshal Karchkhed**  
GitHub: [@harshal2007-tech](https://github.com/harshal2007-tech)

## License

The project is declared under the **MIT License** in [`package.json`](package.json). No standalone `LICENSE` file is included in this snapshot; add one only with the copyright holder's approval.

## Documentation

- [Deployment recipe](docs/DEPLOYMENT.md)
- [Linux staging validation](docs/STAGING_VALIDATION.md)
- [Offline use and recovery](docs/OFFLINE.md)
- [Arena technical report](docs/ARENA-REPORT.md) ([PDF](docs/ARENA-REPORT.pdf))
- [Audio credits](docs/AUDIO-CREDITS.md)
- [Mobile client](mobile/README.md)
- [Legacy Capacitor project](android/README.md)

## Acknowledgements

- The PLT mark and wordmark are original assets for this project.
- Language logos are from [Devicon](https://devicon.dev/) (MIT).
- The editor is [Monaco Editor](https://microsoft.github.io/monaco-editor/).
- The platform is built on Node.js, Express, SQLite, OpenJDK, CPython, GCC, clangd and Jedi.
- The desktop shell uses Electron; the Android client uses Expo and React Native.
