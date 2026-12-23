#!/usr/bin/env bash
set -euo pipefail

root="$(cd "$(dirname "$0")/../../../.." && pwd)"
web="$root/apps/web"
read_field() { node -p "require('$1').$2"; }
playwright="$(read_field "$web/node_modules/@playwright/test/package.json" version)"
package_manager="$(read_field "$root/package.json" packageManager)"
mkdir -p "$web/e2e/visual/screenshots" "$web/test-results"

# The image has other binaries than the host, so it works on a copy without node_modules.
docker run --rm --init --ipc=host --platform linux/amd64 \
  --env PACKAGE_MANAGER="$package_manager" \
  --volume "$root:/source:ro" \
  --volume "$web/e2e/visual/screenshots:/work/apps/web/e2e/visual/screenshots" \
  --volume "$web/test-results:/work/apps/web/test-results" \
  "mcr.microsoft.com/playwright:v$playwright-noble" \
  bash -euc '
    tar -C /source --exclude=node_modules --exclude=".next*" --exclude=".env*" \
      --exclude=.git --exclude=.turbo --exclude=screenshots --exclude=test-results \
      -cf - . | tar -C /work -xf -
    cd /work
    npm install --global --silent "$PACKAGE_MANAGER"
    pnpm install --frozen-lockfile
    pnpm --filter @bindercraft/web test:visual "$@"
  ' visual "$@"
