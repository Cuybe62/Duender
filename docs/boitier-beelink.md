# Boîtier du Beelink BT4 sur rail DIN

Sortir la carte mère du boîtier d'origine et la monter dans un boîtier imprimé, sur rail DIN TS35. PETG pour le prototype, ASA si la zone est chaude. Décision D-011.

## Connu

- Boîtier d'origine : 120 × 120 × 22 mm (4.72 × 4.72 × 0.87 po) (source : CNX Software).
- SoC Atom x5-Z8500 : 17 × 17 mm (Intel ARK), utilisé comme étalon sur la photo.
- Ports selon la photo de démontage (carte AZW BT4 V1.0), **à confirmer** : arrière = audio, RJ45, HDMI, VGA, prise CC, bouton ; gauche = 2 × USB 3.0 ; droite = 2 × USB 3.0 + microSD.
- Dissipateur avec micro-ventilateur ; carte Wi-Fi Intel 3165 avec câbles d'antenne.
- Dimensions de la carte mère non publiées : largeur ≈ 108 mm (photo), profondeur non mesurée.

## Trous de la carte — ESTIMÉS sur photo, ±1 mm

Origine = coin avant-gauche ; X vers la droite, Y vers l'arrière (ports). À vérifier avec un gabarit 1:1 et un pied à coulisse.

| Trou | X (mm) | Y (mm) | Rôle probable |
|---|---|---|---|
| Hs | 3.6 | 3.6 | fixation carte |
| Hf | 34.2 | 3.2 | ? |
| Hg | 67.7 | 4.1 | ? |
| Hh | 96.6 | 14.6 | fixation carte |
| Hb | 12.7 | 36.0 | dissipateur |
| Hc | 83.6 | 37.4 | dissipateur |
| Ha | 51.9 | 82.6 | dissipateur |
| Hd | 93.6 | 97.6 | fixation carte |
| He | 5.1 | 99.7 | fixation carte |

Centre du SoC ≈ (50.6, 57.8). Diamètre des trous et vis d'origine : non mesurés.

## Conception

1. **Plateau** : carte sur bossages avec inserts filetés.
2. **Couvercle** : évents vis-à-vis du ventilateur, 4 × M3 dans le plateau.
3. **Clip DIN** séparé, 2 × M3 au dos du plateau. Crochet fixe en haut, loquet coulissant en bas.

- Montage vertical, ports vers le bas (effet cheminée).
- Clip : ouverture 35.3 mm, rainure 1.3 mm derrière la lèvre, prise 1.5 à 2 mm, course du loquet ≈ 3 mm, largeur ≈ 20 mm. Lame PETG ou ressort de stylo : à décider au test.
- Lame : longue et mince, congé à la racine, imprimée à plat, en périmètres.

**Rail TS35** : largeur 35, épaisseur 1, chapeau 27 hors tout, lèvres de 4, hauteur 7.5 hors tout, longueur 350 mm. Fentes 4 × 12 mm au pas de 20 mm (à confirmer).

**Inserts à chaud (heat-set inserts)** — valider les diamètres avec une plaque de test (±0.1 mm).

| Filet | Ø trou | Ø insert | Longueur | Ø bossage min. |
|---|---|---|---|---|
| M2 | 3.2 | 3.5 | 3 à 5 | 5.0 |
| M2.5 | 3.7 | 4.0 | 3.5 à 6 | 5.5 |
| M3 | 4.0 | 4.6 | 4 à 6 | 6.5 |

Profondeur du trou = insert + 1 mm. Au moins 3 périmètres. Trou de passage M3 : 3.4 mm.

## À faire

- [ ] Imprimer le gabarit 1:1, vérifier 2 ou 3 entraxes (Hs–Hh, He–Hd, Hs–He), mesurer les trous et les vis.
- [ ] Mesurer profondeur, épaisseur, composant le plus haut, ports, ventilateur.
- [ ] Imprimer et tester un clip seul sur le rail.
- [ ] Imprimer la plaque de test des inserts.
- [ ] Modèle SolidWorks paramétrique (variables globales `H1_X`, `H1_Y`…).

Pièces : `cad/DuenderMG/Custom/electronics/`.
