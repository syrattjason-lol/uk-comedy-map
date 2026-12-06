#!/usr/bin/env bash
# Run only after successful scraper validation/commit or on the manual push deployment.
set -euo pipefail
git config user.name 'github-actions[bot]'
git config user.email '41898282+github-actions[bot]@users.noreply.github.com'
for attempt in 1 2 3; do
  git fetch origin main
  git reset --hard FETCH_HEAD
  node scraper/update-sitemap-lastmod.mjs
  git add sitemap.xml scraper/sitemap-content-state.json
  if git diff --staged --quiet; then
    exit 0
  fi
  git commit -m 'Update sitemap modification dates (automated)'
  if git push origin HEAD:main; then
    exit 0
  fi
  sleep 5
done
echo 'Could not safely publish sitemap dates after three attempts.'
exit 1
