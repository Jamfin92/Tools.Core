---
name: verify
description: Build, run, and drive LayoutLab (and future Tools.Core tools) end-to-end to verify changes at the real UI/API surface.
---

# Verifying Tools.Core changes

## LayoutLab (tools/layoutlab)

Build + run (single process serves SPA + API):

```bash
cd tools/layoutlab/frontend && npm run build      # emits into backend wwwroot/
dotnet run --project tools/layoutlab/backend/LayoutLab.Api   # http://localhost:5245
```

API smoke: `curl http://localhost:5245/api/templates` (see Swagger at /swagger in Development).

## Browser driving (headless, WSL2 — no sudo available)

Playwright works but Chromium's system libs are missing and can't be apt-installed
without root. Working recipe (already proven):

1. `npm install playwright && npx playwright install chromium` in a scratch dir.
2. Download the missing libs as .debs (no root needed) and extract:
   `apt-get download libnspr4 libnss3 libgbm1 libasound2 libwayland-server0`
   (stale apt lists 404 on some — fetch current filenames from
   `http://archive.ubuntu.com/ubuntu/pool/main/<letter>/<src>/` listings instead),
   then `dpkg -x each.deb libs/`.
3. Run with `LD_LIBRARY_PATH=<libs>/usr/lib/x86_64-linux-gnu node script.mjs`.

A full drive script exists in session scratchpads as `drive.mjs`; it covers:
add widgets (click), palette drag (synthetic DragEvent sequence), in-grid
drag/resize via `.widget-drag-handle` / `.react-resizable-handle`, undo/redo,
save/load against the API, draft-restore on reload, preview mode, corrupt
import, export download.

## Gotchas learned the hard way

- `dotnet run --no-build` after `dotnet ef migrations add` runs a binary
  WITHOUT the new migration — rebuild first or drop `--no-build`.
- The SQLite db file lands in the CWD you run from (`Data Source=layoutlab.db`).
- Synthetic HTML5 drag needs the events INSIDE `.react-grid-layout`'s rect —
  an empty grid is only ~24px tall, so add a widget first or you're
  dispatching at the page body.
- `confirm()` dialogs (overwrite/delete) are auto-dismissed by Playwright
  unless you `page.on("dialog", d => d.accept())`.
- react-grid-layout v2: don't persist layouts containing `__dropping-elem__`,
  don't setState synchronously inside `onDrop` (defer with setTimeout 0), and
  keep dragConfig/resizeConfig/dropConfig identities memoized — all three
  cause React #185 update loops.
