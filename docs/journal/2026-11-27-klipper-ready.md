# DUENDER — Résumé d'avancement (2026-11-27)

> À coller dans un clavardage pour donner le contexte du projet.
> Légende : ✅ vérifié sur la machine · ⚠️ supposé / à confirmer · ⏳ à faire

## 1. Contexte

- **Projet** : DUENDER, imprimante CoreXY construite à partir de deux Ender-3 V1 (dépôt GitHub Cuybe62/Duender).
- **Hôte** : mini-PC Beelink BT4 (Intel Atom x5-Z8500, UEFI 64 bits), qui roule **Klipper + Moonraker + Mainsail**.
- **Poste de travail utilisé pour cette session** : Windows 10 (PowerShell), connecté au Beelink en SSH par clé ed25519.
- **Architecture** : le Beelink est le `[mcu]` principal (processus Linux `klipper-mcu`). **Chaque carte USB est un MCU nommé** (`zboard` = carte Ender-3, plus tard `main` = carte MKS, `aux…` = Arduinos). On ajoute une carte en créant un fichier dans `duender/boards/` et en ajoutant un `[include]`, sans toucher aux autres.
- **Intention** : la carte Ender-3 est dédiée **principalement aux 3 moteurs Z** (et à d'autres usages possibles plus tard). D'autres cartes et des Arduinos seront branchés au Beelink.

## 2. État actuel

| Élément | État |
|---|---|
| Debian 13 « trixie » sur l'**eMMC interne** (64 Go), pas sur la microSD | ✅ choix final |
| Accès SSH par clé, utilisateur `oli`, hostname `duender` (Wi-Fi) | ✅ |
| Démarrage UEFI automatique (entrée « debian » en premier + `startup.nsh` de secours) | ✅ réparé ; le « Ready » de Klipper après le dernier redémarrage reste à revérifier |
| Klipper v0.14, Moonraker v0.11, Mainsail (installés par KIAUH v6.3.4) | ✅ |
| MCU hôte `klipper-mcu` (`/tmp/klipper_host_mcu`) | ✅ actif au démarrage |
| Carte Ender-3 V1 : Optiboot gravé par ISP, Klipper flashé | ✅ |
| Klipper « **Ready** » avec 2 MCU : `mcu` (linux) + `zboard` (atmega1284p) | ✅ architecture validée |
| Tests des moteurs Z (`Z_TEST`) | ⏳ |
| Pas des vis Z (`rotation_distance` 8 ou 2) | ⚠️ 8 pour les vis Ender d'origine (Marlin utilisait Z400) ; vis Duender à confirmer |
| Rs des pilotes A4988 (pour la Vref) | ⚠️ à confirmer |
| Modèle exact de la carte MKS | ❓ |

## 3. Étapes clés réalisées

1. **Accès SSH par clé depuis Windows.** Deux pièges : en PowerShell, `<user>` (avec chevrons) est une erreur de syntaxe, et la commande `type … | ssh` ajoute un `\r` à la clé. Le script `scripts/windows-copier-cle.ps1` règle les deux.
2. **Découverte : Debian roule sur l'eMMC** (`SLD64G`), pas sur la microSD (`SD32G`, qui contient un 2ᵉ Debian non utilisé). On garde l'eMMC : plus rapide et plus endurante.
3. **Script 01** (préparation) : paquets, gcc-avr/avrdude, gcc-arm, groupe `dialout`, hostname `duender`, journal en RAM, veille désactivée, clone de KIAUH.
4. **KIAUH** : Klipper (1 instance), Moonraker, Mainsail avec mainsail-config.
5. **Script 02** : MCU hôte Linux compilé et installé comme service.
6. **Carte Ender sans bootloader.** Le flash par USB a échoué. En écoutant le port, on a vu que la carte démarrait directement Marlin 1.0.0 (Creality, 2018), sans bootloader.
7. **Programmation ISP avec un Arduino Uno (ArduinoISP)** grâce au nouveau script `03b-isp-bootloader.sh` :
   - premier câblage tourné de 180° (signature 0x000000), puis corrigé ;
   - les lectures de flash décrochaient ; elles ont fonctionné après avoir **retiré la carte SD et l'écran** de la carte Ender ;
   - sauvegarde : la flash était **déjà vide** (Marlin effacé, probablement pendant le mauvais câblage) ;
   - gravure d'**Optiboot** (MightyCore, ATmega1284P, 16 MHz, 115200 bauds, UART0, version B7), `hfuse` 0xdc → 0xde, 922 octets vérifiés.
8. **Script 03** : Klipper flashé sur la carte Ender **à 115200 bauds** par Optiboot.
9. **Script 04** : config Duender déployée (sauvegarde de l'ancien `printer.cfg`). Klipper est « Ready ».
10. **Script 05** (nouveau) : réparation du démarrage UEFI. La NVRAM n'avait aucune entrée « debian », et le firmware tombait dans le shell EFI.

## 4. Données techniques à retenir

- **Port de la carte Ender** : `/dev/serial/by-path/pci-0000:00:14.0-usb-0:4.3:1.0-port0`. Ne pas changer la carte de port USB.
- **Puces CH340 sans numéro de série** (carte Ender et Uno clone) : toujours les identifier par `by-path` (port physique), jamais par `by-id`.
- **Fusibles de l'ATmega1284P** après la gravure : lfuse 0xd6, hfuse 0xde (boot 1 Ko, JTAG désactivé), efuse 0xfd.
- **Phase 1** : `kinematics: none`, 3 `manual_stepper`, chauffes PD4/PD5 forcées à OFF, distance de test plafonnée à ±20 mm (aucune fin de course).

---

