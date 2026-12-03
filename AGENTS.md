# Agents

## Checking the project

When you need to confirm the project is working, run:

```sh
npm run check
```

That command stops at the first failure. It runs, in order:

1. `npm run lint` — ESLint on `src` and `vite.config.ts`. `src/generated` is ignored.
2. `npm test` — Vitest.
3. `npm run build` — `tsc --noEmit`, then the Vite production build.

`src/generated` has to exist first. Create it with `npm run generate` when it is missing. The Mock Service Worker file is only needed to run the app in the browser, not for this check.
