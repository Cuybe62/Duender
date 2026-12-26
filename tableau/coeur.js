// Logique du tableau, sans affichage ni réseau (testable avec Node).
// Une carte = une issue GitHub. Les mêmes règles sont décrites dans CLAUDE.md.
const COLONNES = [
  { id: "question", titre: "Questions", etiquette: "question" },
  { id: "idee", titre: "Idées (après la V1)" },
  { id: "v1", titre: "À prototyper (V1)", etiquette: "v1" },
  { id: "encours", titre: "En cours", etiquette: "en cours" },
  { id: "fait", titre: "Fait", raison: "completed" },
  { id: "ecarte", titre: "Écarté", raison: "not_planned" },
];
const ETIQUETTES_ETAT = COLONNES.map((c) => c.etiquette).filter(Boolean);

function nomsEtiquettes(issue) {
  return (issue.labels || []).map((l) => (typeof l === "string" ? l : l.name));
}

function colonneDe(issue) {
  if (issue.state === "closed") return issue.state_reason === "not_planned" ? "ecarte" : "fait";
  const noms = nomsEtiquettes(issue);
  if (noms.includes("en cours")) return "encours";
  if (noms.includes("question")) return "question";
  if (noms.includes("v1")) return "v1";
  return "idee";
}

// Corps de la requête PATCH qui amène une issue dans une colonne.
function changementPour(issue, idColonne) {
  const col = COLONNES.find((c) => c.id === idColonne);
  if (!col) throw new Error("Colonne inconnue : " + idColonne);
  if (col.raison) return { state: "closed", state_reason: col.raison };
  const labels = nomsEtiquettes(issue).filter((n) => !ETIQUETTES_ETAT.includes(n));
  if (col.etiquette) labels.push(col.etiquette);
  const corps = { labels };
  if (issue.state === "closed") Object.assign(corps, { state: "open", state_reason: "reopened" });
  return corps;
}

// Positions des cases « - [ ] » du Markdown, hors blocs de code.
function cases(markdown) {
  const trouvees = [];
  let position = 0;
  let cloture = null;
  for (const ligne of (markdown || "").split("\n")) {
    const c = ligne.match(/^\s*(```+|~~~+)/);
    if (c) {
      if (!cloture) cloture = c[1][0];
      else if (c[1][0] === cloture) cloture = null;
    } else if (!cloture) {
      const m = ligne.match(/^((?:\s|>)*(?:[-*+]|\d+[.)])\s+\[)([ xX])\](?=\s+\S)/);
      if (m) trouvees.push({ index: position + m[1].length, cochee: m[2] !== " " });
    }
    position += ligne.length + 1;
  }
  return trouvees;
}

function basculerCase(markdown, n) {
  const c = cases(markdown)[n];
  if (!c) return null;
  return markdown.slice(0, c.index) + (c.cochee ? " " : "x") + markdown.slice(c.index + 1);
}

// « [Z] Repositionner… » → le préfixe est déjà donné par la zone.
function titreCourt(titre) {
  return titre.replace(/^\[[^\]]+\]\s*/, "");
}

function lireDecisions(markdown) {
  return markdown.replace(/\r/g, "").split(/^## /m).slice(1).map((bloc) => {
    const [tete, ...reste] = bloc.split("\n");
    const m = tete.match(/^(D-\d+)\s*[—-]\s*(.+)$/);
    if (!m) return null;
    const champ = (nom) => {
      const r = reste.join("\n").match(new RegExp("^- \\*\\*" + nom + "\\*\\*\\s*:\\s*(.+)$", "m"));
      return r ? r[1].trim() : "";
    };
    return { id: m[1], titre: m[2].trim(), statut: champ("Statut"), date: champ("Date"),
      pourquoi: champ("Pourquoi"), cartes: (champ("Cartes").match(/#\d+/g) || []).map((n) => +n.slice(1)) };
  }).filter(Boolean);
}

if (typeof module !== "undefined") {
  module.exports = { COLONNES, colonneDe, changementPour, cases, basculerCase, titreCourt, lireDecisions, nomsEtiquettes };
}
