# CAO SolidWorks

**Ouvre toujours `DuenderMG/Duender.SLDASM`** : c'est l'assemblage général. Il contient les sept sous-systèmes, plus `Custom/Arriere/arriere.SLDASM` (dos et rails DIN), `Custom/Base/base.SLDASM` (alimentations, tiroir, pieds) et `Custom/Plancher/plancher.SLDASM` (plancher en PETG et ses deux profilés 4040), tous placés sur la même origine.

```
DuenderMG/
├── Duender.SLDASM             assemblage général
├── 10-Cadre/                  profilés, équerre d'origine
├── 20-Axe-Z/                  vis et moteurs Z, plateau
├── 30-Axes-XY/                rails MGN9H, courroies, moteurs A/B
├── 40-Tete/                   Sherpa Mini, ventilateurs, sonde Eddy
├── 50-MedusaHC/               changeur d'outils (option après la V1)
├── 60-Enceinte/               assemblage des panneaux ; ses pièces sont dans Custom/Frame
├── 70-Electronique/           éclairage, rails DIN
├── 00-Reference/              ancien assemblage principal, avec ses contraintes (mates)
├── 90-Anciennes-versions/     fichiers qui ne servent dans aucun assemblage actif
└── Custom/                    tes pièces : SEUL dossier publié (voir .gitignore)
```

Chaque sous-système a son assemblage du même nom (`20-Axe-Z/20-Axe-Z.SLDASM`) et ne dépend d'aucun autre. La visserie est dans son sous-dossier `Quincaillerie/`. [`CATALOGUE.md`](CATALOGUE.md) montre toutes les pièces publiées avec leur aperçu.

## Règles

1. Une nouvelle pièce s'insère dans l'assemblage de **son sous-système**, jamais directement dans `Duender.SLDASM`.
2. Déplacer ou renommer un fichier **seulement avec SolidWorks** (renommer dans l'arbre, ou *Pack and Go*). Dans l'Explorateur Windows, les liens cassent.
3. Éviter les nouvelles pièces « dans le contexte » d'un assemblage (voir plus bas).
4. Nouveau sous-système ou gros changement : mettre aussi à jour la [maquette](../tableau/README.md).

## À savoir

- **Positions fixées** : dans les nouveaux assemblages, les composants sont fixés à leur position d'origine. Les contraintes existent encore dans `00-Reference/duender-mgn12h-edition.SLDASM`.
- **Ne pas supprimer `00-Reference/`** : 12 pièces de `Custom/` y sont dessinées en contexte, et plusieurs s'enchaînent (`frameSlide7` → `frameSlide6` → `frameSlide5` → `frameSlide4` → `FramePlexiglass3` → `duender-lower-outside-bracketV2`). Changer une pièce de la chaîne peut déformer les suivantes.
- **Vis Z gauche et droite** : `Lead Screw Stack _1_` et `_3_` ont été ajoutées à `20-Axe-Z.SLDASM` le 2026-12-26. Elles ne sont pas dans l'assemblage de `00-Reference/`.
- **Rails MGN9H de l'axe Z** (`20-Axe-Z/Rail MGN9 300.SLDPRT` et `Chariot MGN9H.SLDPRT`, D-014) : trois rails de 300 mm contre les profilés 2020, Y de 100 à 400. Longueur confirmée par Olivier, hauteur **provisoire**. Les rails MGN12H d'origine sont masqués, pas supprimés. Les attaches du plateau (`Bed Mount`) sont encore celles du MGN12H : à adapter (#5). `Custom/Axe-Z/tige-lisse-12x300.SLDPRT` n'est plus utilisée dans l'assemblage.
- **Cinq références manquantes**, déjà absentes avant le rangement : `Z Axis MGN9H.SLDASM`, `Bed Hold R.SLDPRT`, `Bed Hold R_1.SLDPRT`, `MedusaHC Front Mounts.SLDASM`, `Cable Guide.SLDPRT`. Si SolidWorks les demande à l'ouverture, les laisser supprimées (suppressed).

## Installer (une fois, poste Windows, PowerShell)

Les fichiers SolidWorks passent par **Git LFS** (Large File Storage) : ce sont des binaires, et sans LFS chaque Ctrl+S resterait en entier dans l'historique que tout le monde télécharge.

```powershell
winget install --id Git.Git -e
git lfs install
```

Sur le PC principal, le dépôt est dans `Documents\Duender\Duender-git`. Sur un autre PC, `git clone` ne donne que `Custom/` : copier aussi le reste de `cad\DuenderMG` depuis le PC principal, **en gardant les sous-dossiers**.

Ne pas recopier l'ancien dossier `DuenderMG` par-dessus celui-ci : ses fichiers en vrac et leurs liens cassés reviendraient.

## À chaque séance

1. `git pull`
2. Travailler. Avant Ctrl+S : vue isométrique, plans et esquisses cachés (c'est l'image du catalogue).
3. Fermer SolidWorks, puis :

```powershell
python outils\apercus_solidworks.py
git add cad
git commit -m "cad: equerre inferieure V2, trous 5.5 mm (#4)"
git push
```

`#4` dans le message crée un lien automatique vers la carte 4.

Un binaire ne se fusionne pas : ne modifie jamais la même pièce sur deux ordinateurs sans `push` / `pull` entre les deux. Pour une pièce finie, exporte aussi un **STEP** dans `stl/` : Claude Code peut le lire, pas le SLDPRT.
