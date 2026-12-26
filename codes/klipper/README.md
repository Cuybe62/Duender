# Duender — Klipper sur Beelink BT4 (multi-cartes)

> **Dans ce dépôt**, ce dossier s'appelle `codes/klipper/` ; sur le Beelink il reste `~/duender-klipper`. Pour l'envoyer, depuis la racine du dépôt :
> `scp -r codes/klipper/. oli@duender.local:~/duender-klipper/`
>
> **Correction** : Debian roule sur l'**eMMC interne**, pas sur la microSD (choix final, décision D-007). Les passages « microSD » ci-dessous sont gardés comme historique.
>
> Les scripts `windows-*.ps1` visent `duender.local`. Si ce nom ne répond pas : `$env:DUENDER_HOTE = "<IP du Beelink>"` avant de les lancer.

Objectif : un Beelink BT4 (Intel Atom x5-Z8500) qui roule Klipper sur Debian minimal depuis la carte microSD, avec une config **modulaire** qui accepte plusieurs cartes de contrôle (Ender-3 V1, MKS, …). Première étape : la carte Ender-3 V1 pilote les **3 moteurs Z indépendants**.

## Architecture

```
            Beelink BT4 (Debian, microSD)
  ┌────────────────────────────────────────────┐
  │ Klipper (hôte) + Moonraker + Mainsail       │
  │ [mcu]        = klipper-mcu (processus Linux)│
  └──────┬──────────────────────┬──────────────┘
         │ USB (CH340)          │ USB (futur)
  [mcu zboard]                [mcu main]
  Ender-3 V1 (ATmega1284P)    MKS (STM32) : X, Y, extrudeur, chauffes
  → z0 (prise Z)
  → z1 (prise X)
  → z2 (prise Y)
  → prise E libre
```

**Pourquoi le Beelink comme `[mcu]` principal ?** Klipper exige une section `[mcu]`. Si on la donne à la carte Ender aujourd'hui, il faudra renommer toutes ses broches le jour où la MKS devient la carte principale. Avec le Beelink comme MCU principal, chaque carte a un nom fixe (`zboard:`, `main:`) : on branche/débranche une carte en touchant **un seul fichier**.

| Composant (FR / EN) | Fonction |
|---|---|
| Ordinateur hôte (*host*) — Beelink BT4 | Calcule les trajectoires, interface web |
| Microcontrôleur (*MCU*) — carte Ender-3 V1 v1.1.x | Génère les impulsions STEP/DIR des 3 moteurs Z |
| Pilote de moteur pas à pas (*stepper driver*) A4988 | Soudé sur la carte, 16 micropas fixes, courant réglé par potentiomètre (Vref) |
| Moteur pas à pas (*stepper motor*) NEMA 17 | Un par vis Z |
| Vis trapézoïdale (*lead screw*) T8 | Transforme la rotation en translation (8 mm/tour sur l'Ender stock) |

## Structure

```
duender-klipper/
├── README.md
├── scripts/
│   ├── 01-preparer-beelink.sh      # paquets, groupes, hostname, SD
│   ├── 02-installer-mcu-host.sh    # [mcu] = Beelink
│   ├── 03-flasher-ender3-melzi.sh  # Klipper sur la carte Ender
│   └── 04-deployer-config.sh       # copie la config + port USB
├── firmware/                       # .config menuconfig (créés au 1er lancement)
└── config/
    ├── printer.cfg                 # point d'entrée : que des [include]
    └── duender/
        ├── 00-host.cfg
        ├── boards/
        │   ├── ender3-melzi-z.cfg
        │   └── mks-main.cfg.example
        ├── modules/
        │   ├── z-test-manual.cfg           # phase 1
        │   └── z-axis-3moteurs.cfg.example # phase 2 (z_tilt + Eddy)
        └── macros/
            └── z-test.cfg
```

---

## 1. Installer Debian sur la microSD du BT4

**Sur ton poste Arch :**

1. Télécharge l'ISO *netinst* amd64 de Debian 13 (debian.org → « Télécharger »).
2. Écris-la sur une **clé USB** (pas la microSD — la SD sera la *cible*) :
   ```bash
   lsblk                                   # repère la clé, ex. /dev/sdX
   sudo dd if=debian-13.*-amd64-netinst.iso of=/dev/sdX bs=4M status=progress oflag=sync
   ```

**Sur le Beelink :**

3. Insère la microSD + la clé, démarre en tapant le menu de démarrage (souvent **F7**, BIOS avec **Suppr** — *à confirmer sur ton BT4*). Démarre sur la clé.
4. Installation : « Install » (texte). À la sélection des logiciels, coche **seulement** « serveur SSH » et « utilitaires usuels du système » (pas d'environnement de bureau).
5. **Partitionnement — attention :** le BT4 a un eMMC interne **et** la microSD. Choisis le disque par sa **taille** : en général `mmcblk0` = eMMC (64 Go), `mmcblk1` = microSD. Ne formate pas le mauvais.
6. Laisse le mot de passe root **vide** → ton utilisateur reçoit `sudo` automatiquement.
7. Au redémarrage, mets la microSD en premier dans l'ordre de démarrage du BIOS.

> Si la clé ne démarre pas du tout : certains Atom Cherry Trail ont un UEFI 32 bits. Essaie alors l'ISO **multi-arch** (amd64-i386) de Debian. *Supposé — à vérifier sur ton BT4.*

## 2. Préparer le système et installer Klipper

**Sur ton poste**, copie le dossier vers le Beelink (remplace l'IP) :
```bash
scp -r duender-klipper olivier@192.168.x.x:~/
ssh olivier@192.168.x.x
```

**Sur le Beelink (SSH) :**
```bash
cd ~/duender-klipper
./scripts/01-preparer-beelink.sh duender
exit                     # reconnecte-toi pour le groupe dialout
ssh olivier@duender.local
~/kiauh/kiauh.sh         # Install → 1 Klipper (1 instance) → 2 Moonraker → 3 Mainsail
```

## 3. MCU hôte (Beelink = `[mcu]`)

```bash
./scripts/02-installer-mcu-host.sh
```
Menuconfig : *Micro-controller Architecture* → **Linux process**, `Q`, `Y`. La config est sauvegardée dans `firmware/linux-host.config` pour les prochaines mises à jour.

## 4. Flasher la carte Ender-3 V1

Vérifie d'abord la carte : la puce doit être une **ATmega1284P** (carte « V1.1.x »). Si c'est une V4.2.x (STM32), arrête ici — les broches et la méthode de flash sont différentes (et celle-là se flashe par carte SD).

1. Branche la carte en USB au Beelink, PSU 24 V branché.
2. Repère son port :
   ```bash
   ./scripts/03-flasher-ender3-melzi.sh          # liste /dev/serial/by-path/
   ```
3. Flashe :
   ```bash
   ./scripts/03-flasher-ender3-melzi.sh /dev/serial/by-path/pci-0000:00:14.0-usb-0:2:1.0-port0
   ```
   Menuconfig : **Atmega AVR** → **atmega1284p** → **16 MHz**, le reste par défaut.

**Pourquoi `by-path` et pas `by-id` ?** La puce USB des cartes Ender V1 (CH340) n'a pas de numéro de série : deux cartes Ender auraient le même nom `by-id`. `by-path` est lié au port USB physique → **identifie tes ports USB avec une étiquette** et ne change pas la carte de port.

**Pourquoi pas par carte SD ?** Les cartes 8 bits Melzi n'ont pas de bootloader SD. Les cartes MKS 32 bits, elles, se flashent par SD (voir `mks-main.cfg.example`).

## 5. Si le flash échoue (pas de bootloader)

Beaucoup de cartes Ender-3 V1 sortent d'usine sans bootloader. Solution : programmer la puce par son connecteur **ISP 6 broches** (*In-System Programming*).

| Outil | Coût approx. | Où |
|---|---|---|
| Arduino Uno (clone) + sketch *ArduinoISP* | ~15–20 $ | Amazon.ca, Addison Électronique, Digi-Key |
| Programmeur USBasp | ~8–12 $ | Amazon.ca, AliExpress |

**Vérifié sur la carte de Duender (2026-11-27)** : aucun bootloader — Marlin 1.0.0 (Creality, 2018) démarre immédiatement après le reset.

Méthode retenue : Arduino Uno en ArduinoISP + `scripts/03b-isp-bootloader.sh` (sur le Beelink) :

1. **Poste Windows/Arch**, IDE Arduino : *Fichier → Exemples → 11.ArduinoISP → ArduinoISP*, téléverser sur l'Uno.
2. Câbler l'Uno au connecteur ISP de la carte Ender (carte **sans** USB ni 24 V) : D13→SCK, D12→MISO, D11→MOSI, D10→RESET, 5V→VCC, GND→GND. Repérer la broche 1 (MISO) du connecteur sur la carte.
3. Brancher l'Uno au Beelink, puis :
   ```bash
   ./scripts/03b-isp-bootloader.sh verifier    /dev/ttyACM0   # signature + fusibles
   ./scripts/03b-isp-bootloader.sh sauvegarder /dev/ttyACM0   # copie de Marlin
   ./scripts/03b-isp-bootloader.sh graver      /dev/ttyACM0 firmware/optiboot-1284p-16MHz-115200.hex
   ```
4. Rebrancher la carte Ender en USB (même port) et relancer le script 03 (il essaie 57600 puis 115200 bauds — Optiboot = 115200).

Alternative, flasher Klipper directement sans bootloader :
```bash
avrdude -p atmega1284p -c stk500v1 -b 19200 -P /dev/ttyACM0 -U flash:w:out/klipper.elf.hex:i
```
Cette 2e méthode efface le bootloader : chaque mise à jour Klipper demandera l'ISP. **Graver un bootloader une fois est plus pratique à long terme.** *(Procédure détaillée : `docs/Bootloaders.md` du dépôt Klipper.)*

## 6. Déployer la config et tester les moteurs Z

```bash
./scripts/04-deployer-config.sh /dev/serial/by-path/<même-port-qu'au-flash>
```
Ouvre **http://duender.local**. Klipper doit afficher « Ready ».

### Câblage phase 1

| Moteur | Prise sur la carte Ender |
|---|---|
| z0 | Z |
| z1 | X |
| z2 | Y |
| (libre) | E |

### Tests (console Mainsail)

```
Z_TEST MOTEUR=z0 DIST=2 VITESSE=3
Z_TEST MOTEUR=z1 DIST=2 VITESSE=3
Z_TEST MOTEUR=z2 DIST=2 VITESSE=3
Z_TEST_TOUS DIST=5 VITESSE=3
Z_OFF
```

- Moteurs **hors de la machine** ou vis désaccouplées pour les premiers essais : aucune fin de course n'est configurée. Garde la main sur l'interrupteur du PSU.
- **Mauvais sens** → ajoute/enlève le `!` devant `dir_pin` du moteur dans `modules/z-test-manual.cfg`.
- **Moteur qui grogne ou saute des pas** → courant trop faible ou trop fort : ajuster la Vref du pilote A4988 au multimètre. *La résistance de mesure (Rs) de ta carte est à confirmer avant de calculer : I_max = Vref / (8 × Rs).*

### Calcul de `rotation_distance`

Vis T8 de l'Ender stock : **pas de 8 mm** (4 filets × 2 mm) → `rotation_distance: 8`
Résolution : (200 pas/tour × 16 micropas) / 8 mm = **400 pas/mm** (0,0025 mm/pas, ≈ 0.0001 po).
Si tes vis Duender ont un pas de 2 mm : `rotation_distance: 2` (1600 pas/mm). **À confirmer selon tes vis.**

---

## Ajouter une carte plus tard

1. Copier `boards/mks-main.cfg.example` → `boards/mks-main.cfg`, remplir les broches depuis le fichier Klipper du modèle exact (préfixe `main:`).
2. Décommenter l'`[include]` dans `printer.cfg`.
3. Passer en **phase 2** : activer `z-axis-3moteurs.cfg`, retirer les deux fichiers de test, `kinematics: corexy`.

Une 2e carte Ender (ex. extrudeur ou outil MedusaHC) = copier `ender3-melzi-z.cfg` sous un autre nom de MCU (`[mcu tool0]`) sur un **autre port USB**.

## État : vérifié vs à confirmer

| Élément | Statut |
|---|---|
| Broches carte Ender-3 V1 (ATmega1284P) | ✅ Vérifié — `printer-creality-ender3-2018.cfg` officiel |
| Commande avrdude 57600 bauds (bootloader Melzi) | ✅ Indiquée par Klipper ; 115200 en repli (Optiboot) |
| Partage de la broche ENABLE PD6 entre X/Y/E | ✅ Câblage de la carte ; Klipper gère les enable partagés |
| MCU hôte Linux sur x86 comme `[mcu]` principal | ✅ Vérifié 2026-11-27 — `mcu` (linux) + `zboard` (atmega1284p) configurés, Klipper « ready » |
| Bootloader carte Ender | ✅ Aucun d'origine ; Optiboot gravé par ISP (hfuse 0xde), Klipper flashé à 115200 |
| Disque système | ✅ Debian 13 sur l'**eMMC** (choix final), microSD non utilisée |
| UEFI 64 bits du BT4 | ✅ Vérifié (Debian amd64 démarre) |
| Pas des vis Z de Duender | ⚠️ À confirmer |
| Rs des pilotes A4988 (calcul de Vref) | ⚠️ À confirmer |
| Modèle exact de la carte MKS | ❓ Inconnu |
