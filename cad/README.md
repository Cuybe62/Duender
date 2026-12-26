# CAO SolidWorks

- `DuenderMG/` : même arborescence que sur le PC, pour que les assemblages retrouvent leurs pièces.
- `DuenderMG/Custom/` : tes pièces. **Seul sous-dossier publié** (voir `.gitignore`).
- [`CATALOGUE.md`](CATALOGUE.md) : toutes les pièces publiées avec leur aperçu.

Les fichiers SolidWorks passent par **Git LFS** (Large File Storage) : ce sont des binaires, et sans LFS chaque Ctrl+S resterait en entier dans l'historique que tout le monde télécharge.

## Installer (une fois, poste Windows, PowerShell)

```powershell
winget install --id Git.Git -e
git lfs install
cd $HOME\Documents
git clone https://github.com/Cuybe62/Duender.git Duender-git
# Copier tout DuenderMG : les modèles de tiers restent locaux, Git les ignore
robocopy .\Duender\DuenderMG .\Duender-git\cad\DuenderMG /E /XC /XN /XO
```

Premier envoi de tes pièces `Custom` (les aperçus sont déjà dans le dépôt, les fichiers SolidWorks pas encore) :

```powershell
cd $HOME\Documents\Duender-git
git add cad
git status          # ne doit montrer que cad/DuenderMG/Custom/...
git commit -m "cad: pieces Custom"
git push
```

Ensuite, ouvre les assemblages **depuis `Duender-git\cad\DuenderMG`**. À la première ouverture, vérifie *Fichier > Trouver les références* : les chemins doivent pointer vers `Duender-git`, sinon SolidWorks continue d'utiliser l'ancien dossier.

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
