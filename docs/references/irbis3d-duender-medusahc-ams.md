# Référence — Irbis3D : Duender, MedusaHC et AMS maison

> Sources consultées le 2026-12-27. MedusaHC est en bêta et change souvent : revérifier la version avant d'imprimer, d'acheter ou d'installer.
> Ce rapport résume des sources externes. **Il ne contient aucune décision** : celles-ci restent dans [decisions.md](../decisions.md).

**Légende** : 📄 affirmé par l'auteur (Irbis3D), non testé ici · 🔧 déduction pour notre machine · ❓ à confirmer

## 1. L'essentiel

| | MedusaHC | AMS maison |
|---|---|---|
| Principe | Change le hotend complet (chauffe, thermistance, ventilateur) ; l'extrudeur reste sur le chariot | 4 filaments vers une seule buse |
| Moteurs de filament | 1 seul, partagé par tous les outils | 4 moteurs d'appoint + l'extrudeur principal |
| Durée d'un changement | ❓ non trouvée | 📄 environ 1 min |
| Filament purgé | ❓ quantité non trouvée ; 🔧 moins en principe, chaque filament ayant sa buse | 📄 environ 95 mm par changement |
| Fichiers publics | STL, STEP, config Klipper, profils OrcaSlicer | Aucun trouvé dans les dépôts Duender et MedusaHC |
| État | 📄 Bêta : Core v0.3.0, matériel V0.2 | 📄 Prototype (janvier 2025), pas assez stable sans surveillance |

**Piste suggérée (non décidée)** : finir la V1 avec un seul hotend, puis essayer MedusaHC V-Front avec 2 outils. L'auteur déconseille de reproduire son AMS à ce stade et renvoie aux projets établis.

## 2. Duender

CoreXY fait à partir de deux Ender-3, par Sergei Irbenek (Irbis3D). Licence GPL v2.0.

| Version | Accélération annoncée 📄 | Remarque de l'auteur |
|---|---|---|
| **MGN9H** | environ 18K | La plus optimale selon ses essais ; c'est notre choix (D-001) |
| MGN12H | environ 15K | Fiable, un peu moins performante |
| Roues V-slot | environ 12K | Temporaire ; pas encore entièrement testée |

- Ces valeurs supposent un assemblage rigide, sans jeu ni point dur.
- Les versions actuelles utilisent des **goupilles M3** plutôt que des vis pour les poulies folles (idlers). L'auteur dit que cela élimine la dérive des courroies.
- Le dépôt contient aussi des pièces AWD (4 moteurs XY), des boîtiers Manta M5P et RPi + SKR E3 mini, et des supports d'écran.
- Les premières vidéos ne correspondent plus aux fichiers actuels.

## 3. MedusaHC

Changeur de hotend pour Klipper, conçu d'abord comme ajout au Duender. Licence GPL v3.

### 3.1 Dispositions

| | V-Front | V-Back |
|---|---|---|
| Bases d'outils | Devant la zone d'impression | Derrière, près des moteurs XY |
| Outils montrés dans le STEP | 5 | 4 |
| Changement à la cinématique | Aucun autre | Axe X à retourner : supports inversés, rail de l'autre côté, courroies derrière le profilé |
| Avantage | Plus de place, adaptation plus facile | Courroie plus courte vers les bases (meilleure répétabilité), avant dégagé |
| Point à surveiller | Encombre l'avant | Dents de courroie à enlever au serrage ; axe Z et lit peut-être à avancer |

- Les supports fournis visent des rails **MGN9H en X et Y**. En MGN12H, il faut rehausser le système.
- V-Front se monte de deux façons : adaptateurs collés sur les supports avant standard, ou supports avant de GN500 avec ouverture pour le profilé.
- La config et le profil OrcaSlicer fournis sont prévus pour **4 outils**, T0 à T3.

### 3.2 Électronique

**Par hotend** : 1 sortie de chauffe (MOSFET), 1 entrée de thermistance, 1 ventilateur (réglable ou 24 V constant), 1 endstop sur la base.

**Pour la tête** : 1 moteur d'extrudeur, ventilateur(s) de pièce, 1 endstop, 1 capteur de calibration (BTT Eddy en CAN chez l'auteur), 1 servo.

| Nombre de hotends | Chauffes | Thermistances | Ventilateurs de hotend | Endstops (bases + tête) |
|---|---|---|---|---|
| 2 🔧 | 2 | 2 | 2 | 3 |
| 4 | 4 | 4 | 4 | 5 |

- Carte de l'auteur : BTT Manta M8P avec CB2. Octopus Pro et Kraken offrent des capacités semblables. On peut aussi ajouter des cartes au même hôte.
- Servo : 5 V stable sous charge ; sinon, convertisseur 24 V → 5 V.
- Thermistances de l'exemple : `ATC Semitec 104GT-2`.

**Alimentation de 350 W** 📄 : suffisante pour 2 hotends, limite pour 3 (bloc de qualité), insuffisante pour 4. L'auteur utilise un bloc pour le lit et un autre pour tout le reste.

### 3.3 Mécanique

- Pièces fonctionnelles imprimées en **ABS, remplissage de 98 %**. Les surfaces de contact peuvent demander un ponçage.
- Aimants collés : vérifier la polarité avant.
- Deux goupilles M3 × 30 mm obligatoires en bas ; deux M3 × 20 mm facultatives en haut. Elles doivent être bien droites et coulisser sans jeu.
- Le ressort de levier du kit Sherpa Mini ne convient pas ; le remplacement n'est pas spécifié ❓.
- Corps de hotend fournis : type **Bambu** et type **TZ**.

### 3.4 Logiciel

- Version recommandée : contrôleur Python (`medusahc.py`). L'ancienne version en macros est figée dans la branche `legacy-macros`.
- Fichiers : `MHC_config.cfg` (matériel), `MHC_variables.cfg` (positions, vitesses), `MHC_macros.cfg` (commandes).
- `TEACH_DOCK` mesure la position X/Y d'une base en plaçant la tête à la main.
- L'installateur ne modifie pas `printer.cfg` et ne redémarre pas Klipper.
- `MHC_config.cfg` contient déjà `[extruder]` : retirer tout doublon. Une macro `_HOME_REQUEST` ou `HOME_REQUEST` est requise.
- Les broches de l'exemple sont celles d'une Manta M8P V2.0 : **ne pas les copier telles quelles**.

| Module facultatif | Rôle |
|---|---|
| MedusaHC-Calibrate | Décalages entre outils : `CALIBRATE_XYZ_TOUCH` (contact), `CALIBRATE_Z_EDDY` (Z seul), `CALIBRATE_XYZ_EDDY` (Eddy Tap + EddySeek) |
| MedusaHC-Control | Panneau de contrôle expérimental |
| MedusaHC-Installer | Installation depuis un terminal |
| MedusaHC-Mainsail | Mainsail expérimental avec onglet intégré |

### 3.5 Limites connues 📄

- `START_PRINT` chauffe tous les hotends utilisés dès le départ.
- Une reprise après un échec peut laisser un défaut ou un léger décalage de couche.
- La calibration par caméra n'est pas prise en charge.

## 4. AMS maison

Source : sous-titres de la [vidéo du 2025-01-03](https://www.youtube.com/watch?v=s264WtPAhXw). Les temps ouvrent la vidéo au bon endroit.

| Sujet | À retenir | Temps |
|---|---|---|
| Avis de l'auteur | Le multicolore à une buse gaspille temps et filament ; les supports solubles le justifient mieux | [2:13](https://www.youtube.com/watch?v=s264WtPAhXw&t=133s) |
| Carte | Une vieille carte devient un MCU Klipper de plus ; la carte 8 bits d'Ender-3 convient | [3:08](https://www.youtube.com/watch?v=s264WtPAhXw&t=188s) |
| Alimentation | Même bloc de 350 W que l'imprimante | [4:01](https://www.youtube.com/watch?v=s264WtPAhXw&t=241s) |
| Mécanique | 4 moteurs d'Ender-3, engrenages d'origine, adaptateur 4 vers 1 | [4:21](https://www.youtube.com/watch?v=s264WtPAhXw&t=261s) |
| Échec sans lame | Les bouts de filament finissaient par bloquer l'extrudeur | [5:14](https://www.youtube.com/watch?v=s264WtPAhXw&t=314s) |
| Coupe | Lame près du hotend, actionnée contre une butée du cadre ; courant moteur augmenté pendant la coupe | [6:00](https://www.youtube.com/watch?v=s264WtPAhXw&t=360s) |
| Hotend | Bambu P1P ; son ventilateur d'origine est en 5 V, donc convertisseur ou 2510 en 24 V | [6:58](https://www.youtube.com/watch?v=s264WtPAhXw&t=418s) |
| Capteurs | 1 endstop d'Ender-3 par filament, avant la jonction | [8:10](https://www.youtube.com/watch?v=s264WtPAhXw&t=490s) |
| Klipper | 4 `extruder_stepper` (C0 à C3), synchronisés un à la fois ; endstops déclarés comme capteurs de fin de filament | [9:38](https://www.youtube.com/watch?v=s264WtPAhXw&t=578s) |
| Performance | Environ 1 min et 95 mm par changement | [14:06](https://www.youtube.com/watch?v=s264WtPAhXw&t=846s) |
| À régler | Capteur près de la tête et tampon (buffer) contre l'emmêlement des bobines | [14:53](https://www.youtube.com/watch?v=s264WtPAhXw&t=893s) |

**Séquence d'un changement** : couper → retirer jusqu'au capteur → vérifier que la voie est libre → charger le nouveau filament → purger. L'imprimante se met en pause si un capteur reste actif.

## 5. Ce que ça implique pour notre machine

| Sujet | Notre situation | Conséquence 🔧 |
|---|---|---|
| Rails XY | MGN9H (D-001) | Correspond aux supports MedusaHC fournis |
| Extrudeur | Sherpa Mini (D-004) | MedusaHC s'inspire du Sherpa Mini ; pièces réutilisables ❓ |
| Carte `zboard` | 3 moteurs Z, seule la prise E est libre (D-009) | Ne suffit ni à l'AMS (4 moteurs) ni à MedusaHC ; autre carte nécessaire |
| ENABLE partagé | La prise E partage PD6 avec z1 et z2 (C-01) | Éviter d'y brancher un moteur de filament |
| Carte `main` | MKS, modèle inconnu (Q-06) | L'identifier et compter ses ports avant tout achat |
| Alimentation | Deux blocs, lit séparé (D-018, à valider) | Même répartition que l'auteur ; puissance à lire sur les étiquettes (Q-09) |
| Axe Z | 3 rails MGN9H et 3 vis (D-014) | Diffère du Duender standard ; dégagement à vérifier |
| Chambre | Environ 65 °C, arrière fermé (D-006, D-016) | V-Back semble moins adapté ; tenue des aimants, colles et servo à vérifier |
| Chauffes | OFF tant que la carte #23 n'est pas réglée | Aucun essai de hotend avant |

### À vérifier avant de choisir MedusaHC

1. Modèle et ports de la carte MKS.
2. Dégagement des bases V-Front dans SolidWorks, avec notre Z et la chambre.
3. Course X/Y réelle et surface d'impression restante.
4. Modèle exact de notre hotend : compatible Bambu ou TZ ?
5. Type de sonde BTT Eddy (USB ou CAN).
6. Coût des pièces d'après la BOM.

## 6. Sources

| Source | Consultation |
|---|---|
| [Projets Irbis3D](https://irbis3d.xyz/projects.html) | Lue |
| [Pièces recommandées](https://irbis3d.xyz/parts.html) | Parcourue en partie (78 pièces) |
| [Vidéo AMS](https://www.youtube.com/watch?v=s264WtPAhXw) | Sous-titres lus en entier, images non visionnées |
| [Chaîne YouTube](https://www.youtube.com/@Irbis3D/videos) | Liste des vidéos seulement |
| [Dépôt Duender](https://github.com/Irbis3D/Duender) | README lu ; liste des fichiers en partie |
| [Dépôt MedusaHC](https://github.com/Irbis3D/MedusaHC) | README, changelog, installation et config lus en partie |
| [MedusaHC-Calibrate](https://github.com/Irbis3D/MedusaHC-Calibrate) | Début du README |
| [MedusaHC-Control](https://github.com/Irbis3D/MedusaHC-Control), [Installer](https://github.com/Irbis3D/MedusaHC-Installer), [Mainsail](https://github.com/Irbis3D/MedusaHC-Mainsail) | Descriptions seulement |
| [BOM MedusaHC](https://docs.google.com/spreadsheets/d/1xkOzb10DBJzalW4n1tYroh-m_ZFsTQipC1BpUh5ZMWY/edit?gid=1290815756#gid=1290815756) | **Non lue** |
| [Manuel MedusaHC](https://drive.google.com/file/d/1KkSGdeQZzl4gnCMKlBloHfCNIlD4JwAP/view), [manuel Duender](https://drive.google.com/file/d/1r_e_1Pna0u54sdXipSJhN7h276Pe2rJI/view) | **Non lus** (en cours de rédaction selon l'auteur) |

**Vidéos à voir ensuite** : [MedusaHC partie 1, principe](https://www.youtube.com/watch?v=hpV5Z1TnGdY) · [MedusaHC partie 2, matériel](https://www.youtube.com/watch?v=F2OpeA6CTm0) · [Duender partie 1](https://youtu.be/zOplNhr5SfA) · [Duender partie 2](https://youtu.be/TUS3gvFQUAM)
