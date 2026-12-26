#!/usr/bin/env python3
"""Transpose le tableau d'idées DUENDER (Whiteboard) en cartes GitHub.

Peut être relancé sans danger : ne recrée pas une carte dont le titre existe,
ne touche pas au texte des issues existantes et n'enlève aucune étiquette.
Les cartes déjà classées (question / v1 / en cours) ou fermées ne bougent pas.

MACHINE : poste avec GitHub CLI connecté (gh auth login).
Usage   : python outils/initialiser_tableau.py              (simulation)
          python outils/initialiser_tableau.py --appliquer  (écrit sur GitHub)
"""
import json
import subprocess
import sys

DEPOT = "Cuybe62/Duender"
APPLIQUER = "--appliquer" in sys.argv

ETIQUETTES = {
    "v1": ("1f6feb", "À prototyper pour la V1"),
    "en cours": ("d4a72c", "Travail commencé"),
    "bloquant": ("d1570a", "À régler avant de continuer"),
    "feuille de route": ("6e7781", "Vue d'ensemble, hors du tableau"),
    "zone: axe Z": ("cfe3ff", ""), "zone: X/Y et tête": ("cfe3ff", ""),
    "zone: enceinte": ("cfe3ff", ""), "zone: sécurité et essai": ("cfe3ff", ""),
    "zone: contrôle": ("cfe3ff", ""), "zone: filament": ("cfe3ff", ""),
    "zone: suivi": ("cfe3ff", ""), "zone: R&D": ("cfe3ff", ""), "zone: gestion": ("cfe3ff", ""),
}
Z, XY, ENC, SEC, CTRL = "axe Z", "X/Y et tête", "enceinte", "sécurité et essai", "contrôle"

# numéro : (état ou None pour « Idées », zone)
EXISTANTES = {
    1: ("v1", Z), 2: (None, XY), 3: (None, "R&D"), 4: ("v1", Z), 5: ("v1", Z),
    6: ("en cours", CTRL), 7: ("en cours", Z), 8: (None, "suivi"), 9: (None, "suivi"),
    10: ("v1", XY), 11: (None, "R&D"), 12: ("v1", ENC), 13: ("v1", ENC), 14: ("v1", ENC),
    15: (None, CTRL), 16: (None, "filament"), 17: (None, "filament"), 18: (None, SEC),
    19: (None, "filament"), 20: ("en cours", "gestion"), 21: ("en cours", "gestion"),
    22: ("v1", Z), 23: ("v1", SEC), 24: ("v1", ENC), 25: ("v1", XY), 26: ("v1", XY),
    27: ("v1", SEC),
}
EN_PLUS = {23: ["bloquant"], 28: ["feuille de route"]}

# titre, colonne, zone, texte
NOUVELLES = [
    ("MedusaHC : changement d'outil (tool changing)", "idee", XY, "En option, après la V1."),
    ("Support extérieur inférieur du cadre", "en cours", "gestion",
     "![Aperçu](https://raw.githubusercontent.com/Cuybe62/Duender/main/cad/apercus/DuenderMG/Custom/Frame/duender-lower-outside-bracketV2.SLDPRT.png)\n\n"
     "Le STEP est dans `stl/frame/`, les pièces SolidWorks (V1 et V2) dans `cad/DuenderMG/Custom/Frame/`."),
    ("Revérifier que Klipper est « Ready » après un redémarrage du Beelink", "v1", CTRL,
     "Le démarrage UEFI a été réparé le 27 novembre 2026, mais le « Ready » n'a pas été revérifié depuis."),
    ("Carte MKS (main) : X, Y, extrudeur et chauffes", "v1", CTRL,
     "Gabarit prêt : `codes/klipper/config/duender/boards/mks-main.cfg.example`. Le modèle exact de la carte est à confirmer."),
    ("Pourquoi le V-slot a-t-il été écarté?", "question", XY, "Rigidité, usure, précision? La réponse complète la décision D-001."),
    ("E3NG : écarté ou gardé comme référence?", "question", "gestion", ""),
    ("Vis Z : 8 mm ou 2 mm par tour?", "question", Z,
     "Mesurer la course sur un tour, ou compter les filets au bout de la vis (4 départs × 2 mm = 8 mm). Détermine `rotation_distance`. Voir Q-03 dans `docs/connexions.md`."),
    ("Résistance Rs des pilotes A4988?", "question", CTRL,
     "Lire le marquage à côté de chaque A4988 : `R100` = 0,1 Ω, `R200` = 0,2 Ω. Sert au calcul de la Vref. Voir Q-01 dans `docs/connexions.md`."),
    ("Modèle exact de la carte MKS?", "question", CTRL, "Inscrit sur la carte. Voir Q-06 dans `docs/connexions.md`."),
    ("Conversion V-slot bon marché", "ecarte", XY, "Remplacée par des rails MGN9H (décision D-001)."),
    ("Debian 13 sur l'eMMC du Beelink BT4", "fait", CTRL, "Vérifié le 27 novembre 2026."),
    ("Accès SSH par clé depuis Windows", "fait", CTRL, "Vérifié le 27 novembre 2026."),
    ("Klipper, Moonraker et Mainsail installés", "fait", CTRL, "Vérifié le 27 novembre 2026."),
    ("Démarrage UEFI automatique réparé", "fait", CTRL, "Vérifié le 27 novembre 2026."),
    ("Bootloader Optiboot gravé par ISP (carte Ender-3)", "fait", CTRL, "Vérifié le 27 novembre 2026."),
    ("Klipper flashé sur la carte Ender-3 (zboard)", "fait", CTRL, "Vérifié le 27 novembre 2026."),
    ("Klipper « Ready » avec 2 MCU : Beelink et zboard", "fait", CTRL, "Vérifié le 27 novembre 2026."),
    ("Plan des connexions versé dans Git", "fait", CTRL, "`docs/connexions.md`"),
]
ETATS = {"v1", "en cours", "question"}


def gh(chemin, methode="GET", corps=None, pages=False):
    cmd = ["gh", "api", chemin, "-X", methode] + (["--paginate", "--slurp"] if pages else [])
    if corps is not None:
        cmd += ["--input", "-"]
    r = subprocess.run(cmd, input=json.dumps(corps).encode() if corps is not None else None, capture_output=True)
    if r.returncode:
        sys.exit(f"Erreur GitHub ({methode} {chemin}) : {r.stderr.decode()}")
    donnees = json.loads(r.stdout or b"null")
    return [x for page in donnees for x in page] if pages else donnees


def ecrire(description, *args, **kw):
    print(("  " if APPLIQUER else "  [simulation] ") + description)
    return gh(*args, **kw) if APPLIQUER else {"number": 0}


def main():
    base = f"repos/{DEPOT}"
    connues = {e["name"].lower() for e in gh(f"{base}/labels?per_page=100", pages=True)}
    for nom, (couleur, texte) in ETIQUETTES.items():
        if nom.lower() not in connues:
            ecrire(f"étiquette « {nom} »", f"{base}/labels", "POST",
                   {"name": nom, "color": couleur, "description": texte})

    issues = {i["number"]: i for i in gh(f"{base}/issues?state=all&per_page=100", pages=True)
              if "pull_request" not in i}
    for n in sorted(set(EXISTANTES) | set(EN_PLUS)):
        issue = issues.get(n)
        if not issue or issue["state"] == "closed":
            continue
        actuelles = {e["name"] for e in issue["labels"]}
        voulues = set(EN_PLUS.get(n, []))
        if n in EXISTANTES:
            etat, zone = EXISTANTES[n]
            if not any(a.startswith("zone: ") for a in actuelles):
                voulues.add("zone: " + zone)
                if etat and not actuelles & ETATS:  # première mise en place seulement
                    voulues.add(etat)
        manquantes = sorted(voulues - actuelles)
        if manquantes:
            ecrire(f"#{n} + {', '.join(manquantes)}", f"{base}/issues/{n}/labels", "POST", {"labels": manquantes})

    titres = {i["title"] for i in issues.values()}
    for titre, colonne, zone, texte in NOUVELLES:
        if titre in titres:
            continue
        labels = ["zone: " + zone] + ([colonne] if colonne in ETATS else [])
        creee = ecrire(f"nouvelle carte ({colonne}) : {titre}", f"{base}/issues", "POST",
                       {"title": titre, "body": texte, "labels": labels})
        raison = {"fait": "completed", "ecarte": "not_planned"}.get(colonne)
        if raison and APPLIQUER:
            gh(f"{base}/issues/{creee['number']}", "PATCH", {"state": "closed", "state_reason": raison})
    if not APPLIQUER:
        print("Rien n'a été écrit. Relance avec --appliquer pour l'écrire sur GitHub.")


if __name__ == "__main__":
    main()
