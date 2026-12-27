# DUENDER — Plan des connexions

> Fichier vivant : à mettre à jour **à chaque composant ajouté, déplacé ou retiré**.
> Emplacement dans le dépôt : `docs/connexions.md`
> Dernière mise à jour : 2026-12-27 — Phase 1 (carte Ender-3 = 3 moteurs Z, configurés, pas encore testés) ; alimentation par un seul câble secteur prévue (D-018), pas encore câblée

**Légende de vérification**

| Symbole | Sens |
|---|---|
| ✅ | Vérifié sur la machine (Klipper « Ready », mesure, test) |
| 📘 | Tiré d'une référence fiable (config Klipper officielle `printer-creality-ender3-2018.cfg`, fiche technique), pas encore vérifié physiquement |
| ⚠️ | Supposé — à confirmer |
| ❓ | Inconnu |

---

## 1. Schéma d'ensemble

Conventions du schéma :

- `==>` trait épais = **alimentation (power)** · `-->` trait plein = **USB / signal / moteur configuré** · `-.->` pointillé = **futur**
- Couleur violet = 120 V CA · rouge = 24 V · orange = 12 V · jaune = 5 V / USB · gris = libre · contour pointillé = futur

> Pourquoi des types de flèches plutôt que `linkStyle` ? `linkStyle` vise les liens par **numéro d'ordre** : ajouter une ligne au milieu décale toutes les couleurs. Les types de flèches restent corrects quand on édite.

```mermaid
flowchart LR
    PSU24["PSU 24 V<br/>(modèle et puissance ⚠️)"]:::alim24
    PSUBL["Bloc d'alim du Beelink, 12 V<br/>(actuel, remplacé par CONV12)"]:::alim12

    SECTEUR["Prise murale 120 V<br/>(un seul câble)"]:::secteur
    ENTREE["Entrée secteur (futur)<br/>IEC C14, interrupteur, fusible"]:::secteur
    PSU24B["PSU24B 24 V (futur)<br/>réservé au lit chauffant"]:::alim24
    CONV12["CONV12 (futur)<br/>convertisseur 24 V → 12 V"]:::alim12
    LIT["Lit chauffant (futur)<br/>commande ❓"]:::futur

    subgraph BEELINK["Beelink BT4 — hôte Klipper / Moonraker / Mainsail"]
        direction TB
        BL_PWR["Entrée alim 12 V"]:::alim12
        HOST["mcu (linux)<br/>klipper-mcu<br/>/tmp/klipper_host_mcu"]
        HUB["Hub USB interne « 4 »"]
        USB_ZB["Port USB-? (étiquette ⚠️)<br/>by-path …usb-0:4.3"]
        USB_MAIN["Port USB-? (futur)"]:::futur
        USB_AUX["Port USB-? (futur)"]:::futur
    end

    subgraph ZBOARD["zboard — Ender-3 V1 (ATmega1284P, CH340)"]
        direction TB
        ZB_USB["USB (CH340)<br/>250000 bauds"]
        ZB_PWR["Bornier 24 V"]:::alim24
        ZB_REG["Régulateur 5 V<br/>(logique)"]:::alim5
        ZB_Z["Prise Z — A4988"]
        ZB_X["Prise X — A4988"]
        ZB_Y["Prise Y — A4988"]
        ZB_E["Prise E — A4988<br/>LIBRE"]:::libre
        ZB_IO["Fins de course, thermistances,<br/>ventilateur PB4 — LIBRES<br/>Chauffes PD4/PD5 forcées OFF"]:::libre
    end

    M0(("z0<br/>NEMA 17")):::moteur
    M1(("z1<br/>NEMA 17")):::moteur
    M2(("z2<br/>NEMA 17")):::moteur

    MAIN["main — carte MKS STM32<br/>(modèle ❓)"]:::futur
    AUX0["aux0 — Arduino<br/>(rôle ❓)"]:::futur
    PROBE["Sonde BTT Eddy<br/>(phase 2, branchement ❓)"]:::futur
    COREXY["Moteurs A/B CoreXY, extrudeur,<br/>chauffes, ventilateurs, DEL"]:::futur

    PSUBL ==>|P-02| BL_PWR
    PSU24 ==>|P-01 24 V| ZB_PWR
    ZB_PWR ==> ZB_REG

    HOST --- HUB
    HUB --- USB_ZB
    USB_ZB -->|U-01 USB| ZB_USB

    ZB_Z -->|M-01| M0
    ZB_X -->|M-02| M1
    ZB_Y -->|M-03| M2

    SECTEUR -.->|P-04 120 V| ENTREE
    ENTREE -.->|P-05 120 V| PSU24
    ENTREE -.->|P-06 120 V| PSU24B
    PSU24 -.->|P-08 24 V, fusible| CONV12
    CONV12 -.->|P-09 12 V| BL_PWR
    PSU24B -.->|P-10 24 V| LIT

    PSU24 -.->|P-03 ⚠️| MAIN
    USB_MAIN -.->|U-02| MAIN
    USB_AUX -.->|U-03| AUX0
    MAIN -.-> COREXY
    MAIN -.-> PROBE

    classDef alim24 fill:#ffd6d6,stroke:#c00000,color:#000
    classDef alim12 fill:#ffe2c2,stroke:#c86400,color:#000
    classDef secteur fill:#eadcff,stroke:#6a2fb5,color:#000
    classDef alim5 fill:#fff4c2,stroke:#b38f00,color:#000
    classDef libre fill:#eeeeee,stroke:#888888,color:#444
    classDef moteur fill:#dbe9ff,stroke:#1f4e9c,color:#000
    classDef futur stroke-dasharray:5 5,fill:#ffffff,stroke:#777777,color:#555
```

**Masse commune (GND)** : toutes les cartes USB partagent la masse du Beelink par le câble USB. Voir conflit C-04 (§7) dès qu'une 2ᵉ alimentation entre en jeu.

---

## 2. Tableau maître des connexions

Une ligne = un fil, un câble ou une liaison. Les fichiers `.cfg` sont relatifs à `codes/klipper/config/duender/` dans ce dépôt. Le script `04-deployer-config.sh` les copie sous les mêmes noms dans `~/printer_data/config/duender/` sur le Beelink.

| ID | De (appareil:prise/broche) | Vers (appareil:prise/broche) | Type | Tension | Nom dans Klipper | Fichier .cfg | État | Vérif. |
|---|---|---|---|---|---|---|---|---|
| P-01 | PSU24:V+ / V− | zboard:bornier alim | Alim 2 fils | 24 V CC | — | — | En service | ⚠️ (câblage Ender d'origine supposé) |
| P-02 | Bloc d'alim Beelink | Beelink:entrée CC | Alim | 12 V CC | — | — | En service, remplacé par P-09 plus tard | 12 V confirmé par Olivier ; ampères et polarité ⚠️ |
| U-01 | Beelink:USB-? (by-path `…usb-0:4.3:1.0-port0`) | zboard:USB (mini-USB ⚠️) | USB | 5 V (VBUS) | `[mcu zboard]` serial by-path | `boards/ender3-melzi-z.cfg` | En service | ✅ (Klipper Ready) ; étiquette du port physique ⚠️ |
| M-01 | zboard:prise Z | moteur z0 | Moteur 4 fils (2 bobines) | 24 V (haché par A4988) | `zboard:PB3` STEP · `zboard:PB2` DIR · `!zboard:PA5` EN | `modules/z-test-manual.cfg` | Configuré, test à faire | 📘 broches ; ⚠️ quel moteur est sur quelle vis |
| M-02 | zboard:prise X | moteur z1 | Moteur 4 fils | 24 V (haché) | `zboard:PD7` STEP · `!zboard:PC5` DIR · `!zboard:PD6` EN (partagé) | `modules/z-test-manual.cfg` | Configuré, test à faire | 📘 broches ; ⚠️ sens réel |
| M-03 | zboard:prise Y | moteur z2 | Moteur 4 fils | 24 V (haché) | `zboard:PC6` STEP · `!zboard:PC7` DIR · `!zboard:PD6` EN (partagé) | `modules/z-test-manual.cfg` | Configuré, test à faire | 📘 broches ; ⚠️ sens réel |
| M-04 | zboard:prise E | — | Moteur 4 fils | 24 V (haché) | `zboard:PB1` STEP · `!zboard:PB0` DIR · `!zboard:PD6` EN (partagé) | — | **Libre** | 📘 |
| P-03 | PSU24 (ou 2ᵉ PSU ⚠️) | main:entrée alim | Alim | 24 V ⚠️ | — | — | Futur | ❓ |
| P-04 | Prise murale | ENTREE (IEC C14, interrupteur, fusible) | Câble secteur 3 fils | 120 V CA | — | — | Futur | ⚠️ calibre du câble et du fusible (C-11) |
| P-05 | ENTREE | PSU24:L / N / PE | Secteur 3 fils | 120 V CA | — | — | Futur | ⚠️ |
| P-06 | ENTREE | PSU24B:L / N / PE | Secteur 3 fils | 120 V CA | — | — | Futur | ⚠️ |
| P-07 | ENTREE:PE | cadre en aluminium | Mise à la terre (PE) | — | — | — | Futur | ⚠️ continuité à mesurer |
| P-08 | PSU24:V+ (fusible 3 A temporisé) / V− | CONV12:Vin+ / Vin− | Alim 2 fils | 24 V CC | — | — | Futur | ⚠️ |
| P-09 | CONV12:Vout+ / Vout− | Beelink:entrée CC | Alim 2 fils, fiche ⚠️ | 12 V CC | — | — | Futur | ⚠️ polarité de la fiche (Q-14) |
| P-10 | PSU24B:V+ / V− | lit chauffant (commande ❓) | Alim | 24 V ⚠️ | — | — | Futur, OFF tant que #23 n'est pas réglée | ❓ |
| U-02 | Beelink:USB-? | main:USB | USB | 5 V | `[mcu main]` (by-id si STM32 avec n° de série) | `boards/mks-main.cfg` (gabarit : `mks-main.cfg.example`) | Futur | ❓ |
| U-03 | Beelink:USB-? | aux0:USB | USB | 5 V | `[mcu aux0]` si firmware Klipper | `boards/aux0.cfg` (à créer) | Futur | ❓ |
| T-01 | Uno ISP:D13 / D12 / D11 / D10 / 5V / GND | zboard:ISP 3 SCK / 1 MISO / 4 MOSI / 5 RESET / 2 VCC / 6 GND | Signal (outil temporaire) | 5 V | — | — (`scripts/03b-isp-bootloader.sh`) | **Débranché** (outil) | ✅ (Optiboot gravé) |

> **Pourquoi le `!` sur DIR et ENABLE ?** Les A4988 s'activent sur ENABLE **bas** → `!` inverse la logique. Le `!` sur DIR de z1/z2 vient de la config Klipper de référence (même câblage que X/Y Ender) ; le sens réel de chaque vis se valide au `Z_TEST` (⚠️).

> **Phase 2** : M-01 à M-03 passeront de `modules/z-test-manual.cfg` à `modules/z-axis-3moteurs.cfg` (gabarit `.example` déjà prêt). Mêmes broches, mais `[stepper_z]`, `[stepper_z1]` et `[stepper_z2]` remplacent les `[manual_stepper]`.

---

## 3. Occupation par carte

### 3.1 zboard — Ender-3 V1 (ATmega1284P, 16 MHz, CH340)

**Prises moteur (pilotes A4988 soudés, 16 micropas fixes, courant par potentiomètre)**

| Prise | STEP | DIR | ENABLE | Assigné à | ID fil | État |
|---|---|---|---|---|---|---|
| Z | PB3 | PB2 | PA5 (propre) | moteur z0 | M-01 | Configuré, test à faire |
| X | PD7 | PC5 | PD6 (**partagé**) | moteur z1 | M-02 | Configuré, test à faire |
| Y | PC6 | PC7 | PD6 (**partagé**) | moteur z2 | M-03 | Configuré, test à faire |
| E | PB1 | PB0 | PD6 (**partagé**) | — | M-04 | **Libre** |

**Autres broches**

| Fonction (FR / EN) | Broche | Branché | État | Remarque | Vérif. |
|---|---|---|---|---|---|
| Fin de course X (endstop) | PC2 | — | Libre | pull-up `^` ; JTAG doit être désactivé (hfuse 0xde ✅) | 📘 |
| Fin de course Y (endstop) | PC3 | — | Libre | idem | 📘 |
| Fin de course Z (endstop) | PC4 | — | Libre | idem ; candidat pour une fin de course Z de secours | 📘 |
| Chauffe buse (hotend heater) | PD5 | rien | **Forcée OFF** | `static_digital_output` — sécurité | ✅ (config Ready) |
| Chauffe lit (bed heater) | PD4 | rien | **Forcée OFF** | `static_digital_output` — sécurité | ✅ (config Ready) |
| Thermistance buse (thermistor) | PA7 | — | Libre | entrée analogique, pull-up 4,7 kΩ sur la carte ⚠️ | 📘 |
| Thermistance lit | PA6 | — | Libre | idem | 📘 |
| Ventilateur (fan) | PB4 | — | Libre | sortie MOSFET ; PB4 = aussi SS du SPI (OK en sortie) | 📘 |
| UART0 RX/TX | PD0 / PD1 | lien CH340 → USB | **Réservé** | ne jamais réaffecter | ✅ |
| SPI MOSI/MISO/SCK | PB5 / PB6 / PB7 | lecteur SD + ISP | Réservé | ce sont aussi les broches ISP | 📘 |
| Connecteur ISP 6 broches | 1 MISO · 2 VCC · 3 SCK · 4 MOSI · 5 RESET · 6 GND | rien (T-01 au besoin) | Réservé outil | retirer **SD et écran** pendant l'ISP ✅ | ✅ |
| Écran + encodeur (EXP, LCD12864) | PA1, PA3, PC1, PC0, PD2, PD3 ⚠️ | **écran débranché** ⚠️ | Libre si l'écran reste débranché | broches tirées de la config Klipper de référence, à confirmer ; PD2/PD3 = aussi UART1 | 📘 ⚠️ |
| Lecteur microSD | SPI + CS ❓ | carte SD retirée | Libre | retirée pour l'ISP | ✅ retirée |

**Fusibles (fuses)** après gravure : lfuse 0xd6 · hfuse 0xde (boot 1 Ko, JTAG désactivé) · efuse 0xfd ✅

### 3.2 mcu (linux) — Beelink

| Ressource | Utilisation | État |
|---|---|---|
| `/tmp/klipper_host_mcu` | `[mcu]` principal (`00-host.cfg`), service `klipper-mcu` actif au démarrage | ✅ |
| GPIO / I²C / SPI exposés par Linux | aucune (le BT4 n'a pas de GPIO accessibles, à confirmer ❓) | — |

### 3.3 main — carte MKS (futur)

Modèle ❓ → ce tableau se remplit quand le modèle est identifié (gabarit au §6).

### 3.4 aux0, aux1… — Arduinos (futur)

Rôle ❓ (firmware Klipper ou firmware propre ?). Gabarit au §6.

---

## 4. Ports USB du Beelink

| Étiquette physique | Emplacement sur le boîtier | Chemin `by-path` | Carte branchée | MCU Klipper | Vérif. |
|---|---|---|---|---|---|
| USB-? | ❓ | `/dev/serial/by-path/pci-0000:00:14.0-usb-0:4.3:1.0-port0` | Ender-3 V1 | `zboard` | ✅ chemin ; ⚠️ port physique |
| USB-? | ❓ | ❓ | — | (réservé `main`) | — |
| USB-? | ❓ | ❓ | — | (réservé `aux0`) | — |

> `usb-0:4.3` = port 4 du contrôleur racine, puis port 3 d'un **hub interne**. Le nombre de ports et leur ordre sur le BT4 sont ❓.

**Procédure pour remplir ce tableau** (sur le Beelink, en SSH, une carte CH340 à la main) :

```bash
# 1. Surveiller les branchements
udevadm monitor --udev --subsystem-match=tty
# 2. Brancher la carte dans UN port, noter le chemin affiché, débrancher, port suivant…
# 3. Vue d'ensemble de l'arbre USB (hubs et ports)
lsusb -t
ls -l /dev/serial/by-path/
```

Puis coller une étiquette **USB-1, USB-2…** sur le boîtier à côté de chaque port et reporter le chemin ici. ⚠️ Rappel : ne jamais changer la carte Ender de port — son `serial:` dans `boards/ender3-melzi-z.cfg` dépend du port physique.

> Dans `duender-klipper`, ce `serial:` contient volontairement `REMPLACER_PAR_LE_PORT_ZBOARD` : le script 04 y inscrit le vrai port **sur le Beelink**, à chaque déploiement.

---

## 5. Conventions de nommage

### 5.1 MCU

| Nom | Carte | Identification |
|---|---|---|
| `mcu` | Beelink (klipper-mcu) | `/tmp/klipper_host_mcu` — **ne bouge jamais** |
| `zboard` | Ender-3 V1 dédiée Z | `by-path` (CH340 sans n° de série) |
| `main` | MKS STM32 (cinématique CoreXY, extrudeur…) | `by-id` si la puce USB a un n° de série, sinon `by-path` |
| `aux0`, `aux1`… | Arduinos, cartes d'appoint | `by-path` pour les clones CH340 |
| `<rôle>board` | carte dédiée à une fonction (ex. `ledboard`) | au choix, si la fonction est unique |

### 5.2 Identifiants de fils (IDs)

Format **`<type>-<nn>`**, numéros jamais réutilisés (un fil retiré garde son ID, marqué « Retiré »).

| Préfixe | Type | Exemple |
|---|---|---|
| `P-` | Alimentation (power) | P-01 PSU → zboard |
| `U-` | Câble USB | U-01 Beelink → zboard |
| `M-` | Moteur pas à pas (stepper) 4 fils | M-01 zboard:Z → z0 |
| `S-` | Signal (fin de course, sonde, thermistance) | S-01 |
| `H-` | Chauffe (heater) | H-01 |
| `F-` | Ventilateur (fan) | F-01 |
| `L-` | DEL (LED) | L-01 |
| `T-` | Outil temporaire (programmation, test) | T-01 ISP |

Étiqueter **les deux bouts** de chaque fil (gaine thermorétractable ou étiquette drapeau) avec l'ID.

### 5.3 Ports et prises

- Ports USB du Beelink : `USB-1`, `USB-2`, … (étiquette collée sur le boîtier).
- Prises d'une carte : `<mcu>:<nom imprimé sur la carte>` → `zboard:Z`, `zboard:X`.
- Broches dans Klipper : toujours **préfixées par le MCU** → `zboard:PB3` (jamais une broche nue, sinon Klipper l'attribue au `[mcu]` principal).

### 5.4 Couleurs de fils (pour les nouveaux fils)

| Couleur | Usage |
|---|---|
| Rouge | +24 V |
| Orange | +12 V (si présent) |
| Jaune | +5 V |
| Noir | GND / 0 V |
| Bleu | Signaux numériques (fins de course, sonde) |
| Blanc / gris | Signaux analogiques (thermistances) |
| Vert | Données (I²C SDA, UART TX…) |

⚠️ Ce tableau vaut pour la **basse tension seulement**. Côté 120 V (usage nord-américain) : noir = phase (L), blanc = neutre (N), vert = terre (PE). Un fil noir n'est donc pas toujours un GND : garder les deux réseaux séparés et étiquetés.

Fils de moteur : ne pas se fier aux couleurs (elles varient entre moteurs Creality). Identifier les **paires de bobines** au multimètre (continuité entre les 2 fils d'une même bobine) et noter A+ A− B+ B−. ⚠️

### 5.5 Fichiers de configuration

| Fichier | Contient | Existe aujourd'hui |
|---|---|---|
| `printer.cfg` | des `[include]` et `[printer]` (+ bloc SAVE_CONFIG au besoin) | oui |
| `duender/00-host.cfg` | `[mcu]` principal = le Beelink | oui |
| `duender/boards/<carte>.cfg` | `[mcu <nom>]` + `serial:` + sécurités de la carte — **une carte = un fichier** | `ender3-melzi-z.cfg`, `mks-main.cfg.example` |
| `duender/modules/<fonction>.cfg` | ce qui est branché : moteurs, sondes, ventilos… (référence les broches `<mcu>:Pxx`) | `z-test-manual.cfg`, `z-axis-3moteurs.cfg.example` |
| `duender/macros/<nom>.cfg` | macros G-code (`Z_TEST`, `Z_TEST_TOUS`, `Z_OFF`…) | `z-test.cfg` |

> Le fichier porte le nom de la **carte** (`ender3-melzi-z.cfg`), et le MCU porte le nom du **rôle** (`zboard`). On peut donc remplacer la carte physique sans renommer les broches dans les modules.

> 💡 Évolution proposée (optionnelle) : un bloc `[board_pins zboard]` avec `mcu: zboard` et des alias (`Z0_STEP=PB3`, `Z1_STEP=PD7`…) dans `boards/ender3-melzi-z.cfg`. Les modules écriraient `zboard:Z0_STEP` : si un moteur change de prise, on ne modifie qu'un fichier.

---

## 6. Procédure « ajouter un composant » (5 étapes)

1. **Choisir la broche** dans le tableau d'occupation (§3) : vérifier qu'elle est « Libre », qu'elle a la bonne capacité (MOSFET pour une charge, entrée analogique pour une thermistance, pull-up pour une fin de course) et qu'elle ne touche pas une broche réservée (UART, ISP, JTAG).
2. **Câbler et étiqueter** : nouvel ID au §2 (préfixe du §5.2), couleurs du §5.4, ID aux deux bouts. Vérifier l'alimentation (tension, courant, masse commune — §7).
3. **Configurer** :
   - nouvelle carte → créer `duender/boards/<carte>.cfg` + ajouter son `[include]` dans `printer.cfg` (+ ligne au §4) ;
   - nouveau composant → l'ajouter dans `duender/modules/<fonction>.cfg` (créer le fichier + son `[include]` s'il n'existe pas).
4. **Tester** : `FIRMWARE_RESTART`, vérifier « Ready », puis un test minimal (`QUERY_ENDSTOPS`, `STEPPER_BUZZ`, lecture de température, `SET_PIN`…).
5. **Documenter** : mettre à jour §1 (schéma), §2, §3, §8 et le journal (§9) ; passer la colonne « Vérif. » à ✅ seulement après le test ; commit `docs: connexions — ajout <composant>`.

**Gabarit de tableau pour une nouvelle carte (à copier au §3)**

```markdown
### 3.x <mcu> — <modèle> (<microcontrôleur>, <puce USB>)
| Prise / broche | Fonction | Branché | ID fil | État | Vérif. |
|---|---|---|---|---|---|
| | | | | | |
```

---

## 7. Conflits et points de vigilance

| # | Sujet | Détail | Conséquence / action | Vérif. |
|---|---|---|---|---|
| C-01 | **ENABLE partagé PD6** (prises X, Y, E) | z1, z2 et la prise E s'activent/désactivent ensemble ; z0 a son propre ENABLE (PA5). Klipper accepte un `enable_pin` partagé (config « Ready » ✅). | Impossible de couper z1 seul. **Si on branche autre chose que du Z sur la prise E**, ce moteur sera alimenté/coupé en même temps que le Z. → réserver E à un usage lié au Z (4ᵉ vis) ou à un moteur qui tolère ce couplage. | ✅ / ⚠️ |
| C-02 | Chute du plateau moteurs coupés | Une vis T8 à **pas de 8 mm** (4 filets) n'est généralement **pas autobloquante** : le plateau peut descendre quand les moteurs sont désactivés (`M84`, fin d'impression). | Vérifier au premier essai ; prévoir de ne pas désactiver le Z en fin d'impression, ou des vis à pas de 2 mm. | ⚠️ |
| C-03 | Alimentation 5 V par l'USB | Selon la carte, le 5 V de l'USB peut alimenter partiellement le microcontrôleur quand le PSU 24 V est éteint → Klipper voit `zboard` vivant mais les moteurs ne bougent pas. | Vérifier : PSU éteint + USB branché, la DEL de la carte s'allume-t-elle ? | ❓ |
| C-04 | **Masse commune** entre cartes alimentées séparément | Toutes les cartes sont reliées au GND du Beelink par l'USB. Si `main` a son propre PSU, le courant de retour peut passer par les blindages USB (boucle de masse → déconnexions « Lost communication »). | Une seule PSU 24 V pour toutes les cartes de puissance, ou relier les V− des PSU en un **point étoile** unique. Ne jamais relier les V+ ensemble. Ne jamais compter sur l'USB comme masse de puissance. | ⚠️ (futur) |
| C-05 | Capacité du PSU 24 V | 3 NEMA 17 à ~0,8–1 A ⚠️ ≈ 2–3 A max sur le 24 V en phase 1 : aucun souci avec le PSU Ender d'origine (≈ 15 A ⚠️). Ça change quand le lit chauffant et la carte `main` s'ajoutent. | Refaire le bilan à l'ajout du lit chauffant. D-018 prévoit le lit sur PSU24B ; le Beelink ajoute moins de 1,5 A ⚠️ (estimé) sur PSU24. | ⚠️ |
| C-06 | Hub USB interne « 4.3 » | Le chemin `by-path` dépend de toute la chaîne de hubs. | Ne jamais intercaler un hub externe devant `zboard` sans relancer le script 04 avec le nouveau port. | ✅ chemin |
| C-07 | SD et écran de la carte Ender | Ils bloquaient les lectures ISP (partage du bus SPI). | Les retirer avant toute reprogrammation ISP. S'ils sont rebranchés, leurs broches ne sont plus libres (§3.1). | ✅ |
| C-08 | Fins de course PC2–PC4 et DIR de z1 (PC5) | PC2 à PC5 sont aussi les broches du JTAG. | Fonctionnent seulement parce que hfuse = 0xde (JTAG désactivé). Ne pas regraver un hfuse avec JTAG actif. | ✅ fusible |
| C-09 | Chauffes PD4/PD5 | Pas de thermistance surveillée en phase 1. | Rester en `static_digital_output` OFF tant qu'aucune chauffe n'est branchée avec `[heater_*]` + thermistance. | ✅ |
| C-10 | Aucune fin de course en phase 1 | Les macros `Z_TEST` limitent la distance à ±20 mm, mais rien n'arrête un moteur en butée. | Premiers essais avec les vis désaccouplées, la main sur l'interrupteur du PSU. | ✅ (macros lues) |
| C-11 | Un seul câble secteur pour les deux PSU | Estimation : 2 × 360 W ⚠️ en sortie, rendement ≈ 85 % ⚠️ → ≈ 850 W, soit ≈ 7 A sous 120 V, plus ≈ 0,5 A pour le Beelink. Limite continue d'un circuit de 15 A : 12 A (80 %). | Câble et fils communs : 14 AWG idéalement, 16 AWG minimum. Fusible 10 A temporisé sur la phase. PE non interrompue. Sélecteurs des PSU sur 115 V. Refaire le calcul avec les étiquettes (Q-09). | ⚠️ (calculé) |
| C-12 | Le Beelink dépend de PSU24 (D-018) | L'interrupteur coupe aussi l'hôte : risque de corrompre le système de fichiers. Vaut aussi pour l'arrêt d'urgence de C-10. | Arrêt normal : *Host → Shutdown* dans Mainsail, puis l'interrupteur. Chercher *Restore on AC Power Loss* dans le BIOS (disponibilité ❓). | ⚠️ (futur) |
| C-13 | 24 V envoyé au Beelink | Un convertisseur mal réglé, une polarité inversée ou un branchement direct peut griller le Beelink. | Convertisseur à sortie **fixe** 12 V. Mesurer la tension et la polarité **à la fiche** avant de brancher. | ⚠️ (futur) |

---

## 8. À CONFIRMER

| # | Élément | Comment le confirmer | Impact |
|---|---|---|---|
| Q-01 | **Rs des A4988** (résistances de détection) | Lire le marquage CMS à côté de chaque A4988 : `R100` = 0,1 Ω, `R200` = 0,2 Ω. | Calcul de la Vref (voir calcul ci-dessous) |
| Q-02 | **Courant nominal des moteurs Z** | Étiquette du moteur (modèle 42-40, 42-34…) | Vref |
| Q-03 | **Pas des vis Z** (lead) | Compter les filets au bout de la vis (4 départs × 2 mm = 8 mm) ou mesurer la course sur un tour. | `rotation_distance` : 8 (vis Ender d'origine, cohérent avec Marlin Z400 : 200 × 16 / 400 = 8 ✅) ou 2 |
| Q-04 | **Port USB physique** de `zboard` | Procédure du §4 | Étiquetage, §4 |
| Q-05 | Nombre et emplacement des ports USB du BT4 | Inspection + `lsusb -t` | §4 |
| Q-06 | **Modèle exact de la carte MKS** | Sérigraphie de la carte, puce STM32 (F103, F407…) | `boards/mks-main.cfg`, §3.3 |
| Q-07 | **Rôle des Arduinos** (Klipper ou firmware propre) | Décision de conception | `boards/aux*.cfg` ou lien série/Moonraker |
| Q-08 | Branchement de la sonde BTT Eddy (USB direct ou sur `main`) | Version de la sonde | Nouveau MCU ou broches sur `main` |
| Q-09 | Modèle et ampères des **deux** PSU 24 V (tension du bloc du Beelink : 12 V, confirmée par Olivier le 2026-12-27) | Étiquettes | P-01, P-05, P-06, C-05, C-11 |
| Q-10 | Écran Ender rebranché ou non ; broches EXP exactes | Inspection | §3.1 |
| Q-11 | Retour d'alimentation par l'USB (C-03) | Test PSU éteint | Diagnostic |
| Q-12 | Correspondance moteur ↔ vis (z0/z1/z2 = avant-gauche, arrière, etc.) | `Z_TEST` moteur par moteur | Phase 2 `[z_tilt]` (positions des vis) |
| ~~Q-13~~ | ~~Noms exacts des fichiers `.cfg`~~ | **Résolu 2026-12-23** : lus dans `duender-klipper/config/` et dans le script 04 | §2 et §5.5 corrigés |
| Q-14 | Ampères, polarité et diamètre de la fiche du bloc du Beelink | Étiquette, pied à coulisse, multimètre | P-09, choix de CONV12 |
| Q-15 | Lit chauffant : tension, puissance, commande (carte `main`, MOSFET ou relais) | Étiquette, mesure de résistance, décision | P-10, C-05, C-11 |

**Calcul de la Vref (A4988)** — formule de la fiche technique Allegro :

$$I_{max} = \frac{V_{ref}}{8 \times R_s} \quad\Longrightarrow\quad V_{ref} = 8 \times R_s \times I_{max}$$

| Rs | Courant visé (exemple) | Vref |
|---|---|---|
| 0,1 Ω | 0,8 A | 8 × 0,1 × 0,8 = **0,64 V** |
| 0,2 Ω | 0,8 A | 8 × 0,2 × 0,8 = **1,28 V** |

Le 0,8 A est un exemple ⚠️ : viser ~70–80 % du courant nominal du moteur (Q-02) pour limiter la chauffe. Mesurer entre le curseur du potentiomètre et GND, carte sous 24 V, avec un tournevis isolé (céramique ou plastique).

---

## 9. Journal des modifications

| Date | Changement |
|---|---|
| 2026-11-27 | Création : Phase 1, `mcu` (linux) + `zboard` (3 moteurs Z), outil ISP, conventions. |
| 2026-12-23 | Noms de fichiers `.cfg` alignés sur `duender-klipper` (`zboard.cfg` → `ender3-melzi-z.cfg`, `z.cfg` → `z-test-manual.cfg`, `main.cfg` → `mks-main.cfg`). Moteurs Z passés de « En service » à « Configuré, test à faire ». C-08 précisé (PC5 = DIR de z1), C-10 ajouté, Q-13 résolu. |
| 2026-12-26 | Versé dans le dépôt (`docs/connexions.md`) ; la config Klipper est maintenant dans `codes/klipper/` (ancien dossier local `duender-klipper`). Aucun changement de câblage. |
| 2026-12-27 | Alimentation par un seul câble secteur prévue (D-018) : P-04 à P-10, C-11 à C-13, Q-14 et Q-15 ajoutés. Tension du Beelink confirmée à 12 V (P-02, Q-09). Couleurs du 120 V précisées (§5.4). **Aucun câblage fait.** |
