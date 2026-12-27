# Plancher en PETG (D-015)

Modèle : `cad/DuenderMG/Custom/Plancher/plancher.SLDASM` (même origine que `Duender.SLDASM`). Il contient aussi les deux profilés 4040 ajoutés, en référence. Assemblage complet : `plancher.step`.

**État** : modélisé ; collisions et accès des 25 vis vérifiés dans le CAD. Pas encore imprimé.

```
Vue de dessus (avant en bas)
+--------- 4040 arrière ---------+
| gauche-  |  centre-  | droite- |
| arriere  |  arriere  | arriere |
+----------+-----------+---------+
| gauche-  |  centre-  | droite- |
| avant    |  avant    | avant   |
+---------- 4040 avant ----------+
```

| Pièce | Dimensions (mm) | Vis M5 × 8 |
|---|---|---|
| plancher-gauche-avant | 80,6 × 142,8 × 5 | 4 |
| plancher-gauche-arriere | 80,6 × 142,8 × 15 (avec raidisseur) | 4 |
| plancher-centre-avant | 95 × 142,8 × 5 | 5 |
| plancher-centre-arriere | 95 × 142,8 × 5 | 4 |
| plancher-droite-avant | 112,8 × 142,8 × 5 | 4 |
| plancher-droite-arriere | 112,8 × 142,8 × 15 (avec raidisseur) | 4 |

Une de chaque, en PETG, **face du dessus sur le plateau** (les lamages des vis font un petit pont). Total : **25 M5 × 8 et 25 écrous marteau M5**. Avec l'arrière et la base : 61 M5 × 8.

## Position des profilés

Source : Olivier (4040, même niveau que le cadre, 55,5 mm entre les deux, centrés sur le moteur Z arrière et collés de chaque côté). Dans le CAD, le support du moteur fait 55,0 mm de large (X de -43,6 à 11,4), donc 0,25 mm de jeu par côté. Profilés : X de -83,85 à -43,85 et de 11,65 à 51,65 mm.

## Montage

1. Faire passer les câbles des trois moteurs Z **sous** le plancher, vers la baie de câblage arrière de la base.
2. Placer les écrous marteau dans les rainures du dessus.
3. Poser les plaques arrière, puis avant, et visser.

## À vérifier avant d'imprimer

- [ ] Contrôle rapide : 61,2 mm entre le profilé de gauche et le 4040 de gauche, si le moteur Z arrière est à la même place que dans le CAD.
- [ ] Les renforts diagonaux arrière ne sont pas dans le CAD. Le plancher couvre les 18 mm avant du 4040 arrière : cette bande doit être libre.
- [ ] Les équerres noires à l'avant des deux profilés ne dépassent pas au-dessus du 4040.
- [ ] Le connecteur du moteur Z arrière pointe vers l'avant (photo). Dans le CAD il pointe à droite et touche le profilé sur 2 mm.

## Limites

- Il reste un jeu de 0,3 à 0,5 mm entre les pièces et autour des moteurs : le plancher n'est pas étanche à l'air.
- Tenue du PETG à 65 °C (D-006) et température des alimentations juste en dessous : non testées.
