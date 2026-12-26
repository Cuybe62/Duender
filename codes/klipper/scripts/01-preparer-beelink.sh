#!/usr/bin/env bash
# =====================================================================
#  01 — Préparation du Beelink BT4 (Debian minimal fraîchement installé)
#  MACHINE : Beelink, en tant qu'utilisateur normal (PAS root), via SSH
#  Usage   : ./01-preparer-beelink.sh [nom_hote]   (défaut : duender)
# =====================================================================
set -euo pipefail

HOTE="${1:-duender}"

die() { echo "ERREUR : $*" >&2; exit 1; }
[[ $EUID -eq 0 ]] && die "Lance ce script avec ton utilisateur normal, pas root."
command -v sudo >/dev/null || die "sudo absent. Fais : su -  puis  apt install sudo && usermod -aG sudo $USER  puis reconnecte-toi."

echo "==> Mise à jour du système"
sudo apt update
sudo apt -y full-upgrade

echo "==> Paquets de base + chaînes de compilation des MCU"
# gcc-avr/avr-libc/avrdude : carte Ender-3 V1 (ATmega1284P)
# gcc-arm-none-eabi/stm32flash/dfu-util : futures cartes MKS (STM32)
sudo apt install -y \
  git curl ca-certificates build-essential python3 python3-venv python3-dev \
  libffi-dev libncurses-dev pkg-config usbutils \
  avahi-daemon \
  gcc-avr avr-libc binutils-avr avrdude \
  gcc-arm-none-eabi libnewlib-arm-none-eabi binutils-arm-none-eabi stm32flash dfu-util

echo "==> Accès aux ports série USB (prendra effet à la prochaine connexion)"
sudo usermod -aG dialout,tty "$USER"

echo "==> Nom d'hôte : $HOTE  (Mainsail sur http://$HOTE.local)"
# /etc/hosts d'abord : sinon sudo affiche « impossible de résoudre l'hôte »
grep -q "127.0.1.1" /etc/hosts \
  && sudo sed -i "s/^127\.0\.1\.1.*/127.0.1.1\t$HOTE/" /etc/hosts \
  || echo -e "127.0.1.1\t$HOTE" | sudo tee -a /etc/hosts >/dev/null
sudo hostnamectl set-hostname "$HOTE"

echo "==> Pas de mise en veille (une imprimante ne dort pas en plein print)"
sudo systemctl mask sleep.target suspend.target hibernate.target hybrid-sleep.target

echo "==> Moins d'écritures sur la carte SD : journal système en RAM"
sudo mkdir -p /etc/systemd/journald.conf.d
sudo tee /etc/systemd/journald.conf.d/10-duender-sd.conf >/dev/null <<'EOF'
[Journal]
Storage=volatile
RuntimeMaxUse=64M
EOF
sudo systemctl restart systemd-journald

echo "==> Téléchargement de KIAUH (installateur Klipper/Moonraker/Mainsail)"
if [[ ! -d "$HOME/kiauh" ]]; then
  git clone https://github.com/dw-0/kiauh.git "$HOME/kiauh"
else
  git -C "$HOME/kiauh" pull --ff-only || true
fi

cat <<EOF

=====================================================================
 Préparation terminée.
 1. Déconnecte-toi / reconnecte-toi (groupe dialout).
 2. Lance :  ~/kiauh/kiauh.sh
    Install → Klipper (1 instance) → Moonraker → Mainsail
 3. Ensuite : scripts/02-installer-mcu-host.sh
=====================================================================
EOF
