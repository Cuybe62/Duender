#!/usr/bin/env bash
# =====================================================================
#  03 — Compile et flashe Klipper sur la carte Ender-3 V1 (ATmega1284P)
#  MACHINE : Beelink, utilisateur normal, carte branchée en USB
#            ET alimentée en 24 V (sinon les moteurs ne tourneront pas
#            plus tard ; le flash, lui, marche aussi sur le 5 V USB).
#  Usage   : ./03-flasher-ender3-melzi.sh /dev/serial/by-path/<port>
#            (sans argument : liste les ports disponibles)
#
#  NB : cette carte 8 bits ne se flashe PAS par carte SD. Il faut un
#  bootloader (Optiboot/Arduino). S'il n'y en a pas → voir README §5.
# =====================================================================
set -euo pipefail

REPO="$(cd "$(dirname "$0")/.." && pwd)"
KLIPPER="$HOME/klipper"
CFG="$REPO/firmware/ender3-melzi.config"
PORT="${1:-}"

if [[ -z "$PORT" ]]; then
  echo "Ports série détectés (by-path = lié au port USB physique) :"
  ls -l /dev/serial/by-path/ 2>/dev/null || echo "  (aucun — carte branchée ?)"
  echo
  echo "Relance : $0 /dev/serial/by-path/<le-bon>"
  exit 1
fi
[[ -e "$PORT" ]] || { echo "Port introuvable : $PORT"; exit 1; }

cd "$KLIPPER"

if [[ ! -f "$CFG" ]]; then
  echo "==> Première fois : menuconfig. Choisis :"
  echo "    Micro-controller Architecture → Atmega AVR"
  echo "    Processor model              → atmega1284p"
  echo "    Processor speed              → 16 MHz"
  echo "    (laisser le reste par défaut, baud 250000)"
  echo "    Puis Q, puis Y."
  read -rp "Entrée pour continuer… "
  make menuconfig KCONFIG_CONFIG="$CFG"
fi

echo "==> Compilation"
make clean KCONFIG_CONFIG="$CFG"
make -j"$(nproc)" KCONFIG_CONFIG="$CFG"

echo "==> Flash via bootloader série (Klipper arrêté pour libérer le port)"
sudo systemctl stop klipper || true

flasher() {
  avrdude -p atmega1284p -c arduino -b "$1" -P "$PORT" -D \
          -U flash:w:out/klipper.elf.hex:i
}
# 57600 = valeur indiquée par Klipper pour les cartes Melzi ;
# 115200 = Optiboot (si tu as gravé ce bootloader toi-même)
if flasher 57600; then
  echo "OK : flash réussi à 57600 bauds."
elif flasher 115200; then
  echo "OK : flash réussi à 115200 bauds."
else
  echo
  echo "ÉCHEC : la carte n'a probablement pas de bootloader."
  echo "→ README §5 : graver un bootloader avec un Arduino Uno (ArduinoISP) ou un USBasp."
  sudo systemctl start klipper || true
  exit 1
fi

sudo systemctl start klipper
echo "Ensuite : scripts/04-deployer-config.sh $PORT"
