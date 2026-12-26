#!/usr/bin/env bash
# =====================================================================
#  04 — Déploie la config Duender dans ~/printer_data/config
#  MACHINE : Beelink, utilisateur normal
#  Usage   : ./04-deployer-config.sh /dev/serial/by-path/<port-zboard>
#  - Sauvegarde l'ancien printer.cfg (horodaté) : retour arrière facile
#  - Ne touche PAS à mainsail.cfg ni moonraker.conf (gérés par KIAUH)
# =====================================================================
set -euo pipefail

REPO="$(cd "$(dirname "$0")/.." && pwd)"
DEST="$HOME/printer_data/config"
PORT="${1:-}"
STAMP="$(date +%Y%m%d-%H%M%S)"

[[ -d "$DEST" ]] || { echo "$DEST absent : Klipper/Moonraker installés ?"; exit 1; }
[[ -n "$PORT" ]] || { echo "Usage : $0 /dev/serial/by-path/<port>"; ls -l /dev/serial/by-path/ 2>/dev/null; exit 1; }

echo "==> Sauvegarde dans $DEST/backup-$STAMP/"
mkdir -p "$DEST/backup-$STAMP"
[[ -f "$DEST/printer.cfg" ]] && cp -a "$DEST/printer.cfg" "$DEST/backup-$STAMP/"
[[ -d "$DEST/duender"     ]] && cp -a "$DEST/duender"     "$DEST/backup-$STAMP/"

echo "==> Copie de la config"
cp -a "$REPO/config/printer.cfg" "$DEST/printer.cfg"
mkdir -p "$DEST/duender"
cp -a "$REPO/config/duender/." "$DEST/duender/"

echo "==> Port de la carte Z : $PORT"
sed -i "s#^serial: /dev/serial/by-path/REMPLACER_PAR_LE_PORT_ZBOARD#serial: $PORT#" \
  "$DEST/duender/boards/ender3-melzi-z.cfg"

[[ -f "$DEST/mainsail.cfg" ]] || echo "ATTENTION : mainsail.cfg absent — réinstalle Mainsail via KIAUH ou retire l'include."

sudo systemctl restart klipper
echo "OK. Ouvre http://$(hostname).local  → console : Z_TEST MOTEUR=z0 DIST=2"
echo "Retour arrière : cp -a $DEST/backup-$STAMP/printer.cfg $DEST/ && sudo systemctl restart klipper"
