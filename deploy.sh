#!/usr/bin/env bash
set -euo pipefail

project_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
remote_host="${DEPLOY_HOST:-root@84.46.254.178}"
remote_dir="${DEPLOY_DIR:-/var/www/portfolio.littlewell-app.work}"
cms_url="${CMS_URL:-http://localhost:3000}"

if ! curl -fsS -o /dev/null "$cms_url/api/globals/home"; then
  echo "CMS is not reachable at $cms_url. Start it with: npm run cms:dev" >&2
  exit 1
fi

cd "$project_dir"
rm -rf dist
npm run build

if grep -rqE "localhost:(3000|4321)" dist; then
  echo "The build still points at localhost, not uploading." >&2
  exit 1
fi

rsync -az --delete --delete-after --delay-updates \
  "$project_dir/dist/" "$remote_host:$remote_dir/"

echo "Deployed to https://portfolio.littlewell-app.work/"
