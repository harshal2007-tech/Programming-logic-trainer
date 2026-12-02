# Contributing to Programming Logic Trainer

Thanks for taking the time to improve the project. This guide keeps contributions consistent with the existing architecture and, most importantly, keeps learner data and credentials out of the repository.

## Before you start

- Open an issue for a significant change (new feature, schema change, execution-policy change, dependency upgrade) before writing a large patch.
- Keep the existing architecture: Express API, SQLite through `node:sqlite`, vanilla JavaScript SPA, Monaco, and the current Vercel + Railway deployment split.
- Do not redesign the UI or rename public routes as part of an unrelated fix.
- Do not add a new dependency when the standard library or an existing dependency is sufficient.

## Development setup

```bash
git clone https://github.com/harshal2007-tech/Programming-logic-trainer.git
cd Programming-logic-trainer
npm ci
cp .env.example .env       # macOS / Linux
copy .env.example .env     # Windows
npm start
```

Open <http://localhost:3000>. The first start creates `data/app.db` and imports the bundled content. Never commit that database or your `.env`.

## Branches and commits

- Work on a short-lived branch with a descriptive name, for example `fix/quiz-score` or `docs/deployment`.
- Keep commits focused. A bug fix should not include unrelated formatting or content changes.
- Write commit messages in the imperative mood and explain the reason, not just the file changed.
- Do not rewrite or force-push shared history.

## Coding guidelines

- Match the style, naming and structure of the surrounding code.
- Keep API responses and route names backward compatible unless the change is explicitly a breaking change.
- Validate and escape untrusted input at the boundary.
- Never trust client-side authorization checks; enforce permissions on the server.
- Preserve the existing hidden-test isolation and behaviour-based grading rules.
- Add or update tests for behavioural changes.

## Tests

Run the suites relevant to your change. The main entry points are:

```bash
npm run test:unit
npm run test:api
npm run test:api:security
npm run test:api:queue
npm run test:interactive
npm run test:evaluation:api
npm run test:e2e
npm run test:e2e:ide
npm run test:e2e:quiz
npm run test:e2e:language
npm run audit:starters
```

Start the server before API or browser suites. The browser scripts use an installed Google Chrome, or `CHROME_PATH` if set.

On some Windows hosts, Windows Application Control or antivirus policy blocks a freshly compiled C/C++ interactive child process (`spawn UNKNOWN`). If that is the only failure, state it explicitly in the pull request and include the passing result from a Linux or unrestricted host where possible.

## Content contributions

- The main question bank lives in `data/bank/<language>/*.json`; quiz content lives in `data/quiz/`.
- Every reference solution must compile and pass all public and hidden tests. Verify a deck with:

  ```bash
  node backend/src/verify_bank.js java/variables
  node backend/src/verify_bank.js cpp/patterns
  ```

- Do not run two verifier processes at once; they share the report path.
- Importing writes `verified=0`; only `mark_verified_from_report.js` sets verified flags after a successful run.
- Submit original statements and solutions. Do not copy statements, editorials or solutions from another platform.
- Keep C procedural. Use normal OOP and standard-library idioms for Java, Python and C++.

## Security and privacy

- Never commit `.env`, `data/app.db`, database journals, keystores, private keys, tokens, cookies, captured credentials or production data.
- Do not include real email addresses, account names, private IP addresses or local filesystem paths in docs, tests or screenshots.
- Use synthetic accounts and synthetic data in tests.
- If you find a vulnerability, follow [SECURITY.md](SECURITY.md) and report it privately. Do not open a public issue with a working exploit.
- If a secret is committed by mistake, do not try to hide it with a follow-up commit. Rotate it and tell the maintainer.

## Pull requests

A good pull request:

- explains the problem and the chosen fix;
- lists the tests you ran and their results;
- includes a screenshot for a visible UI change;
- calls out migration, deployment or security implications;
- does not contain unrelated files, generated databases or local scratch artifacts.

## License

By contributing, you agree that your contribution is provided under the project's MIT license as declared in [`package.json`](package.json).
