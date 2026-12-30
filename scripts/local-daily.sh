#!/bin/zsh
# Local fallback for .github/workflows/daily.yml (use while GitHub Actions is unavailable).
# Collects sources, builds the snapshot and publishes it to the public data repo.
set -u
export PATH="/Users/adinler/.nvm/versions/node/v24.15.0/bin:/opt/homebrew/bin:/usr/bin:/bin"
ROOT="/Users/adinler/StackCamp"
DATA_REPO="ArdaDinler/StackCamp-data"
cd "$ROOT" || exit 1

echo "=== $(date) local daily start ==="

# A failing source must never break the snapshot (previous data is kept).
npm run collect:banks -w agent || echo "collect:banks failed (continuing)"
npm run collect:brand -w agent -- migros || echo "collect:brand failed (continuing)"
npm run build:stories -w agent || { echo "build failed"; exit 1; }

node -e "const s=require('./agent/data/snapshot.json');if(!Array.isArray(s.stories)||s.stories.length===0){console.error('empty snapshot');process.exit(1)}console.log('stories:',s.stories.length)" || exit 1
cp agent/data/snapshot.json app/assets/snapshot.json

# Always use the ArdaDinler account, regardless of which gh account is active.
TOKEN="$(gh auth token --user ArdaDinler)" || { echo "no gh token"; exit 1; }
TMP="$(mktemp -d)"
git clone --depth 1 "https://x-access-token:${TOKEN}@github.com/${DATA_REPO}.git" "$TMP" || exit 1
cp agent/data/snapshot.json agent/data/source-status.json "$TMP/"
cd "$TMP" || exit 1
git add -A
if git diff --cached --quiet; then
  echo "snapshot unchanged"
else
  git -c user.name=ArdaDinler -c user.email=ArdaDinler@users.noreply.github.com commit -q -m "snapshot $(date -u +%F) (local)"
  git push -q && echo "published"
fi
rm -rf "$TMP"
echo "=== done ==="
