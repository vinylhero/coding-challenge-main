# Decisions log

A running catalogue of decisions made while working through this challenge.

## 1. Follow the README to install, then generate the client

**Date:** 3 December 2026

The repo already wires up React, TypeScript, the OpenAPI client, and Mock Service Worker, so setup stayed on the path in the README rather than bootstrapping a new app.

- `npm install`
- `npm run generate` — typed client from `openapi.yaml` into `src/generated/`

`npm install` first failed with registry timeouts while `HTTP_PROXY` and `HTTPS_PROXY` pointed at the corporate proxy. Unsetting those variables let the install complete. Node 24, as required by `.nvmrc`, was already in use.

## 2. Add the missing Mock Service Worker init step

**Date:** 3 December 2026

`npm run dev` started Vite, but the browser console reported two errors. The worker file `public/mockServiceWorker.js` is git-ignored and is not created by `npm install` or `npm run generate`. The README never told you to run MSW’s init, and `package.json` had no script for it, so `src/main.tsx` could not register the service worker and the app never mounted.

Decision: keep worker generation as an explicit setup step, documented where the other getting-started commands live, and give it a script so the command is not left as a one-off CLI invocation.

- README getting started now includes `npm run msw:init` before `npm run dev`.
- `package.json` now has the full script: `"msw:init": "msw init public/ --save"`.
- The scripts table in the README notes that this copies the worker into `public/`, which stays git-ignored.

## 3. Use Mantine for the UI

**Date:** 3 December 2026

Settled before the challenge work started. Bootstrap was the familiar default, but the brief leaves the look open and the screen needs a bit of personality, including a firework animation around notifications in the top right.

An agent was asked about a React Native library that could support that, and it recommended Mantine. Mantine is the design library for this app. The Mantine MCP server is installed so the agent can use it while building the project.

## 4. Add deterministic checks, starting with ESLint

**Date:** 3 December 2026

The agent should prove the project still builds, tests, and lints after each change, rather than relying on a visual pass alone. ESLint is the lint step in that loop: a cheap, repeatable check the agent can run locally so problems show up before the work is treated as done.

Those checks are one command, `npm run check`, which stops at the first failure and runs lint, then Vitest, then the production build. `AGENTS.md` tells the agent to run that script whenever a change needs to be confirmed.

## 5. Set the main UI design

**Date:** 3 December 2026

The screen uses an 80s palette of oranges and browns. The forms sit in the centre of the window.

## 6. Set ground rules for the repo

**Date:** 3 December 2026

With more time, the checks would grow into visual testing, a richer end-to-end suite, mutation testing with Stryker, and further validation such as performance and accessibility checks. For this challenge the rules stay smaller:

- Linting rules are strict.
- Tests cover the code at a high value, so a change that flips a condition, drops a branch, or alters a user-visible result fails a test. That resistance comes from how the tests are written. A mutation runner such as Stryker is not installed; it is too costly for this challenge.
- React coding standards apply, backed by the `react-docs` MCP server (`react-docs-mcp`) so the agent can look up react.dev while building.
- UI design follows a mobile-friendly policy, so small screen sizes are taken into account.
- The interface stays as accessible as possible.
