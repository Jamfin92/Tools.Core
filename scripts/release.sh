#!/usr/bin/env bash
# Release a tool from the monorepo with a per-tool tag.
# Usage: ./scripts/release.sh <tool> <version>
# Example: ./scripts/release.sh layoutlab 0.1.0  ->  tag layoutlab-v0.1.0 + GitHub release
set -euo pipefail

TOOL="${1:?usage: release.sh <tool> <version>}"
VERSION="${2:?usage: release.sh <tool> <version>}"
TAG="${TOOL}-v${VERSION}"

cd "$(dirname "$0")/.."

[ -d "tools/$TOOL" ] || { echo "error: unknown tool 'tools/$TOOL'"; exit 1; }
git diff --quiet && git diff --cached --quiet || { echo "error: working tree dirty — commit first"; exit 1; }
git rev-parse "$TAG" >/dev/null 2>&1 && { echo "error: tag $TAG already exists"; exit 1; }

git tag -a "$TAG" -m "$TOOL v$VERSION"
git push origin "$TAG"
gh release create "$TAG" --title "$TOOL v$VERSION" --generate-notes

echo "Released $TAG"
