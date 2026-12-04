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

With more time, the checks would grow into visual testing, a richer end-to-end suite, mutation testing with Stryker, and further validation such as performance and accessibility checks. Storybook would also be added to manage UI component design and review. For this challenge the rules stay smaller:

- Linting rules are strict.
- Tests cover the code at a high value, so a change that flips a condition, drops a branch, or alters a user-visible result fails a test. That resistance comes from how the tests are written. A mutation runner such as Stryker is not installed; it is too costly for this challenge.
- React coding standards apply, backed by the `react-docs` MCP server (`react-docs-mcp`) so the agent can look up react.dev while building.
- UI design follows a mobile-friendly policy, so small screen sizes are taken into account.
- The interface stays as accessible as possible.

## 7. Plan the build

**Date:** 3 December 2026

The next step was a plan for how to solve the challenge. `plan.md` was written with an agent around how the project should be built, and the scope stays small so the work fits the time available.

Earlier projects used Nx and a smart/dumb split for Angular components. The usual way to structure a React app is unfamiliar here, so this one keeps smart and dumb together in the same components. Data interactions go through a Redux Toolkit store: a slice and a thunk. The screen is split into smaller containers so the pieces stay maintainable.

A separate agent then reviewed `plan.md` against `CHALLENGE.md` to check the plan followed the brief. The usual flow for this process is research, then solution design, then execution planning, then implementation.

## 8. Implement task by task, and review at the end

**Date:** 3 December 2026

Implementation follows the plan one element at a time. An agent builds each piece and commits it once the established checks are green. The results get a review at the end of the plan.

In an Angular project, that review would happen before each commit so the agent stayed aligned with personal standards. This is React, so the agent proceeds without that pre-commit review, to save time.

The instructions were not specific enough about componentising. That split happens after the plan completes.

## 9. Abstract components once the forms work

**Date:** 3 December 2026

The forms now behave as expected, so the next step is to abstract them into components.

## 10. Form behaviour preferences

**Date:** 3 December 2026

- Switching between Natural Person and Legal Entity clears the form.
- After submit marks a field invalid, touching that input clears its validation state.
- While the Redux request is in flight, the screen shows a saving state. The Create Party button is blocked so it cannot be submitted again: it is greyed out and shows a spinner.
- The validation alert sits at the top of the form, above the first input.

A further cleanup pass made the components match what was expected. The date of birth control uses 1900 as its base year, which is a sensible lower bound.

## 11. Review the finished code

**Date:** 3 December 2026

The code was reviewed with an agent to confirm the challenge was complete. Each piece was then evaluated so it was clear what that piece was doing.

## 12. Further work after review

**Date:** 4 December 2026

Immediate notes from reviewing the finished code. None of this blocks the challenge; it is what I would change with more time.

- TypeScript documentation would help, even in a production-shaped step. Short docs on the pieces would explain what each one is for.
- The agent first put `PartyTypeSelect` inside the forms. I moved it out after the initial implementation, but some coupling is still there. I would isolate it. `CreatePartyButton` is more closely tied to the form, so it can stay where it is, and using it in more than one place is fine.
- `PartyTextField` would previously have been split by type into distinct component functions, which gives tighter control of the design. Mantine made that split unnecessary: `TextInput` already handles the field design, the validation display, and the different input types.
- Some `unknown` types are wider than they need to be. `partyFieldIssues` takes `value` as `unknown`, and that parameter could be `PartyCreate`. I would tighten that in a later pass.
- I would normally split the code into feature, ui, util, and data-access libraries. In Nx I would also turn on `enforce-boundaries` so those libraries cannot reach into each other freely.
- `superRefine` on `PartySchema` is doing too much in one place. I would break that method up.

