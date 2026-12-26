#!/usr/bin/env python3
"""Catalogue visuel des pièces SolidWorks, sans ouvrir SolidWorks.

SolidWorks enregistre une image PNG (640 x 480) dans chaque .SLDPRT / .SLDASM.
Ce script la retrouve et produit :
  cad/apercus/<chemin>.png   une image par fichier
  cad/CATALOGUE.md           lisible sur GitHub et par Claude Code
  cad/catalogue.json         lu par l'onglet « Pièces » du tableau

MACHINE : n'importe laquelle (Python 3.8+, aucune dépendance).
Usage   : python outils/apercus_solidworks.py        (depuis la racine du dépôt)

L'image est celle du DERNIER ENREGISTREMENT : oriente la vue et cache les
plans/esquisses avant Ctrl+S pour avoir un bel aperçu.
"""
import json
import subprocess
import sys
import zlib
from pathlib import Path
from urllib.parse import quote

RACINE = Path(__file__).resolve().parent.parent
CAD = RACINE / "cad"
APERCUS = CAD / "apercus"
TYPES = {".sldprt": "Pièce", ".sldasm": "Assemblage"}
PNG = b"\x89PNG\r\n\x1a\n"
POINTEUR_LFS = b"version https://git-lfs"


def extraire_png(donnees):
    """Retourne le PNG d'aperçu, ou None s'il n'y en a pas."""
    debut = donnees.find(PNG)  # non compressé (anciens formats)
    if debut >= 0:
        fin = donnees.find(b"IEND", debut)
        if fin >= 0:
            return donnees[debut:fin + 8]
    # Format récent : blocs « deflate » bruts. L'aperçu est vers la fin, donc
    # on cherche à reculons (beaucoup plus vite sur les gros assemblages).
    for i in range(len(donnees) - 8, -1, -1):
        if donnees[i] & 6 not in (2, 4):  # types de bloc deflate 1 et 2
            continue
        try:
            if zlib.decompressobj(-15).decompress(donnees[i:i + 400], 8) != PNG:
                continue
            image = zlib.decompressobj(-15).decompress(donnees[i:])
        except zlib.error:
            continue
        if b"IEND" in image[-16:]:
            return image
    return None


def fichiers_suivis():
    """Fichiers que Git publie (respecte .gitignore), pour ne rien divulguer d'autre."""
    sortie = subprocess.run(
        ["git", "-C", str(RACINE), "ls-files", "-z", "--cached", "--others",
         "--exclude-standard", "--", "cad"],
        check=True, capture_output=True).stdout.decode("utf-8")
    chemins = {RACINE / p for p in sortie.split("\0") if p}
    return sorted((p for p in chemins if p.suffix.lower() in TYPES and p.exists()),
                  key=lambda p: str(p).lower())


def main():
    entrees, gardes = [], set()
    for source in fichiers_suivis():
        relatif = source.relative_to(CAD)
        cible = APERCUS / (relatif.as_posix() + ".png")
        gardes.add(cible)
        donnees = source.read_bytes()
        if donnees.startswith(POINTEUR_LFS):
            print(f"  LFS non téléchargé, aperçu inchangé : {relatif}")
        else:
            image = extraire_png(donnees)
            if image:
                cible.parent.mkdir(parents=True, exist_ok=True)
                if not cible.exists() or cible.read_bytes() != image:
                    cible.write_bytes(image)
                    print(f"  aperçu : {relatif}")
            else:
                cible.unlink(missing_ok=True)
                print(f"  aucun aperçu dans : {relatif}")
        entrees.append({
            "nom": source.stem,
            "type": TYPES[source.suffix.lower()],
            "dossier": relatif.parent.as_posix(),
            "fichier": "cad/" + relatif.as_posix(),
            "apercu": "cad/apercus/" + relatif.as_posix() + ".png" if cible.exists() else None,
        })

    if APERCUS.exists():
        for vieux in APERCUS.rglob("*.png"):
            if vieux not in gardes:
                vieux.unlink()
                print(f"  retiré : {vieux.relative_to(APERCUS)}")

    (CAD / "catalogue.json").write_text(
        json.dumps(entrees, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")

    lignes = ["# Catalogue des pièces SolidWorks", "",
              "> Généré par `python outils/apercus_solidworks.py`. Ne pas modifier à la main.", ""]
    dossier = None
    for e in entrees:
        if e["dossier"] != dossier:
            dossier = e["dossier"]
            lignes += ["", f"## {dossier}", "", "| Aperçu | Nom | Type |", "|---|---|---|"]
        lien = quote(e["fichier"][4:])
        image = f'<img src="{quote(e["apercu"][4:])}" width="200">' if e["apercu"] else "—"
        lignes.append(f'| {image} | [{e["nom"]}]({lien}) | {e["type"]} |')
    (CAD / "CATALOGUE.md").write_text("\n".join(lignes) + "\n", encoding="utf-8", newline="\n")
    print(f"{len(entrees)} fichiers au catalogue.")


if __name__ == "__main__":
    sys.exit(main())
