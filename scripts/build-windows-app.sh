#!/usr/bin/env bash
# Builds the ready-to-run Windows app: one folder with VibeWorkspace.API.exe,
# the website and everything needed. Nothing has to be installed on the PC that runs it.
# Needs (on the build machine only): .NET 8 SDK and Node.js.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$ROOT/dist/VibeWorkspace"
RUNTIME="${1:-win-x64}"

rm -rf "$OUT" && mkdir -p "$OUT"

echo "==> Building website"
(cd "$ROOT/frontend" && npm ci --no-audit --no-fund && CI=false npm run build)

echo "==> Building app ($RUNTIME)"
dotnet publish "$ROOT/backend/VibeWorkspace.API/VibeWorkspace.API.csproj" \
  -c Release -r "$RUNTIME" --self-contained true \
  -p:PublishSingleFile=true -p:IncludeNativeLibrariesForSelfExtract=true \
  -p:DebugType=none -o "$OUT"

cp -r "$ROOT/frontend/build" "$OUT/wwwroot"
rm -f "$OUT/appsettings.Development.json"

echo "==> Done: $OUT"
