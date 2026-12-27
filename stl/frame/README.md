#Frame

# Duender duender-lower-outside-bracket

Fonction Miroirre sur l'axe x pour l'autre coté


# Pièces coupées en deux pour l'A1 mini (180 × 180 × 180 mm)

**État** : modélisé, dimensions vérifiées dans le CAD. Pas encore imprimé.

| Pièce | Remplace | Boîte (mm) | Vis M5 |
|---|---|---|---|
| long-bas | `long` (284,4 mm) | 166,8 × 40,8 × 7 | 3 |
| long-haut | `long` | 117,4 × 40,8 × 7 | 2 |
| n1-gauche | `n1` (290 mm) | 124,9 × 20 × 13,5 | 2 (dont une ajoutée) |
| n1-droite | `n1` | 164,9 × 20 × 13,5 | 2 |

Une de chaque. Joint droit, 0,2 mm de jeu : chaque moitié est tenue par ses propres vis. Les originaux restent dans `60-Enceinte.SLDASM`, supprimés (suppressed).

`n1-gauche` et `n1-droite` ont été corrigées le 2026-12-27 : trous recentrés de Z = -7,75 à Z = -10 mm (milieu de la rainure du 4040) et lamages de 10 mm creusés jusqu'à 2 mm du dessous, pour des M5 × 8 avec écrou marteau. L'original `n1` n'est pas corrigé.

Les lamages mordent de 2,5 mm dans la rainure de `n1` : poser les vis avant de glisser un panneau dedans.

# frameSlide4-73mm (panneau droit, rangée du haut)

Remplace `frameSlide4`, dont le bord du haut (77,5 mm) n'entrait pas. Espace mesuré au pied à coulisse le 2026-12-27 : **73,15 mm** (photo ; première lecture : 73,25). Longueur : 72,8 mm (0,35 mm de jeu, à valider à l'impression).

- Raccourcie de 4,7 mm du côté de `frameSlide5`. L'arc du côté de `FramePlexiglass3` est inchangé.
- Vis M5 de ce côté déplacée de 4,5 mm : à 7,3 mm du bord.
- `frameSlide4` n'est pas modifiée, car `frameSlide5` en dépend peut-être. Elle est supprimée (suppressed) dans `60-Enceinte.SLDASM`.
- Dans le CAD, il reste un vide de 4,7 mm devant `frameSlide5`. Sur la machine, le profilé fait 330 mm, les pièces des bouts sont au ras et `frameSlide5` touche la pièce arrière (Olivier, 2026-12-27). Au moins une pièce imprimée est donc plus longue que le CAD : laquelle, **à mesurer**.


# long-haut-128mm (remplace long-haut)

**État** : modélisée, dimensions et maillage vérifiés dans le CAD. Imprimée ; Olivier confirme que ça fonctionne (2026-12-27).

- Espace mesuré par Olivier le 2026-12-27, avec `long-bas` déjà imprimée : **128,73 mm**. Longueur : **128,2 mm**, donc 0,53 mm de jeu au total.
- Allongée de 10,8 mm vers le haut. Section inchangée : 40,8 × 7 mm.
- Vis M5 : à 24,9 mm du bas (inchangée) et à 42,5 mm du haut (déplacée avec le bout). Entraxe : 60,8 mm au lieu de 50.
- `long-haut` n'est pas modifiée. La nouvelle pièce n'est pas insérée dans `60-Enceinte.SLDASM` : l'espace y est de 117,6 mm, elle chevaucherait `FramePlexiglass3`. La cause de l'écart de 11,1 mm avec la machine reste **à mesurer**.
