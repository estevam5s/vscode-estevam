#!/bin/bash
# Na VPS, por cron: lê projetos, stack, GitHub e extensões e manda ao site; guarda uma cópia por dia dos dados publicados (60 dias).
set -uo pipefail; cd /opt/vscode-ao-vivo; umask 077
timeout 300 docker exec -i --env-file .env portal-sistemas node --input-type=module < portfolio.mjs
mkdir -p site; D=site/dados-$(date +%F).json
curl -fsS -m 30 "$(sed -n 's/^SITE_URL=//p' .env | sed 's#/api/mcp#/api/dados#')" -o "$D.parte" && mv "$D.parte" "$D"
ls -1t site/dados-*.json | tail -n +61 | xargs -r rm -f
