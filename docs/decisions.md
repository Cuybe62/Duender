# Décisions de conception

Une décision = une section `## D-xxx — titre`. Les numéros ne sont jamais réutilisés. Une décision remplacée **reste ici** avec `Statut : Remplacée par D-xxx` : on garde le pourquoi des choix passés.

Statuts : `En vigueur` · `À valider` · `Reportée` · `Remplacée par D-xxx`

## D-001 — Rails MGN9H en X et Y

- **Statut** : En vigueur
- **Date** : avant septembre 2026
- **Pourquoi** : remplace la conversion V-slot bon marché envisagée au départ. Raison exacte à compléter (rigidité, usure, précision?).
- **Cartes** : #26

## D-002 — Axe Z à 3 moteurs indépendants, tiges d'acier lisses de 12 mm

- **Statut** : En vigueur pour les 3 moteurs indépendants ; guidage par tiges lisses de 12 mm : Remplacée par D-014
- **Date** : avant septembre 2026
- **Pourquoi** : trois moteurs permettent le nivellement automatique (`Z_TILT_ADJUST`) ; les tiges de 12 mm sont le guidage économique retenu.
- **Cartes** : #4, #5, #7, #22

## D-003 — Klipper, sonde BTT Eddy, accéléromètre ADXL345

- **Statut** : En vigueur
- **Date** : avant septembre 2026
- **Pourquoi** : Klipper gère plusieurs cartes à la fois ; l'Eddy sert au nivellement et au maillage du plateau, l'ADXL345 à l'Input Shaping.
- **Cartes** : #6, #10, #22

## D-004 — Extrudeur Sherpa Mini et hotend haut débit

- **Statut** : En vigueur
- **Date** : avant septembre 2026
- **Pourquoi** : à compléter. Modèle exact du hotend à confirmer.
- **Cartes** : #25

## D-005 — PETG pour prototyper, ASA/ABS pour les pièces critiques

- **Statut** : En vigueur
- **Date** : avant septembre 2026
- **Pourquoi** : le PETG est simple à imprimer pour valider une forme ; l'ASA/ABS tient mieux dans une chambre à 65 °C.
- **Cartes** : #25

## D-006 — Chambre à environ 65 °C avec coupure thermique indépendante

- **Statut** : En vigueur
- **Date** : avant septembre 2026
- **Pourquoi** : la coupure ne doit pas dépendre de Klipper, pour rester efficace si le logiciel plante. L'électronique est hors de la chambre chaude.
- **Cartes** : #12, #13, #23, #24

## D-007 — Hôte : Beelink BT4, Debian 13 sur l'eMMC interne

- **Statut** : En vigueur (vérifié sur la machine)
- **Date** : 2026-11-27
- **Pourquoi** : l'eMMC est plus rapide et plus endurante que la microSD prévue au départ.
- **Cartes** : #6

## D-008 — Le Beelink est le `[mcu]` principal, chaque carte USB est un MCU nommé

- **Statut** : En vigueur (Klipper « Ready » avec 2 MCU)
- **Date** : 2026-11-27
- **Pourquoi** : on ajoute ou on retire une carte sans renommer les broches des autres.
- **Cartes** : #6, #7

## D-009 — Carte Ender-3 V1 (`zboard`) dédiée surtout aux 3 moteurs Z

- **Statut** : En vigueur (config prête, moteurs pas encore testés)
- **Date** : 2026-11-27
- **Pourquoi** : réutilise une carte déjà en main plutôt que d'acheter une carte à 7 ou 8 pilotes (drivers).
- **Cartes** : #7

## D-010 — Cartes sans numéro de série identifiées par leur port USB (`by-path`)

- **Statut** : En vigueur
- **Date** : 2026-11-27
- **Pourquoi** : la puce CH340 de l'Ender n'a pas de numéro de série ; deux cartes auraient le même nom `by-id`. Conséquence : ne pas changer la carte de port.
- **Cartes** : #6, #7

## D-011 — Boîtier du Beelink : 3 pièces imprimées sur rail DIN TS35

- **Statut** : En vigueur (trous de la carte mère estimés à ±1 mm, à mesurer)
- **Date** : 2026-11-17
- **Pourquoi** : plateau, couvercle et clip séparés, donc réparables un à la fois. Détails : [boitier-beelink.md](boitier-beelink.md).
- **Cartes** : #24

## D-012 — Mesure de position en boucle fermée

- **Statut** : Reportée
- **Date** : 2026-11-06
- **Pourquoi** : recommandation de Claude de la garder en R&D : une 2e courroie de mesure ajouterait une erreur du même ordre que celle recherchée (0,01 à 0,1 mm). La feuille de route la classe aussi hors V1.
- **Cartes** : #11

## D-013 — Les cartes sont des issues GitHub, les décisions et fichiers sont dans Git

- **Statut** : En vigueur
- **Date** : 2026-12-26
- **Pourquoi** : une seule source, lisible et modifiable par Olivier, par le clavardage Claude et par Claude Code. Les 28 issues existantes sont conservées telles quelles.
- **Cartes** : #28

## D-014 — Axe Z guidé par 3 rails MGN9H, sans tige lisse

- **Statut** : En vigueur (remplace seulement le guidage par tiges lisses de 12 mm de D-002)
- **Date** : 2026-12-26
- **Pourquoi** : Olivier a déjà 6 rails MGN9H, donc 3 pour X/Y et 3 pour Z. Les vis T8 déplacent le plateau, les rails le guident. Rails de 300 mm et chariots MGN9H (longs) confirmés par Olivier. À concevoir : attache des chariots au plateau.
- **Cartes** : #5

## D-015 — Plancher : deux profilés d'Ender-3 et pièces en PETG, sans acrylique

- **Statut** : En vigueur (profilés installés ; six plaques en PETG modélisées, à valider : [stl/plancher](../stl/plancher/README.md))
- **Date** : 2026-12-27
- **Pourquoi** : la feuille d'acrylique prévue sous le plateau demandait une découpe trop précise.
- **Cartes** : #12

## D-016 — Arrière fermé en acrylique, électronique derrière sur rails DIN

- **Statut** : À valider (principe demandé par Olivier ; montage, espace de 30 mm et deux rails proposés par Claude)
- **Date** : 2026-12-27
- **Pourquoi** : fermer la chambre et garder l'électronique à l'extérieur (D-006). La feuille de 305 × 305 mm est montée sans découpe, par-dessus les équerres du bas. Détails : [stl/arriere](../stl/arriere/README.md).
- **Cartes** : #12, #24

## D-017 — Base surélevée : deux alimentations d'Ender-3 et un tiroir sous l'imprimante

- **Statut** : À valider (disposition, structure en PETG, pieds réglables et coussinets choisis par Olivier ; détails proposés par Claude)
- **Date** : 2026-12-27
- **Pourquoi** : libérer les rails DIN de l'arrière et ranger les outils d'entretien, sans changer les pièces installées. Les pieds blancs sont remplacés par des pieds réglables. Détails : [stl/base](../stl/base/README.md).
- **Cartes** : à créer

## D-018 — Un seul câble secteur ; le Beelink alimenté par une des deux alimentations 24 V

- **Statut** : À valider (un seul câble et Beelink sur une des deux alimentations demandés par Olivier ; répartition, convertisseur et protections proposés par Claude ; rien n'est câblé)
- **Date** : 2026-12-27
- **Pourquoi** : brancher et faire fonctionner toute l'imprimante avec un seul câble au mur. Le 120 V se sépare vers les deux alimentations de D-017.
- **Répartition proposée** : `PSU24` pour les cartes, les moteurs, la buse et le Beelink (12 V, par un convertisseur 24 V → 12 V fixe, par exemple Mean Well DDR-60G-12) ; `PSU24B` pour le lit chauffant seul. Les V+ ne sont jamais reliés ensemble.
- **Conséquence** : l'interrupteur coupe aussi le Beelink, donc éteindre Debian avant.
- **Solution de rechange** : multiprise certifiée dans la base, avec les blocs d'origine.
- **Détails** : [connexions.md](connexions.md), P-04 à P-10 et C-11 à C-13.
- **Cartes** : à créer
