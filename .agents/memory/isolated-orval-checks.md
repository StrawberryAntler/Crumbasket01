---
name: Isolated Orval checks
description: Avoid false incompatibilities when testing an Orval upgrade outside the committed generated libraries.
---

When generating into a temporary workspace for an upgrade smoke test, point each output's `packageJson` at its real consumer package and make the input spec path absolute.

**Why:** Orval discovers dependency versions from the output workspace. A temporary directory without the consumer's manifest falls back to React Query v4 even though the app uses v5. Relative input paths also resolve from the temporary config directory, not the imported original config.

**How to apply:** Redirect generation to ignored temporary directories without changing committed outputs. Preserve the actual consumer manifests for version detection, then compile the generated output with the consumer's dependency resolution and browser libraries.
