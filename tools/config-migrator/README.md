# ConfigMigrator

**web.config / app.config → appsettings.json** converter for .NET Framework
modernization. Paste legacy XML config, get idiomatic appsettings.json plus a
list of the manual follow-ups the conversion can't do for you.

## What it converts (v0)

- `<appSettings>` → root-level keys; keys containing `:` become **nested JSON
  objects** (matching the .NET config binder's hierarchy semantics, e.g.
  `Smtp:Host` → `{ "Smtp": { "Host": ... } }`)
- `<connectionStrings>` → the standard `ConnectionStrings` section
- Everything else → an explicit **warning with a migration hint** (system.web
  → middleware, system.serviceModel → CoreWCF/REST, runtime binding redirects
  → unnecessary, custom sections → port by hand), because silently dropping
  config is how migrations go wrong

Also warned about: `file=`/`configSource=` overlays, duplicate keys,
non-SqlClient providers, `<remove>`/`<clear>` entries.

## Architecture

```
frontend/  React 19 + Vite + Tailwind v4 + shadcn/ui — two-pane paste/convert UI
   │  POST /api/convert { xml } → { appSettingsJson, warnings[] }
   ▼
backend/ConfigMigrator.Api   .NET 8 minimal API
   • Services/ConfigConverter.cs — XDocument-based conversion engine (pure, testable)
   • Swagger at /swagger (Development); serves built frontend from wwwroot/
backend/ConfigMigrator.Api.Tests — converter unit tests + endpoint integration tests
```

## Run (dev — two terminals, from repo root)

```bash
dotnet run --project tools/config-migrator/backend/ConfigMigrator.Api   # API :5246
cd tools/config-migrator/frontend && npm run dev                        # UI  :5173
```

## Run (prod — single process)

```bash
cd tools/config-migrator/frontend && npm run build
dotnet run --project tools/config-migrator/backend/ConfigMigrator.Api
# → app + API at http://localhost:5246
```

## Test

```bash
dotnet test tools/config-migrator/backend/ConfigMigrator.sln
```

## Release

```bash
./scripts/release.sh config-migrator 0.1.0
```

## Roadmap

- Environment config diff (web.config vs web.Release.config transforms)
- `packages.config` awareness (pairs with the planned packages-migrator)
- CLI mode for batch conversion
