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
