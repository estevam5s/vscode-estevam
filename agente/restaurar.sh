#!/bin/bash
# Traz da VPS uma cópia do VS Code. Uso: ./restaurar.sh --lista | ./restaurar.sh [arquivo.tgz]   (sem nome: a mais nova)
# Só baixa e abre numa pasta nova: nada do VS Code atual é alterado. No fim mostra como aplicar.
set -euo pipefail
H="${VPS_HOST:-root@77.216.203.35}"; K="${VPS_KEY:-$HOME/.ssh/nexodesk-vps}"; P=/opt/vscode-ao-vivo/copias; S=(ssh -i "$K" -o BatchMode=yes "$H")
[ "${1:-}" = --lista ] && { "${S[@]}" "ls -lht $P"; exit; }
N="${1:-$("${S[@]}" "ls -1t $P | grep '^vscode-.*tgz$' | head -1")}"; [[ "$N" =~ ^vscode-[0-9T-]+\.tgz$ ]] || { echo "nome inválido"; exit 1; }
D="$HOME/Downloads/${N%.tgz}"; mkdir -p "$D"; "${S[@]}" "cat $P/$N" | tar -xzf - -C "$D"
echo "Aberta em $D"; ls "$D"
echo "Para aplicar: no VS Code, Perfis, Importar perfil, e escolha estevam.code-profile. As versões das extensões estão em extensoes.txt."
