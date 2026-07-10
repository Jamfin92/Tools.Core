# Tools.Core Roadmap

A catalog of planned tools. Each tool lives in `tools/<name>/`, follows the
React-frontend + .NET-8-Web-API pattern where a UI is needed (full .NET
console/Roslyn tools where it isn't), and releases independently via
`./scripts/release.sh <name> <version>`.

Legend: 🟢 shipped · 🟡 in progress · ⚪ planned

## Shipped / In progress

| Tool | Status | What it is |
|---|---|---|
| [layoutlab](tools/layoutlab/) | 🟢 | Drag-and-drop portal layout designer (shadcn + react-grid-layout). Templates are JSON — the input format for future portal pages. Released `layoutlab-v0.1.0`. |
| [config-migrator](tools/config-migrator/) | 🟡 | web.config/app.config → appsettings.json converter with migration warnings. v0: appSettings (`:`-nested) + connectionStrings; next: env config diff, CLI batch mode. |

## Dev essentials — every-developer toolbox (offline-friendly)

| Tool | What it is | Notes |
|---|---|---|
| **devkit** | Single React page of utilities: GUID generator, Base64/URL encode-decode, JWT decoder, hash generator, epoch/timezone converter, JSON⇄XML⇄YAML formatter/converter | Highest value/effort ratio; strong candidate for tool #2 |
| **regex-lab** | Regex tester with **.NET flavor** — backend evaluates via `System.Text.RegularExpressions` so results match Framework apps exactly (JS-based testers lie about .NET regex) | React + minimal API |
| **cron-builder** | Cron/Quartz expression builder with plain-English description + next-N-runs preview | |
| **conn-str-builder** | SQL Server connection-string builder/parser/validator | Pairs with config-migrator |
| **mock-api** | Configurable mock REST server (define routes + canned JSON responses) for frontend dev when the real API doesn't exist yet | .NET 8, config-driven |
| **snippetvault** | Searchable code snippet manager with tags | SQLite, same persistence pattern as layoutlab |

## .NET Framework modernization

Tools that directly serve legacy-Framework migration work. Several are full-.NET
console/Roslyn tools in the style of [linq2sql-decoupler](https://github.com/Jamfin92/linq2sql-decoupler).

| Tool | What it is | Notes |
|---|---|---|
| **packages-migrator** | `packages.config` → `PackageReference` converter + old-style csproj → SDK-style report | Console tool |
| **framework-auditor** | Scans a Framework solution and reports modernization blockers: WebForms pages, WCF services, `System.Web` usage, packages without .NET-Core equivalents; outputs a migration-effort report | Roslyn |
| **soap-tester** | WSDL/SOAP endpoint tester — Postman is weak here and legacy Framework shops live on SOAP | React + .NET backend for WSDL parsing |
| **sp-documenter** | SQL stored-procedure inventory/documenter (params, dependencies) for LINQ2SQL-era databases | |

## Paper-processing office

| Tool | What it is | Notes |
|---|---|---|
| **pdf-bench** | PDF split/merge/reorder/stamp for batch scan post-processing | |
| **label-forge** | Barcode/QR label sheet generator | |
| **csv-inspector** | CSV/Excel → JSON inspector/validator with column mapping | |

## Capstone

| Tool | What it is |
|---|---|
| **portal-shell** | The aggregate portal host itself — consumes LayoutLab templates as its page definitions and embeds/links the internal sites |
