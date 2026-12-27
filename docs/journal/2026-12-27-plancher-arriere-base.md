# Plancher, arrière, base et alimentation (2026-12-27)

> Résumé de ce qui est versé dans le dépôt, et surtout de ce qui reste **indécis**.
> Rien de ce qui suit n'est indiqué comme imprimé ni câblé dans la documentation, sauf les deux profilés 4040 du plancher, déjà installés.

## Ajouté

| Élément | Décision | État |
|---|---|---|
| Plancher : six plaques en PETG sur deux profilés 4040 | D-015, en vigueur | Modélisé, plaques à valider |
| Arrière fermé en acrylique, deux rails DIN | D-016, **à valider** | Modélisé |
| Base : deux alimentations, tiroir, pieds réglables | D-017, **à valider** | Modélisé |
| Un seul câble secteur, Beelink sur `PSU24` | D-018, **à valider** | Sur papier, rien n'est câblé |
| `long` et `n1` coupées en deux pour l'A1 mini | — | Modélisé |
| `frameSlide4-73mm` (panneau droit) | — | Modélisé, jeu à valider |

## Indécis : à trancher par Olivier

- [ ] **D-016** : montage de l'arrière, espace de 30 mm entre le panneau et les rails, et nombre de rails (deux). Proposés par Claude.
- [ ] **D-017** : détails de la base. La disposition, le PETG, les pieds réglables et les coussinets sont déjà choisis.
- [ ] **D-018** : répartition des charges (`PSU24` = cartes, moteurs, buse, Beelink ; `PSU24B` = lit seul), convertisseur 24 V → 12 V et protections. Solution de rechange : multiprise certifiée avec les blocs d'origine.
- [ ] **Lit chauffant** (Q-15) : commande par la carte `main`, un MOSFET ou un relais.
- [ ] **Arduinos** (Q-07) : Klipper ou firmware propre.
- [ ] **Porte et toit** : à concevoir, dimensions illustratives dans la maquette.
- [ ] **Cartes GitHub** de D-017 et D-018 : à créer.

## À mesurer ou à vérifier

**Avant d'imprimer** (listes complètes dans les README liés)

- [ ] [Base](../../stl/base/README.md) : dimensions réelles des alimentations (215 × 115 × 50 mm est **supposé**), position de la prise, de l'interrupteur et du ventilateur ; rien ne dépasse de plus de 5 mm sous les profilés ; essai d'un socle, d'un pied et d'un coussinet.
- [ ] [Arrière](../../stl/arriere/README.md) : hauteur libre d'au moins 299,4 mm, épaisseur de l'acrylique, écrou marteau M3, têtes de vis, longueur du rail DIN (340 ou 350 mm).
- [ ] [Plancher](../../stl/plancher/README.md) : 61,2 mm entre les profilés de gauche, renforts diagonaux, équerres noires, connecteur du moteur Z arrière.
- [ ] [Cadres](../../stl/frame/README.md) : quelle pièce imprimée est plus longue que le CAD (vide de 4,7 mm devant `frameSlide5`) ; jeu de 0,35 mm de `frameSlide4-73mm`.

**Avant de câbler** ([connexions.md](../connexions.md))

- [ ] Q-09 : modèle et ampères des deux alimentations 24 V.
- [ ] Q-14 : ampères, polarité et diamètre de la fiche du Beelink.
- [ ] Q-15 : tension et puissance du lit chauffant.
- [ ] C-11 : calibre du câble secteur et du fusible, à recalculer avec les étiquettes.
- [ ] P-07 : continuité de la mise à la terre (PE) jusqu'au cadre.

**Non testé** : solidité de la base (non calculée) ; tenue du PETG à 65 °C ; température des alimentations sous le plancher.
