#!/bin/bash
# Instala o coletor da VPS a partir deste Mac. O token sai do config.json do vigia direto para o servidor, sem aparecer na tela.
set -euo pipefail
AQUI=$(cd "$(dirname "$0")" && pwd); H="${VPS_HOST:-root@77.216.203.35}"; S=(-i "${VPS_KEY:-$HOME/.ssh/nexodesk-vps}" -o BatchMode=yes)
ssh "${S[@]}" "$H" 'umask 077; mkdir -p /opt/vscode-ao-vivo/copias'
COPYFILE_DISABLE=1 tar -C "$AQUI" -cf - portfolio.mjs portfolio.sh | ssh "${S[@]}" "$H" 'tar -xf - --no-same-owner -C /opt/vscode-ao-vivo; chmod 700 /opt/vscode-ao-vivo/portfolio.sh'
python3 -c 'import json,os;c=json.load(open(os.path.expanduser("~/Library/Application Support/vscode-ao-vivo/config.json")));print("SITE_URL="+c["url"]);print("SITE_TOKEN="+c["token"])' | ssh "${S[@]}" "$H" 'umask 077; cat > /opt/vscode-ao-vivo/.env'
ssh "${S[@]}" "$H" 'printf "17 */6 * * * root /opt/vscode-ao-vivo/portfolio.sh >> /var/log/vscode-ao-vivo.log 2>&1\n" > /etc/cron.d/vscode-ao-vivo; chmod 644 /etc/cron.d/vscode-ao-vivo; /opt/vscode-ao-vivo/portfolio.sh'
