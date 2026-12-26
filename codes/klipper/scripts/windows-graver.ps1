# MACHINE : poste Windows. Lance 03b graver sur le Beelink (confirmation OUI demandee).
$Hote = if ($env:DUENDER_HOTE) { $env:DUENDER_HOTE } else { "duender.local" }
$cmd = 'cd ~/duender-klipper; ./scripts/03b-isp-bootloader.sh graver /dev/serial/by-path/pci-0000:00:14.0-usb-0:4.3:1.0-port0 firmware/optiboot-1284p-16MHz-115200.hex'
ssh -t "oli@$Hote" $cmd
