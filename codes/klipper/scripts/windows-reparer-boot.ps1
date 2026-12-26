# MACHINE : poste Windows. Copie et lance le script 05 (reparation boot UEFI) sur le Beelink.
$Hote = if ($env:DUENDER_HOTE) { $env:DUENDER_HOTE } else { "duender.local" }
scp -q .\scripts\05-reparer-boot-uefi.sh "oli@${Hote}:duender-klipper/scripts/"
$cmd = 'chmod +x ~/duender-klipper/scripts/05-reparer-boot-uefi.sh; ~/duender-klipper/scripts/05-reparer-boot-uefi.sh'
ssh -t "oli@$Hote" $cmd
