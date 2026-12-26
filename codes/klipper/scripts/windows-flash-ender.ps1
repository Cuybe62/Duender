# MACHINE : poste Windows. Lance le script 03 (flash Klipper sur la carte Ender) sur le Beelink.
$Hote = if ($env:DUENDER_HOTE) { $env:DUENDER_HOTE } else { "duender.local" }
$cmd = 'cd ~/duender-klipper; ./scripts/03-flasher-ender3-melzi.sh /dev/serial/by-path/pci-0000:00:14.0-usb-0:4.3:1.0-port0'
ssh -t "oli@$Hote" $cmd
