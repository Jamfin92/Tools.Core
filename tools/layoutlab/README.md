# LayoutLab

Drag-and-drop **portal layout designer**: arrange, resize, and template
shadcn/ui widgets on a responsive 12-column grid, then save the layout as
JSON — the input format for future aggregate-portal pages.

Built for prototyping enterprise portal designs before committing to code:
drop in stat cards, data tables, nav menus, forms, and iframe embeds, drag
them into shape, and hand the exported template to the real implementation.

## Features

- **Widget palette** — 8 enterprise-portal widgets (Header Banner, Nav Menu,
  Stat Card, Chart, Data Table, Form, Embed/IFrame, Text Block); drag onto the
  canvas or click to add
- **12-column responsive grid** (react-grid-layout v2): drag, resize,
  per-breakpoint layouts (lg/md/sm)
- **Grid controls** — columns, row height, gap, upward-snap compaction
- **Undo/redo** (Ctrl+Z / Ctrl+Shift+Z), gesture-grouped
- **Preview mode** — hides all editor chrome; iframe embeds render live
- **Persistence** — named templates saved to a .NET 8 API (SQLite), plus
  localStorage draft autosave with restore-on-boot
- **Export / Import** — portable `<name>.layoutlab.json` files with
  structural validation on import

## Architecture

```
frontend/  (React 19 + Vite + Tailwind v4 + shadcn/ui + react-grid-layout v2)
   │  zustand store (zundo undo/redo) holds one serializable LayoutTemplate:
   │  { schemaVersion, name, gridConfig, widgets[], layouts{lg,md,sm} }
   │
   │  /api/templates  (relative URLs: Vite proxy in dev, same-origin in prod)
   ▼
backend/LayoutLab.Api  (.NET 8 minimal API)
   • EF Core + SQLite, unique template names, layout JSON stored opaque
   • GET/POST /api/templates · GET/PUT/DELETE /api/templates/{id}
   • Swagger UI at /swagger (Development)
   • Serves the built frontend from wwwroot/ (UseStaticFiles + SPA fallback)
backend/LayoutLab.Api.Tests  (xunit + WebApplicationFactory, in-memory SQLite)
```

The template JSON joins geometry to content by `layoutItem.i === widget.id`;
widget kinds live in a single registry (`src/lib/widget-registry.tsx`) that
drives the palette, the canvas renderer, and drop defaults.

## Run (dev — two terminals, from repo root)

```bash
dotnet run --project tools/layoutlab/backend/LayoutLab.Api   # API :5245
cd tools/layoutlab/frontend && npm run dev                   # UI  :5173
```

## Run (prod — single process)

```bash
cd tools/layoutlab/frontend && npm run build   # emits into backend wwwroot/
dotnet run --project tools/layoutlab/backend/LayoutLab.Api
# → app + API at http://localhost:5245
```

## Test

```bash
dotnet test tools/layoutlab/backend/LayoutLab.sln
```

## Release

```bash
./scripts/release.sh layoutlab <version>
```
