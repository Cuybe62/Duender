# MACHINE : poste Windows. Lance le script 04 (config Duender) sur le Beelink.
$Hote = if ($env:DUENDER_HOTE) { $env:DUENDER_HOTE } else { "duender.local" }
$cmd = 'cd ~/duender-klipper; ./scripts/04-deployer-config.sh /dev/serial/by-path/pci-0000:00:14.0-usb-0:4.3:1.0-port0'
ssh -t "oli@$Hote" $cmd
