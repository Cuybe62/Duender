#!/usr/bin/env bash
# =====================================================================
#  02 — Installe le MCU « hôte » (processus Linux klipper-mcu)
#  MACHINE : Beelink, utilisateur normal, APRÈS l'installation KIAUH
#  Rôle    : devient le [mcu] principal → toutes les cartes USB sont
#            des MCU nommés (zboard, main, …).
# =====================================================================
set -euo pipefail

REPO="$(cd "$(dirname "$0")/.." && pwd)"
KLIPPER="$HOME/klipper"
CFG="$REPO/firmware/linux-host.config"

[[ -d "$KLIPPER" ]] || { echo "Klipper absent : installe-le d'abord avec KIAUH."; exit 1; }
cd "$KLIPPER"

if [[ ! -f "$CFG" ]]; then
  echo "==> Première fois : menuconfig. Choisis :"
  echo "    Micro-controller Architecture → Linux process"
  echo "    Puis Q, puis Y pour sauvegarder."
  read -rp "Entrée pour continuer… "
  make menuconfig KCONFIG_CONFIG="$CFG"
fi

echo "==> Compilation du MCU hôte"
make clean KCONFIG_CONFIG="$CFG"
make -j"$(nproc)" KCONFIG_CONFIG="$CFG"

echo "==> Service klipper-mcu (démarre avant klipper)"
sudo cp ./scripts/klipper-mcu.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable klipper-mcu.service

echo "==> Installation (make flash)"
sudo systemctl stop klipper || true
make flash KCONFIG_CONFIG="$CFG"
sudo systemctl start klipper-mcu.service
sudo systemctl start klipper

sleep 2
if [[ -e /tmp/klipper_host_mcu ]]; then
  echo "OK : /tmp/klipper_host_mcu existe."
else
  echo "ATTENTION : /tmp/klipper_host_mcu introuvable → journalctl -u klipper-mcu -n 50"
fi
echo "Ensuite : scripts/03-flasher-ender3-melzi.sh  (sans argument pour lister les ports)"
