# DUENDER

Deux Creality Ender-3 V1 transformées en une imprimante 3D CoreXY modulaire, réparable et économique, sous Klipper.

| Je veux… | C'est ici |
|---|---|
| Voir et déplacer les tâches, idées et questions | [Tableau](https://cuybe62.github.io/Duender/) · [liste brute](https://github.com/Cuybe62/Duender/issues) |
| Voir la maquette 3D de l'imprimante | [Maquette](https://cuybe62.github.io/Duender/#maquette) · [la faire évoluer](tableau/README.md) |
| Savoir ce qui est décidé et pourquoi | [docs/decisions.md](docs/decisions.md) |
| Voir les pièces SolidWorks en images | [cad/CATALOGUE.md](cad/CATALOGUE.md) |
| Ajouter une pièce ou un assemblage | [cad/README.md](cad/README.md) |
| Savoir qui est branché à quoi | [docs/connexions.md](docs/connexions.md) |
| Installer ou restaurer Klipper | [codes/klipper/README.md](codes/klipper/README.md) |
| Suivre l'ordre des travaux | [Feuille de route (#28)](https://github.com/Cuybe62/Duender/issues/28) |

```
Duender/
├── CLAUDE.md          règles lues par Claude Code et par le clavardage Claude
├── BOM/               pièces, coûts, achats
├── cad/               SolidWorks (Git LFS) + aperçus PNG
├── codes/klipper/     configuration et scripts du Beelink
├── docs/              décisions, connexions, boîtier, journal
├── outils/            scripts d'aperçus et de mise en place du tableau
├── stl/               fichiers à imprimer et STEP
└── tableau/           page web du tableau (HTML/CSS/JS, sans dépendance)
```

## Tableau

Chaque carte est une issue GitHub. La première image collée dans la carte devient sa vignette, et les listes `- [ ]` deviennent des tâches à cocher. Le tableau n'a aucune base de données : ce que tu changes ici, sur GitHub, dans le clavardage Claude ou dans Claude Code est la même carte.

La page se publie sur GitHub Pages à chaque changement dans `tableau/` (*Settings > Pages > Source : GitHub Actions*).

## Crédits

Projet inspiré de la conversion [Duender - 2X Creality Ender-3 CoreXY](https://www.printables.com/model/1174545-duender-2x-creality-ender-3-corexy-convertion). Les modèles de tiers ne sont pas publiés dans ce dépôt.
