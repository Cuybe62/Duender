# Tableau et maquette

Page web publiée sur GitHub Pages : <https://cuybe62.github.io/Duender/>. La maquette 3D est à <https://cuybe62.github.io/Duender/#maquette>.

## Faire évoluer la maquette

Tout est dans **`maquette.json`** ; le code n'a pas à changer. Un module = un sous-système.

| Situation | À changer |
|---|---|
| Une idée entre dans la V1 | `"etat": "idee"` → `"prevu"` |
| Une fonction prévue est modélisée | `"etat": "modelise"`, corriger les volumes, retirer `positionIllustrative`, remplir `cad` |
| Nouvelle fonctionnalité | copier un module, nouvel `id`, ajouter sa carte dans `cartes` |
| Toujours | mettre `maj` à la date du jour |

`modelise` veut dire « existe en CAO », pas « construit et testé ».

```json
{
  "id": "brosse", "nom": "Brosse de nettoyage", "etat": "idee", "couleur": "#aa5588",
  "description": "Nettoie la buse avant le nivellement.",
  "cartes": [2], "decisions": [], "cad": null, "positionIllustrative": true,
  "eclate": [0, 0, 60],
  "formes": [
    { "nom": "Support", "de": [-60, 400, -300], "a": [-20, 420, -285] },
    { "nom": "Axe", "type": "cylindre", "axe": "x", "centre": [-40, 425, -292], "rayon": 6, "longueur": 40 }
  ]
}
```

- Millimètres, arrondis : c'est une maquette, pas un plan. Aucune forme complexe, seulement des boîtes (par défaut, coins `de` et `a`) et des cylindres.
- Axes : X = gauche-droite, Y = hauteur, Z = profondeur (0 à l'avant, négatif vers l'arrière). Même origine que `cad/DuenderMG/Duender.SLDASM`, donc une position lue dans SolidWorks se recopie telle quelle.
- `eclate` : déplacement du module quand le curseur « Éclater » est au maximum.
- Si le fichier contient une erreur, la page dit quel module corriger.

Seules des formes simplifiées sont publiées, jamais la géométrie des modèles de tiers.
