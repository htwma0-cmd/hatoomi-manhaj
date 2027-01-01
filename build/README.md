# Build archive

Every publish commits the exact bytes that build served, plus the worker source that served them.

- `build/<n>/` — the contents of the build's `out/` directory as uploaded (index.html, lab pages, CSS, JS, assets).
- `build/<n>/worker.mjs` — the worker source deployed with that build.

Retention: the last 10 builds are kept here; older ones are dropped in a follow-up commit rather than rewritten.
