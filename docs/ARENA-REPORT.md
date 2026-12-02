# PLT Logic Arena — Technical Report

**Project:** Programming Logic Trainer (PLT)  
**Feature:** PLT Logic Arena — solo and multiplayer coding game  
**Date:** 1–2 November 2026  
**Branch / commit:** `feat/interactive-ide` / `fd23229`  
**Status:** Complete and verified locally; not publicly deployed.

## 1. Summary

PLT Logic Arena is a five-round coding game added to the existing Programming Logic Trainer. A player can play alone or host a room for up to four players. Friends join with a six-character room code. The host chooses Java, Python, C, C++ or mixed language. Everyone in a room receives the same five questions, in the same order, with the same time limits and scoring.

The server controls the question sequence, clock, submissions, test evaluation and final ranking. The browser receives public question data, the shared leaderboard and the player's own submission details. Answer keys, hidden tests and reference solutions are never sent while a round is live.

The Arena uses the existing stack rather than a second application: Express, SQLite (`node:sqlite`), session authentication, Monaco, the existing SSE pattern and the existing four-language executor. New code is limited to one router, one rules module, one question bank, one browser view file, one stylesheet block and five database tables. No new npm dependency was added.

**Verified result:** 48-question bank, 88/88 bank checks, 14/14 Arena API scenarios, 74/74 Arena browser checks, plus all earlier regression suites. The local server runs at `http://127.0.0.1:3000`.

## 2. Existing system and Arena additions

| Layer | Existing PLT | Arena addition |
|---|---|---|
| Browser | Vanilla JS SPA, Monaco editor, SSE console | Arena entry, setup, lobby, game, result and history views in `frontend/v2/arena.js`; responsive CSS in `app.css` |
| HTTP | Express, cookie sessions, rate limits | 12 authenticated routes under `/api/arena`; pages `/arena` and `/arena/room/:roomId` |
| Rules | Quiz scoring and progress | Pure scoring, speed bonus, partial credit, ranking and masking in `arena_core.js` |
| Data | SQLite with users, topics, progress and quiz tables | Five Arena tables plus indexes and uniqueness constraints |
| Questions | 1,350 practice questions; 120 quiz questions | Separate Arena bank plus a daily five-question challenge |
| Execution | Temp directories, timeouts, output caps, Java heap limit, concurrency queue | Reused unchanged for coding rounds; sample runs evaluate public tests only |
| Realtime | SSE for interactive execution sessions | SSE room stream with polling fallback |

The Arena question bank is deliberately separate from practice and quiz content. Changing a game question cannot alter learner progress, quiz history or the practice bank.

## 3. Game rules

- **Modes:** solo (starts immediately) or multiplayer (2–4 players). The host creates a room, shares the six-character code, and starts when ready.
- **Languages:** Java, Python, C, C++ or mixed. Mixed mode rotates all four languages across the five rounds.
- **Same game for everyone:** the server picks one question per round from a deterministic seed, stores the sequence in `arena_room_questions`, and sends the same sequence and deadlines to every player.

### Rounds and time limits

| Round | Name | Type | Time | Base points |
|---|---|---|---|---|
| 1 | MCQ Challenge | One correct option | 60 s | 10 |
| 2 | Output Prediction | One correct output option | 75 s | 15 |
| 3 | Debugging Challenge | Fix buggy code | 180 s | 20 |
| 4 | Logic Building | Write a short program | 240 s | 30 |
| 5 | Final Coding Challenge | Write a short program | 300 s | 30 |

- **Scoring:** MCQ and output rounds are all-or-nothing. Coding rounds earn proportional credit for passed public and hidden tests, rounded to the nearest point. A speed bonus of at most 20% of the round's base points is added only when every test passes. A partially correct submission receives no speed bonus. Base total is 105; maximum with bonus is 126.
- **Winner:** highest score first, then lowest completion time. Equal score and equal time is a genuine tie, and both players are announced as winners.
- **Solo result:** score, completion time, correct answers, per-round review, explanations, reference solutions after the game, replay and dashboard navigation.
- **History:** each finished game is stored per player with mode, language, score, rank, winner flag and completion time.

## 4. Backend, database and race handling

**Request flow.** A room is created with a random seed and code. On start, the server inserts the five-question sequence and opens round 1. Every state read calls `syncRoom()`, which closes an expired round, applies timeout scoring, advances the round or finishes the room. A one-second sweeper does the same for active rooms, so a disconnected player cannot freeze the game.

**Tables.** `arena_rooms` stores mode, language, status, seed, current round and deadlines. `arena_players` stores slot, score, correct count and completion time. `arena_room_questions` stores the fixed sequence. `arena_submissions` stores one row per player per round. `arena_history` stores the final per-player result. Foreign keys, check constraints, a unique room code, unique player slot and `UNIQUE (room_id, user_id, round)` prevent invalid or duplicate records.

**Race conditions.** Choice answers check for an existing row and then insert inside a transaction; a duplicate unique key is returned as HTTP 409. Coding submissions first insert an `evaluating` reservation, so two simultaneous requests from the same player cannot both be scored. The reservation is deleted if the executor reports an infrastructure error, allowing a fair retry. Score updates run in the same transaction as the submission row. The client cannot send points, bonus, rank or winner fields; those are computed from server timestamps and test results.

**Disconnection and timeouts.** Round deadlines are server timestamps. When time expires, the sweeper scores the round as a timeout (zero points) and advances. A player who never finishes is measured at room finish time, not at disconnect time, so leaving cannot produce a falsely fast completion time. State persists in SQLite; reopening the room URL reloads the current state for a member. A dedicated reconnect-grace feature was not added.

**Realtime.** The SSE endpoint checks room membership before sending state frames. The browser reconnects with polling if SSE is unavailable or interrupted. Finished rooms close their streams.

**Cleanup.** Lobby rooms older than two hours and playing rooms older than six hours are marked abandoned by a ten-minute cleaner. History remains for the player.

## 5. Security: existing controls and new controls

| Area | Existing PLT | Arena addition |
|---|---|---|
| Authentication | scrypt password hashes; HttpOnly, SameSite session cookies; hashed mobile bearer tokens | Every Arena route requires a signed-in session |
| Authorization | Role guards; per-user data ownership | Room membership checks on state, stream, run, answer and submit; host-only start and cancel |
| Answer secrecy | Hidden tests masked in grading responses | Answer keys, hidden tests and references withheld during live rounds; public sample runner uses public tests only |
| Duplicate scoring | Quiz attempt controls | One row per player per round enforced by a unique constraint and an evaluation reservation |
| Score integrity | Server-side quiz scoring | Server computes base points, bonus, rank and winner; client score fields ignored |
| Abuse limits | SQLite-backed rate limits; 256 KiB JSON limit | Limits on room create, join, start, sample run and submit; 64 KiB code limit; room codes normalized and unique |
| Execution | Timeouts, output caps, Java heap limit, concurrency cap, temp directories | Reused unchanged; no direct shell access from the browser |

**Important limitation.** The existing executor is **not a hardened sandbox**. It has no container or VM boundary, no CPU quota and no network-egress block. If the host blocks local C/C++ process creation, the executor can send source and test input to Paiza.io, an external service. The Arena inherits this behaviour. Public deployment should wait until execution runs in an isolated worker with CPU, memory and network limits.

## 6. Testing and evidence

| Suite | Result |
|---|---|
| `scripts/verify_arena.js` | **88/88 checks**: every MCQ/output answer verified; all 40 reference solutions pass all tests; all 40 starters fail at least one test |
| `tests/arena_api.js` | **14/14 scenarios**: solo Java, Python, C, C++, mixed; partial credit; timeout; 2/3/4-player rooms; mixed sequence; duplicate block; unauthorized access; score injection ignored; SSE; public-only sample run; history and database rows |
| `tests/e2e_arena.js` | **74/74 checks**: solo full game, Monaco, sample run, result/reviews, mobile result at 390 px, replay, 2-player lobby, room code, identical questions, simultaneous final submissions, winner, unauthorized access, no unexpected page or console errors |
| `npm run test:unit` | **93/93** |
| `tests/api_security.js` | **18/18** |
| `tests/interactive_api.js` | **25/25** |
| `tests/evaluation_api.js` | **24/24** |
| `tests/e2e_ide_quiz.js` | **51 checks** |
| `tests/e2e_language_service.js` | **14/14** |
| `tests/e2e_quiz.js` | **55 checks** |
| `tests/e2e_desktop.js` | **15/15** |
| `scripts/verify_quiz.js` | **120 questions**, 42 executable outputs verified, 2 conceptual edge cases skipped |

The browser evidence is stored in `tests/e2e-arena-round1.png`, `tests/e2e-arena-editor.png`, `tests/e2e-arena-result.png`, `tests/e2e-arena-mobile-result.png` and `tests/e2e-arena-multi-result.png`. The API test creates isolated users and rooms and removes them afterwards; the local database was checked to contain zero Arena test rows after the run.

Arena load was not separately benchmarked. Multiplayer tests covered 2, 3 and 4 players on one node. Execution still uses the existing global concurrency queue. Test counts above are checks reported by the named suites, not estimates.

## 7. Question review

The new bank contains 48 beginner/intermediate questions: 4 MCQ, 4 output prediction, 4 debugging, 20 logic building (five topics × four languages) and 16 final coding (four topics × four languages). Required topics are covered for every language: factorial, largest of three, palindrome number, prime check, reverse a number; Fibonacci series, Armstrong number, array sum and largest, and counting vowels in a string. There are no advanced data-structure or LeetCode-style problems.

Every code question has a starter, a reference solution, at least three tests and at least one hidden test. Verification executes all references against all public and hidden tests, executes every output snippet, checks every MCQ answer and confirms that every starter fails at least one test.

One defect was found and fixed in the new Arena bank during verification: the "Count vowels" example `Programming Logic` was marked as 4 vowels, but the correct count is 5 (`o`, `a`, `i`, `o`, `i`). The hidden expected output and the public example were corrected, and the full 88-check verifier was rerun successfully.

The existing practice bank and quiz bank were **not changed**. The 120-question quiz bank passes its structural and execution checks. Two C++ questions are intentionally conceptual and skipped by the execution check: `cpp-l2-08` (answer is an exception type, not stdout) and `cpp-l3-07` (calling `front()` on an empty vector is undefined behaviour, so output is not deterministic). They are documented in `scripts/verify_quiz.js` and are not silent errors.

## 8. Local URLs, performance and deployment

**Verified local URLs (2 November 2026):**

| URL | Status |
|---|---|
| `http://127.0.0.1:3000/` | App entry, HTTP 200 |
| `http://127.0.0.1:3000/arena` | Arena entry, HTTP 200 |
| `http://127.0.0.1:3000/arena/room/<roomId>` | Room page; requires a signed-in player in that room |
| `http://127.0.0.1:3000/api/health` | `{"ok":true,"topics":56,...}` |
| `http://127.0.0.1:3000/api/arena/meta` | Authenticated Arena metadata: five rounds, max score 126 |

**Local start:**

```powershell
npm install
$env:PLT_BIND_HOST = '127.0.0.1'
npm start
```

Open `http://127.0.0.1:3000`, register, then open `/arena`. A second browser profile can join the room code for a multiplayer test. Do not bind to `0.0.0.0` on an untrusted network.

**Production deployment (not performed):** a Linux VM with Node.js 22.13+, OpenJDK 21, Python 3 with Jedi, `gcc`, `g++`, nginx with TLS and a systemd service. Full commands, environment variables, backup and nginx guidance are in `docs/DEPLOYMENT.md`. Arena uses SSE at `/api/arena/rooms/:roomId/stream`, so nginx must disable proxy buffering for that path, exactly as for the interactive execution stream. `data/app.db` is the only persistent store and must be backed up.

**Not deployed publicly.** No VM, domain, SSH credentials or payment account were available. No public URL is claimed. The desktop installers in `dist/desktop/` were built on 29 October 2026, before the Arena, and do not include it unless rebuilt. The native Expo mobile app was not rebuilt for the Arena; the Arena itself is responsive web and was verified at 390 px.

## 9. Estimate and actual time

| Phase | Estimated hours |
|---|---:|
| Inspection and requirements | 6 |
| Planning and design | 3 |
| Database | 4 |
| Backend and game engine | 10 |
| Frontend and responsive UI | 10 |
| Multiplayer, SSE and race handling | 7 |
| Execution integration | 4 |
| Security review | 4 |
| Testing and fixes | 4 |
| Documentation and report | 2 |
| **Total** | **54 hours ≈ 7 working days** |

The estimate is a human-development estimate at roughly eight hours per day. Actual agent-assisted wall-clock for the Arena implementation, fixes and first full test pass was **78 minutes** (file timestamps 18:22–19:40 on 1 November 2026). Final regression and report generation were completed in the same session, for a total of about two hours. This is not directly comparable to human effort, and no human team time was measured.

## 10. Completion status, gaps and next steps

**Completed and verified locally:** solo and 1–4 player rooms; room codes; Java, Python, C, C++ and mixed; all five rounds; server timers; MCQ/output/debugging evaluation; code execution; partial credit; speed bonus; winner and tie logic; simultaneous submissions; unauthorized access rejection; duplicate protection; history; reviews; replay; dashboard navigation; responsive layout at 390 px; SSE and polling fallback; database tables and cleanup.

**Not completed or not verified:**

- Public deployment: blocked by missing hosting, domain and credentials.
- Hardened execution sandbox: the current executor is not container/VM-isolated and has no CPU quota or egress block.
- Production-signed Android APK/AAB and public QR: no release keystore or public HTTPS backend.
- Physical-phone and Play Store testing: no device or Play Console access.
- Desktop installers rebuilt after the Arena: the existing installers predate it.
- Native Expo app Arena support: the game is in the responsive web app, not the native client.
- Dedicated reconnect-grace flow and large-scale Arena load test.

**Recommended next steps:** move execution into an isolated container or VM with strict CPU, memory and network limits and remove the external fallback for public use; deploy behind HTTPS with the nginx SSE settings and SQLite backups; run a 100+ concurrent-player load test; then rebuild desktop and mobile packages if those clients must ship the Arena.

