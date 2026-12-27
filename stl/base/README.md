# Base surélevée : 2 alimentations, tiroir et pieds réglables

Modèle : `cad/DuenderMG/Custom/Base/base.SLDASM` (même origine que `Duender.SLDASM`). Assemblage complet : `base.step`.

**État** : modélisé ; collisions, 68 vis, accès de la clé, entrée des alimentations et course du tiroir vérifiés dans le CAD. Pas encore imprimé ni mesuré. La solidité n'a pas été calculée.

```
Vue de face (hauteur ajoutée : 97 à 105 mm)
+=============== IMPRIMANTE ===============+
| [ alim 1 ]  |  [ alim 2 ]  |   TIROIR    |  68 mm
+--[pied]----------------------------[pied]+  29 à 37 mm
```

Seuls les pieds blancs sont à enlever. La base se visse dans les rainures du dessous des profilés 4040.

## À imprimer (32 pièces, toutes de moins de 170 mm)

| Pièce | Qté | Orientation |
|---|---|---|
| mur-lateral | 4 | face extérieure sur le plateau |
| longeron-a, longeron-b | 2 + 2 | debout, semelle large en bas |
| eclisse | 2 | à plat, lamages en bas |
| grille-avant-gauche, grille-avant-centre | 1 + 1 | face extérieure sur le plateau |
| grille-arriere-gauche, grille-arriere-centre | 1 + 1 | face extérieure sur le plateau |
| panneau-arriere-tiroir | 1 | face extérieure sur le plateau |
| fond-cablage | 2 | à plat |
| tiroir-avant, tiroir-arriere | 1 + 1 | fond sur le plateau |
| tiroir-facade | 1 | dos plat sur le plateau |
| socle-pied | 4 | plaque sur le plateau, filet vers le haut (petits lamages en pont) |
| pied-reglable | 4 | disque sur le plateau |
| coussinet-tpu | 4 | **TPU**, fond plein sur le plateau |

Tout le reste est en PETG. Volume plein : environ 1,6 L (2,1 kg à 100 %), donc nettement moins avec un remplissage partiel.

## Visserie (seulement celle en main)

| Usage | Vis | Qté |
|---|---|---|
| Murs et longerons sous les profilés | M5 × 8 + écrou marteau M5 | 12 |
| Grilles et panneau arrière | M3 × 8 dans le PETG | 17 |
| Éclisses | M3 × 8 dans le PETG | 16 |
| Socles des pieds | M3 × 8 dans le PETG | 8 |
| Fonds de câblage | M3 × 8 dans le PETG | 8 |
| Tiroir | M3 × 8 dans le PETG | 7 |

Total : **12 M5 × 8 et 56 M3 × 8**. Avec l'arrière : 36 M5 et 66 M3.

## Pieds

Filet imprimé de 30 mm au pas de 3 mm : un tour = 3 mm. Course utile : 8 mm (ne pas dépasser, il doit rester 7 mm de filet engagé). Le coussinet s'emboîte sur le disque de 46 mm : cavité de 45,1 mm (2 % d'étirement) et lèvre de 42 mm. Valeurs de départ à valider avec un essai.

## Ordre de montage

1. Assembler les longerons avec les éclisses.
2. Imprimante hors tension, enlever les pieds blancs. Visser les murs et les longerons sous les profilés (clé hexagonale en L).
3. Fixer les socles, visser les pieds et emboîter les coussinets.
4. Glisser l'alimentation de gauche par l'avant, puis celle du centre par l'arrière.
5. Glisser les fonds de câblage par l'arrière et les visser avec une petite clé en L, puis poser les grilles.
6. Assembler le tiroir et le glisser.

## Sécurité

- Les borniers des alimentations portent le 120 V. Garder leur couvercle d'origine ; les grilles et les fonds ne sont pas une protection électrique certifiée.
- Relier la mise à la terre (PE) des deux alimentations et du cadre en aluminium.
- Ne pas mettre les deux sorties 24 V en parallèle. Voir C-04 dans `docs/connexions.md` pour la masse commune.
- Le tiroir n'a pas de verrou : les vibrations pourraient l'ouvrir un peu. Une paroi pleine le sépare des alimentations.

## À mesurer avant d'imprimer

- [ ] Alimentations : 215 × 115 × 50 mm est **supposé** (seule l'épaisseur d'environ 50 mm vient d'Olivier). Maximum : 117 mm de large, 51 mm d'épais ; longueur de 205 à 223 mm avec la butée réglable.
- [ ] Position de la prise secteur, de l'interrupteur et du ventilateur de chaque alimentation.
- [ ] Rien ne dépasse de plus de 5 mm sous les profilés, à part les pieds : câbles des moteurs Z, vis, profilés ajoutés.
- [ ] Imprimer un socle, un pied et un coussinet d'abord pour essayer le filet et l'emboîtement.
