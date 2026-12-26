#!/usr/bin/env bash
# =====================================================================
#  05 — Réparer le démarrage UEFI du Beelink BT4 (tombe dans le shell EFI)
#  MACHINE : Beelink, utilisateur normal (le script appelle sudo)
#
#  Constat (2026-11-27) : aucune entrée « debian » dans la NVRAM ;
#  BootOrder commence par « UEFI: Built-in EFI Shell ».
#  Correctifs, du plus propre au filet de sécurité :
#    1. grub-install → réinstalle GRUB/shim et recrée l'entrée NVRAM
#    2. efibootmgr   → met l'entrée « debian » EN PREMIER (shell gardé après)
#    3. startup.nsh  → si le firmware oublie l'entrée, le shell EFI
#                      lance quand même GRUB tout seul après 1–5 s
#  Ne touche ni à / ni à la microSD. Réversible (efibootmgr -b XXXX -B).
# =====================================================================
set -euo pipefail

ESP=/boot/efi
SRC="$(findmnt -no SOURCE "$ESP")"                 # ex. /dev/mmcblk1p1
DISQUE="/dev/$(lsblk -no PKNAME "$SRC")"           # ex. /dev/mmcblk1
PART="$(cat /sys/class/block/"$(basename "$SRC")"/partition)"
echo "==> Partition EFI : $SRC  (disque $DISQUE, partition $PART)"

echo "==> Contenu actuel de la partition EFI"
sudo find "$ESP/EFI" -maxdepth 2 -type f -iname '*.efi' -printf '  %p (%s o)\n'

echo "==> 1. Réinstallation de GRUB (+ copie de repli EFI/BOOT/BOOTX64.EFI)"
sudo grub-install --target=x86_64-efi --efi-directory="$ESP" \
     --bootloader-id=debian --force-extra-removable
sudo update-grub

echo "==> 2. Entrée NVRAM « debian » en premier"
CHARGEUR='\EFI\debian\shimx64.efi'
sudo test -f "$ESP/EFI/debian/shimx64.efi" || CHARGEUR='\EFI\debian\grubx64.efi'
if ! sudo efibootmgr | grep -qi ' debian$\|\* debian'; then
  sudo efibootmgr -q -c -d "$DISQUE" -p "$PART" -L debian -l "$CHARGEUR"
fi
NUM="$(sudo efibootmgr | sed -n 's/^Boot\([0-9A-Fa-f]\{4\}\)\* debian.*/\1/p' | head -1)"
[[ -n "$NUM" ]] || { echo "ERREUR : entrée debian introuvable après création."; exit 1; }
RESTE="$(sudo efibootmgr | sed -n 's/^BootOrder: //p' | tr ',' '\n' | grep -vi "^$NUM$" | paste -sd, -)"
sudo efibootmgr -q -o "$NUM${RESTE:+,$RESTE}"

echo "==> 3. Filet de sécurité : startup.nsh (exécuté par le shell EFI)"
# Le numéro fsN dépend des disques présents (microSD, clé USB) : on teste fs0 à fs5.
sudo tee "$ESP/startup.nsh" >/dev/null <<'EOF'
@echo -off
for %i in 0 1 2 3 4 5
  if exist fs%i:\EFI\debian\grubx64.efi then
    fs%i:
    if exist \EFI\debian\shimx64.efi then
      \EFI\debian\shimx64.efi
    endif
    \EFI\debian\grubx64.efi
  endif
endfor
EOF

echo
echo "==> Résultat"
sudo efibootmgr | grep -E '^BootOrder|^Boot[0-9A-F]{4}'
sudo ls -l "$ESP/EFI/BOOT/" "$ESP/EFI/debian/" "$ESP/startup.nsh"
echo
echo "Test : sudo reboot   → le Beelink doit arriver sur Debian sans intervention."
