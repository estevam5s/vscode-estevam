#!/bin/bash
# Instala o vigia que manda o VS Code deste Mac para o site. Uso: ./instalar.sh        (lê VSCODE_SYNC_TOKEN do ambiente)
#                                                                 ./instalar.sh --tirar
set -euo pipefail
NOME=com.estevam.vscode-ao-vivo; P=~/Library/LaunchAgents/$NOME.plist; D="$HOME/Library/Application Support/vscode-ao-vivo"
AQUI=$(cd "$(dirname "$0")" && pwd); U="$HOME/Library/Application Support/Code/User"
launchctl bootout "gui/$(id -u)/$NOME" 2>/dev/null || true
[ "${1:-}" = --tirar ] && { rm -f "$P"; echo "vigia removido (a pasta $D ficou)"; exit; }
mkdir -p "$D" ~/Library/LaunchAgents
cp "$AQUI"/{limpar,coletar,enviar,perfil,horas,copia}.mjs "$D/"
if [ -n "${VSCODE_SYNC_TOKEN:-}" ]; then ( umask 077; printf '{"url":"%s","token":"%s"}\n' "${VSCODE_SYNC_URL:-https://vscode-estevam.vercel.app/api/mcp}" "$VSCODE_SYNC_TOKEN" > "$D/config.json" ); fi
[ -f "$D/config.json" ] || { echo "Falta VSCODE_SYNC_TOKEN no ambiente"; exit 1; }
# Servidor das cópias (só o endereço; a chave SSH continua em ~/.ssh)
python3 - "$D/config.json" "${VSCODE_VPS:-root@77.216.203.35}" <<'Y'
import json,sys
p=sys.argv[1]; c=json.load(open(p)); c.setdefault("vps",sys.argv[2]); open(p,"w").write(json.dumps(c))
Y
# Usa o Node que já vem dentro do VS Code: não depende de outra instalação.
cat > "$P" <<X
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>Label</key><string>$NOME</string>
<key>ProgramArguments</key><array><string>/Applications/Visual Studio Code.app/Contents/MacOS/Code</string><string>$D/enviar.mjs</string></array>
<key>EnvironmentVariables</key><dict><key>ELECTRON_RUN_AS_NODE</key><string>1</string></dict>
<key>WatchPaths</key><array>
<string>$U/settings.json</string><string>$U/keybindings.json</string><string>$U/tasks.json</string><string>$U/mcp.json</string><string>$U/snippets</string><string>$U/History</string>
<string>$HOME/.vscode/extensions/extensions.json</string><string>$HOME/.vscode/extensions</string></array>
<key>StartInterval</key><integer>1800</integer>
<key>RunAtLoad</key><true/>
<key>ThrottleInterval</key><integer>20</integer>
<key>ProcessType</key><string>Background</string>
<key>StandardOutPath</key><string>$HOME/Library/Logs/vscode-ao-vivo.log</string>
<key>StandardErrorPath</key><string>$HOME/Library/Logs/vscode-ao-vivo.log</string>
</dict></plist>
X
plutil -lint -s "$P"; launchctl bootstrap "gui/$(id -u)" "$P"; echo "vigia ligado"
