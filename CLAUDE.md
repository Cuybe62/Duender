# DUENDER — instructions pour Claude (Claude Code et clavardage)

Imprimante 3D CoreXY faite de deux Ender-3 V1. Propriétaire : Olivier. Répondre en français québécois, avec les termes techniques anglais entre parenthèses. Il est très visuel : schéma, image ou tableau dès que ça aide.

## Avant de répondre ou de modifier

1. `docs/decisions.md` : ce qui est décidé et pourquoi. Ne jamais contredire une décision en silence.
2. `docs/connexions.md` : câblage, broches, conflits connus, éléments à confirmer.
3. La carte concernée : `gh issue view <n> --comments`. Liste : `gh issue list --state all --limit 200`.
4. `cad/CATALOGUE.md` : aperçus des pièces. Les `.SLDPRT` / `.SLDASM` sont des binaires illisibles ici : regarder le PNG dans `cad/apercus/` ou un export STEP, jamais deviner une cote.

## Où va quoi

| Contenu | Endroit |
|---|---|
| Tâche, idée, question, photo, avancement | Issue GitHub (= carte du tableau) |
| Décision prise par Olivier | `docs/decisions.md` |
| Câblage, broches | `docs/connexions.md` (schéma, tableaux **et** journal) |
| Config et scripts Klipper | `codes/klipper/` (sur le Beelink : `~/duender-klipper`) |
| Pièces et assemblages SolidWorks | `cad/DuenderMG/Custom/<sous-ensemble>/` ; organisation et règles : `cad/README.md` |
| Maquette 3D simplifiée | `tableau/maquette.json` (mode d'emploi : `tableau/README.md`) |
| Fichiers à imprimer, STEP | `stl/<sous-ensemble>/` |
| Achats, coûts | `BOM/` |
| Résumé d'une séance | `docs/journal/AAAA-MM-JJ-sujet.md` |

## Colonnes du tableau

| Colonne | Règle GitHub |
|---|---|
| Questions | ouverte + étiquette `question` |
| Idées (après la V1) | ouverte, sans `v1` ni `en cours` |
| À prototyper (V1) | ouverte + `v1` |
| En cours | ouverte + `en cours` |
| Fait | fermée, raison `completed` |
| Écarté | fermée, raison `not planned` |

`bloquant` met la carte en orange. Les étiquettes `zone: …` donnent le sous-système. `feuille de route` sort la carte du tableau.

```bash
gh issue edit 7 --add-label "en cours" --remove-label "v1"          # déplacer
gh issue comment 7 --body "Z_TEST z0 : OK à 3 mm/s"                 # ajouter de l'info
gh issue close 7 --reason completed                                 # Fait
gh issue close 7 --reason "not planned" --comment "Pourquoi : …"    # Écarté
```

## Enregistrer une décision

Seulement ce qu'**Olivier** a tranché. Une suggestion de Claude qu'il n'a pas confirmée n'est pas une décision.

1. Ajouter une section `D-xxx` à la fin de `docs/decisions.md` (prochain numéro libre, même format).
2. Si elle en remplace une autre, garder l'ancienne avec `Statut : Remplacée par D-xxx`.
3. Mettre à jour les fichiers touchés (`connexions.md`, `.cfg`…).
4. Commenter la carte liée avec le numéro de la décision.
5. Commit : `decision: D-xxx <titre>`.

## Règles

- Toujours distinguer **vérifié** (mesuré, testé), **supposé** et **à confirmer**. Ne jamais inventer une mesure ou une donnée.
- Une seule modification mécanique majeure testée à la fois. Une carte ne va dans « Fait » qu'avec un résultat ou une mesure.
- Le `[mcu]` principal reste le Beelink (D-008).
- Les chauffes restent OFF tant que #23 n'est pas réglée.
- **Dépôt public** : aucun mot de passe, jeton, clé, IP ni adresse. Aucun modèle de tiers sans licence vérifiée (voir `.gitignore`).
- Texte (`docs/`, `BOM/`) : commit direct sur `main`. Config Klipper, scripts et CAO : branche puis pull request.
- Après un changement dans `cad/` : `python outils/apercus_solidworks.py`.
- Fonctionnalité ajoutée, décidée ou modélisée : mettre à jour `tableau/maquette.json` dans la même branche.
