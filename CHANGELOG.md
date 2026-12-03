# Changelog

All notable changes to Programming Logic Trainer are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses the version declared in `package.json`.

## [Unreleased]

### Added

- New original PLT brand mark and wordmark used in the header, auth screens, footer, favicon and README.
- Official Java, Python, C and C++ logos in the remaining dashboard and quiz recommendation badges.

### Changed

- Refreshed the landing-page screenshots to show the current brand mark and language logos.

### Planned

- Run the Linux staging validation and deploy the Phase 2 execution hardening after approval.
- Produce a production-signed Android release and test it on a physical device.
- Add a live AI provider verification run.
- Code-sign the Windows desktop installer.

## [1.0.0] - 2026-12-02

### Added

- First reviewed public source snapshot of the four-language learning platform.
- Authentic Java, Python, C and C++ logos in language cards, dashboards, quiz setup, comparison, About and Arena views.
- Public documentation set: project overview, architecture, setup, environment variables, deployment, security, contribution guidelines and this changelog.
- Clean landing-page screenshots for desktop and mobile.

### Changed

- Refreshed the README around the current feature set and the existing Vercel + Railway deployment.
- Standardised language-logo sizing, spacing and alignment across desktop and mobile layouts.
- Updated the environment template and `.gitignore` for the reviewed snapshot.

### Security

- Published a single root commit that excludes the historical `.env`, `login.json`, `env.txt`, the unused legacy server prototype, local databases, keystores and scratch artifacts.
- Removed local Windows paths, private LAN addresses, production user counts and password-hash references from the published documentation.
- Documented the historical secret exposure and the required rotation in [SECURITY.md](SECURITY.md).
- Kept the live deployment and production data unchanged.

### Notes

- This entry describes the public snapshot, not a change to the live production deployment.
- The Phase 2 execution hardening remains local-only until Linux staging validation passes.
