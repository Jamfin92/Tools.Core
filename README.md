# Tools.Core

Open-source developer tooling monorepo — "off the shelf" tools built and
released via the CLI. React frontends, .NET 8 Web APIs, full .NET where it
fits. See [ROADMAP.md](ROADMAP.md) for the complete tool catalog.

## Tools

| Tool | Description | Stack |
|---|---|---|
| [layoutlab](tools/layoutlab/) | Drag-and-drop portal layout designer: arrange, resize, and template shadcn widgets on a 12-column grid, then save/export layouts as JSON | React 19 + Vite + Tailwind v4 + shadcn/ui + react-grid-layout · .NET 8 minimal API + EF Core + SQLite |
| [config-migrator](tools/config-migrator/) | web.config/app.config → appsettings.json converter with migration warnings for everything that must move to code | React 19 + Vite + Tailwind v4 + shadcn/ui · .NET 8 minimal API |

## Repository layout

```
tools/<name>/            one tool = one folder, released independently
  frontend/              React app (when the tool has a UI)
  backend/               .NET solution (when the tool has an API/engine)
scripts/release.sh       tag + GitHub release for one tool
scripts/new-tool.sh      scaffold a new tool folder
.github/workflows/       one path-filtered CI workflow per tool
```

## Run processes

### LayoutLab — dev (two terminals, from repo root)

```bash
# Terminal 1 — API on http://localhost:5245 (Swagger UI at /swagger)
dotnet run --project tools/layoutlab/backend/LayoutLab.Api

# Terminal 2 — frontend on http://localhost:5173 (/api proxied to :5245)
cd tools/layoutlab/frontend && npm run dev
```

### LayoutLab — production (single process)

The Vite build emits into the API's `wwwroot/`, so one process serves the app
and the API — the same deployment shape as an intranet Kestrel/IIS site:

```bash
cd tools/layoutlab/frontend && npm run build
dotnet run --project tools/layoutlab/backend/LayoutLab.Api
# → everything at http://localhost:5245
```

## Release process

Each tool releases independently with a `<tool>-v<version>` tag:

```bash
./scripts/release.sh layoutlab 0.1.0
# = git tag layoutlab-v0.1.0 + push + gh release create --generate-notes
```

The script refuses to release from a dirty working tree.

## Adding a new tool

```bash
./scripts/new-tool.sh mytool
# then add frontend/ (npm create vite@latest) and/or backend/ (dotnet new sln)
# and a path-filtered workflow at .github/workflows/mytool-ci.yml
```

## License

[MIT](LICENSE)
