# Arrière fermé et rails DIN

Modèle : `cad/DuenderMG/Custom/Arriere/arriere.SLDASM` (même origine que `Duender.SLDASM`). Assemblage complet : `arriere.step`.

**État** : modélisé ; collisions, passage des vis et accès de la clé vérifiés dans le CAD. Pas encore imprimé ni mesuré sur la vraie machine.

## Coupe horizontale (vue de dessus, un côté)

```
 chambre │ montant │ PETG │ acrylique │        espace 30 mm        │ rail DIN │ électronique
         │  2040   │ 7 mm │   3 mm    │ câbles, air                │  7.5 mm  │
 Z :   -310      -330   -337        -340                         -370      -377.5
```

L'acrylique de 305 × 305 mm n'est pas découpé : il passe par-dessus les équerres du bas (Y = 80) et sous la traverse arrière (Y = 380). Ses côtés entrent dans la rainure des cadres latéraux.

## À imprimer (14 pièces)

| Pièce | Qté | Boîte (mm) | Orientation, sans support |
|---|---|---|---|
| cadre-lateral | 4 | 40 × 149.4 × 14 | debout sur le long chant, **rainure vers le bas** (pont de 3,6 mm ; vers le haut, la fenêtre ferait un pont de 75 mm) |
| entretoise-rail | 4 | 40 × 75 × 40 | sur le côté, bout ouvert de la rainure en T vers le haut |
| cale-bas-droite | 1 | 144.6 × 84 × 7 | face plane (côté cadre) |
| cale-bas-gauche | 1 | 144.6 × 84 × 7 | face plane (côté cadre) |
| bride-bas | 2 | 144.4 × 22 × 7 | face des lamages (extérieur) |
| bride-haut | 2 | 112 × 32 × 16.6 | face des lamages (extérieur) |

Droite et gauche : vues de l'avant de l'imprimante (X positif = droite).

STL corrigés le 2026-12-27 : il manquait une face plane à `cadre-lateral`, aux deux cales et aux deux brides. Elle a été refermée sans toucher au reste ; les maillages sont maintenant fermés. Cause de l'export incomplet : inconnue.

## Visserie (seulement celle en main)

| Usage | Vis | Écrou marteau | Qté |
|---|---|---|---|
| Cadres latéraux | M5 × 8 | M5 | 8 |
| Entretoises, directement sur les montants | M5 × 8 | M5 | 8 |
| Cales du bas | M5 × 8 | M5 | 4 |
| Brides du haut | M5 × 8 | M5 | 4 |
| Rails DIN sur les entretoises | M3 × 8 | M3 | 4 |
| Brides du bas | M3 × 8 | aucun, la vis taraude le PETG (trou de 2.8 mm) | 6 |

Total : **24 M5 × 8, 24 écrous M5, 10 M3 × 8, 4 écrous M3**. Les M5 ont 2 mm de plastique sous la tête, comme les pièces des côtés. Celles des cadres et des entretoises sont au fond d'un trou de 12 mm : une clé hexagonale droite est nécessaire.

## Ordre de montage

1. Cales du bas.
2. Les deux cadres latéraux d'un seul côté.
3. Glisser l'acrylique dans la rainure, puis poser les cadres de l'autre côté.
4. Brides du bas, puis brides du haut.
5. Entretoises, dans les fenêtres des cadres.
6. Écrous M3 dans les rainures en T, puis les rails.

## Régler l'espace

Dans `entretoise-rail.SLDPRT`, changer la variable globale `Espace_panneau_rail` (30 mm par défaut). Les rails suivent dans l'assemblage (testé à 45 mm) et la visserie ne change pas.

## À mesurer avant d'imprimer

- [ ] Hauteur libre entre le dessus des équerres et le dessous de la traverse arrière : 300 mm dans le CAD. Il faut au moins 299.4 mm.
- [ ] Épaisseur réelle de l'acrylique : la rainure fait 3.6 mm.
- [ ] Écrou marteau M3 : la rainure en T fait 6.2 mm d'ouverture, 11 mm de large et 6.1 mm de profond. Imprimer **une** entretoise pour l'essayer.
- [ ] Tête des vis : 10 mm maximum pour les M5, 7.5 mm pour les M3.
- [ ] Rail DIN : 340 mm dans `dinrail.SLDPRT`, 350 mm selon la doc et l'achat (les deux conviennent). La vis peut se placer sur environ 20 mm.
