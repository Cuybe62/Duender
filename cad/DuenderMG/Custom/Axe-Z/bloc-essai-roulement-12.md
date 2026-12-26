# Bloc d'essai — roulement pour tige Ø12 mm

Pièce : `bloc-essai-roulement-12.SLDPRT` (carte #5). Sert à valider l'ajustement du roulement avant de redessiner les supports du plateau. Ce n'est pas une pièce finale.

## Changer les valeurs

1. Ouvrir la pièce, puis **Outils > Équations**.
2. Modifier une valeur du tableau ci-dessous.
3. Reconstruire (Ctrl+B).

| Valeur | Départ (mm) | Rôle | Statut |
|---|---|---|---|
| `D_roulement` | 21 | Diamètre extérieur du roulement | Supposé (LM12UU), à mesurer |
| `L_roulement` | 30 | Longueur du roulement | Supposé (LM12UU), à mesurer |
| `Jeu` | 0,2 | Ajouté au diamètre du logement | Supposé, à ajuster après impression |
| `Paroi` | 6 | Épaisseur autour du roulement | Supposé |
| `Fente` | 2 | Ouverture de serrage | Supposé |
| `Ep_oreille` | 7 | Épaisseur de chaque oreille | Supposé |
| `D_vis` | 3,4 | Trou de passage M3 | Supposé |

Ne pas modifier `D_logement`, `Demi_corps`, `H_vis` et `H_oreilles` : ils se calculent seuls.

Vis prévue : M3 × 20 + écrou. Si `Fente` ou `Ep_oreille` change, revoir la longueur : `Fente` + 2 × `Ep_oreille` + l'écrou.

## Après l'essai

- Le roulement n'entre pas : augmenter `Jeu` de 0,1.
- Il bouge encore, vis serrée : diminuer `Jeu` de 0,1.
- La tige force une fois la vis serrée : desserrer, le roulement est écrasé.

Résultat (à remplir) : matériau ____ · `Jeu` retenu ____ · date ____

Vérifié le 2026-12-26 dans SolidWorks seulement : esquisses totalement contraintes, et la pièce suit un changement à 26 × 40 mm. Pas encore imprimé.
