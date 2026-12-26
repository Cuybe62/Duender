#!/usr/bin/env bash
# =====================================================================
#  03b — Programmer la carte Ender-3 V1 (ATmega1284P) par ISP
#        avec un Arduino Uno qui roule le croquis (sketch) ArduinoISP
#  MACHINE : Beelink, utilisateur normal
#
#  Usage :
#    ./03b-isp-bootloader.sh                         → liste les ports
#    ./03b-isp-bootloader.sh verifier    <port-uno>  → signature + fusibles (LECTURE SEULE)
#    ./03b-isp-bootloader.sh sauvegarder <port-uno>  → copie Marlin (flash, eeprom, fusibles)
#    ./03b-isp-bootloader.sh graver      <port-uno> <optiboot.hex>
#                                                    → EFFACE la puce, écrit le bootloader
#
#  Après « graver » : débrancher l'Uno, rebrancher la carte Ender en USB
#  au même port, puis relancer scripts/03-flasher-ender3-melzi.sh.
#
#  Câblage (carte Ender SANS USB ni 24 V : l'Uno l'alimente en 5 V)
#    Uno D13 → SCK   Uno D12 → MISO   Uno D11 → MOSI
#    Uno D10 → RESET Uno 5V  → VCC    Uno GND → GND
# =====================================================================
set -euo pipefail

REPO="$(cd "$(dirname "$0")/.." && pwd)"
ACTION="${1:-}"
UNO="${2:-}"
HEX="${3:-}"
SIG_ATTENDUE="0x1e9705"   # ATmega1284P

lister() {
  echo "Ports série (l'Uno : souvent /dev/ttyACM0, ou ttyUSB1 si clone CH340) :"
  ls -l /dev/serial/by-id/ 2>/dev/null || echo "  (aucun)"
}
[[ -n "$ACTION" && -n "$UNO" ]] || { lister; echo; sed -n '8,13p' "$0"; exit 1; }
[[ -e "$UNO" ]] || { echo "Port introuvable : $UNO"; lister; exit 1; }

AVR=(avrdude -p atmega1284p -c stk500v1 -b 19200 -P "$UNO")

lire_fusible() {  # $1 = lfuse|hfuse|efuse|lock → affiche 0xNN
  local f; f="$(mktemp)"
  "${AVR[@]}" -q -q -U "$1:r:$f:h" >/dev/null 2>&1
  tr -d '[:space:]' < "$f"; rm -f "$f"
}

verifier() {
  echo "==> Lecture de la signature (vérifie le câblage)"
  local sortie
  sortie="$("${AVR[@]}" 2>&1 || true)"
  echo "$sortie" | grep -i -E "signature|error|not in sync|rc=" || true
  # ne regarder QUE la signature lue (« expected signature … 1E 97 05 » apparaît aussi en cas d'erreur)
  if ! echo "$sortie" | grep -qi "device signature = ${SIG_ATTENDUE}\b" \
     || echo "$sortie" | grep -qi "invalid device signature"; then
    echo
    echo "ÉCHEC : signature ATmega1284P (1e 97 05) non lue."
    echo " - ArduinoISP bien téléversé sur l'Uno ?"
    echo " - Câblage : MISO/MOSI inversés ? broche 1 du connecteur ISP ?"
    echo " - « not in sync » répété : condensateur 10 µF entre RESET et GND de l'Uno."
    exit 1
  fi
  echo "OK : ATmega1284P détecté."
  L="$(lire_fusible lfuse)"; H="$(lire_fusible hfuse)"
  E="$(lire_fusible efuse)"; K="$(lire_fusible lock)"
  echo "Fusibles actuels : lfuse=$L  hfuse=$H  efuse=$E  lock=$K"
  for v in "$L" "$H" "$E" "$K"; do
    [[ "$v" =~ ^0x[0-9a-fA-F]{2}$ ]] || { echo "ÉCHEC : lecture des fusibles invalide."; exit 1; }
  done
}

case "$ACTION" in
  verifier)
    verifier
    ;;

  sauvegarder)
    verifier
    DEST="$REPO/firmware/backup-marlin-$(date +%Y%m%d-%H%M%S)"
    mkdir -p "$DEST"
    echo "==> Lecture de la flash (128 ko à 19200 bauds : 1 à 3 minutes)"
    "${AVR[@]}" -U "flash:r:$DEST/flash.hex:i" -U "eeprom:r:$DEST/eeprom.hex:i"
    echo "lfuse=$L hfuse=$H efuse=$E lock=$K" > "$DEST/fusibles.txt"
    echo "==> Relecture de contrôle (la flash doit correspondre à la copie)"
    "${AVR[@]}" -U "flash:v:$DEST/flash.hex:i"
    touch "$DEST/COMPLET"     # seul marqueur accepté par « graver »
    ls -l "$DEST"
    echo "Restauration éventuelle :"
    echo "  avrdude -p atmega1284p -c stk500v1 -b 19200 -P <port-uno> -e \\"
    echo "    -U hfuse:w:$H:m -U flash:w:$DEST/flash.hex:i -U eeprom:w:$DEST/eeprom.hex:i"
    ;;

  graver)
    [[ -f "$HEX" ]] || { echo "Fichier bootloader introuvable : $HEX"; exit 1; }
    verifier
    if [[ "${SANS_SAUVEGARDE:-0}" == "1" ]]; then
      echo "ATTENTION : SANS_SAUVEGARDE=1 — aucune copie de Marlin exigée."
    else
      ls "$REPO"/firmware/backup-marlin-*/COMPLET >/dev/null 2>&1 \
        || { echo "Aucune sauvegarde COMPLÈTE de Marlin : lance d'abord « sauvegarder »"
             echo "(ou SANS_SAUVEGARDE=1 si la flash est illisible ou déjà vide)."; exit 1; }
    fi

    # hfuse : on garde tout sauf
    #   BOOTSZ=11 (zone de boot 1 ko, taille d'Optiboot) et BOOTRST=0 (démarre au bootloader)
    #   JTAGEN=1  (JTAG désactivé : PC2–PC5 servent aux fins de course et à DIR de z1)
    #   SPIEN=0   (garde la programmation ISP permise)
    # lfuse (horloge) et efuse (BOD) : inchangés — Marlin roulait déjà à 16 MHz.
    NH=$(( (H & 0xF8) | 0x06 | 0x40 ))
    NH=$(( NH & ~0x20 & 0xFF ))
    NH="$(printf '0x%02x' "$NH")"

    echo
    echo "Ce qui va être fait :"
    echo "  1. Effacement complet de la puce (Marlin disparaît — sauvegarde présente)"
    echo "  2. hfuse : $H → $NH   (lfuse $L et efuse $E inchangés)"
    echo "  3. Écriture du bootloader : $HEX"
    read -rp "Taper OUI pour continuer : " r
    [[ "$r" == "OUI" ]] || { echo "Annulé."; exit 1; }

    "${AVR[@]}" -e -U "hfuse:w:$NH:m" -U "flash:w:$HEX:i"
    echo
    echo "Vérification des fusibles après écriture :"
    echo "  hfuse=$(lire_fusible hfuse)  (attendu $NH)"
    echo
    echo "OK. Débranche l'Uno, rebranche la carte Ender en USB (même port), puis :"
    echo "  ./scripts/03-flasher-ender3-melzi.sh /dev/serial/by-path/<port>"
    ;;

  *)
    echo "Action inconnue : $ACTION (verifier | sauvegarder | graver)"; exit 1 ;;
esac
