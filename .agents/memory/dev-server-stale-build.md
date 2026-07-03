---
name: Dev workflow serves stale build after code edits
description: Editing server code in an artifact whose dev script is "build && start" does not hot-reload; must restart the workflow to see the change take effect.
---

Artifacts whose `dev` script is a one-shot `build && start` (e.g. esbuild-bundled Express servers) do not watch files. Editing source and then curling the running server still hits the old bundled `dist/`.

**Why:** Wasted time debugging "why isn't my new code/dependency running" (e.g. a newly added npm package silently missing from the bundle) when the real cause was simply an unrebuilt `dist/index.mjs` from before the edit.

**How to apply:** After editing server-side source in such an artifact, explicitly restart its workflow before testing/curling — don't assume the dev command watches for changes. Verify by checking the build log timestamp or grepping the fresh `dist` output for a marker only present in the new code.
