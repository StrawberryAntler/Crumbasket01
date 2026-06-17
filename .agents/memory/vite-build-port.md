---
name: Vite build PORT requirement
description: vite.config.ts threw on missing PORT env var, blocking production builds on deploy
---

The vite.config.ts for crumb-basket originally threw a hard error if PORT was not set. During `vite build` (the deployment build step), PORT is not provided by Replit — it is only injected for the dev server. This caused every deployment build to fail silently, leaving the live site serving stale static files.

**Rule:** Wrap PORT validation in a `command !== "build"` guard. Use `defineConfig(async ({ command }) => { ... })` callback form so `command` is available.

**Why:** Replit's deployment build runner does not supply PORT when executing the static site build. Only the dev workflow runner injects PORT.

**How to apply:** Any time vite.config.ts reads process.env.PORT, check `command !== "build"` first. Provide a fallback (e.g. 3000) for the build path so config resolution doesn't error out.
