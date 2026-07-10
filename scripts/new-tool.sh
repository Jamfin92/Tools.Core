#!/usr/bin/env bash
# Scaffold the folder skeleton for a new tool in the monorepo.
# Usage: ./scripts/new-tool.sh <tool-name>
set -euo pipefail

TOOL="${1:?usage: new-tool.sh <tool-name>}"
cd "$(dirname "$0")/.."

[ -d "tools/$TOOL" ] && { echo "error: tools/$TOOL already exists"; exit 1; }

mkdir -p "tools/$TOOL"
cat > "tools/$TOOL/README.md" <<EOF
# $TOOL

> One-line description.

## What it does

## Architecture

## Run (dev)

## Run (prod)

## Release

\`\`\`bash
./scripts/release.sh $TOOL 0.1.0
\`\`\`
EOF

echo "Scaffolded tools/$TOOL — add frontend/ (React) and/or backend/ (.NET) as needed."
echo "Remember to add a path-filtered CI workflow: .github/workflows/$TOOL-ci.yml"
