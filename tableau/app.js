// Affichage et réseau. Les règles du tableau sont dans coeur.js.
(function () {
  const DEPOT = "Cuybe62/Duender";
  const API = "https://api.github.com/repos/" + DEPOT;
  const BRUT = "https://raw.githubusercontent.com/" + DEPOT + "/main/";
  const WEB = "https://github.com/" + DEPOT;
  const CLE = "duender-jeton";
  const $ = (id) => document.getElementById(id);

  let jeton = "";
  try { jeton = localStorage.getItem(CLE) || ""; } catch { /* stockage bloqué : lecture seule */ }
  let issues = [];
  let commentaires = new Map();
  let ouverte = null;
  let dernierChargement = 0;

  // ---------- Outils ----------
  function el(balise, props, ...enfants) {
    const e = document.createElement(balise);
    for (const [k, v] of Object.entries(props || {})) {
      if (k === "class") e.className = v;
      else if (k in e) e[k] = v;
      else e.setAttribute(k, v);
    }
    e.append(...enfants.filter((x) => x != null));
    return e;
  }
  function message(texte, erreur) {
    $("message").textContent = texte || "";
    $("message").hidden = !texte;
    $("message").classList.toggle("erreur", !!erreur);
  }
  // GitHub nettoie déjà ce HTML ; on repasse quand même (n'importe qui peut commenter un dépôt public).
  function htmlSur(html) {
    const doc = new DOMParser().parseFromString(html || "", "text/html");
    doc.querySelectorAll("script,style,iframe,object,embed,form,link,meta,base").forEach((n) => n.remove());
    doc.querySelectorAll("*").forEach((n) => {
      for (const a of [...n.attributes]) {
        if (/^on|^style$|^id$/i.test(a.name) || /^\s*javascript:/i.test(a.value)) n.removeAttribute(a.name);
      }
      if (n.tagName === "A") { n.target = "_blank"; n.rel = "noopener"; }
      if (n.tagName === "IMG") n.loading = "lazy";
    });
    const f = document.createDocumentFragment();
    f.append(...doc.body.childNodes);
    return f;
  }
  function premiereImage(html) {
    const img = new DOMParser().parseFromString(html || "", "text/html").querySelector("img:not(.emoji)");
    return img ? img.getAttribute("src") : null;
  }

  // ---------- GitHub ----------
  async function api(chemin, options = {}) {
    const headers = { Accept: "application/vnd.github.full+json" };
    if (jeton) headers.Authorization = "Bearer " + jeton;
    const r = await fetch(chemin.startsWith("http") ? chemin : API + chemin,
      { ...options, headers, cache: "no-store", body: options.corps && JSON.stringify(options.corps) });
    if (r.ok) return r;
    if (r.status === 401) throw new Error("Jeton refusé ou expiré. Désactive l'édition, puis entre un nouveau jeton.");
    if (r.headers.get("x-ratelimit-remaining") === "0") {
      const h = new Date(+r.headers.get("x-ratelimit-reset") * 1000);
      throw new Error("Limite de lecture GitHub atteinte. Réessaie après " +
        h.toLocaleTimeString("fr-CA", { hour: "2-digit", minute: "2-digit" }) + ", ou active l'édition.");
    }
    if (r.status === 403 || r.status === 404) throw new Error("Accès refusé par GitHub : vérifie que le jeton a Issues → Read and write sur Duender.");
    throw new Error("GitHub a répondu " + r.status + ".");
  }
  async function toutes(chemin) {
    const liste = [];
    let url = chemin;
    while (url) {
      const r = await api(url);
      liste.push(...await r.json());
      const suite = (r.headers.get("link") || "").match(/<([^>]+)>;\s*rel="next"/);
      url = suite ? suite[1] : null;
    }
    return liste;
  }
  async function charger() {
    $("actualiser").disabled = true;
    try {
      const [i, c] = await Promise.all([
        toutes("/issues?state=all&per_page=100"),
        toutes("/issues/comments?per_page=100"),
      ]);
      issues = i.filter((x) => !x.pull_request);
      commentaires = new Map();
      for (const x of c) {
        const n = +x.issue_url.split("/").pop();
        if (!commentaires.has(n)) commentaires.set(n, []);
        commentaires.get(n).push(x);
      }
      dernierChargement = Date.now();
      message("");
      zones();
      dessiner();
    } catch (e) {
      message(e instanceof TypeError ? "Impossible de joindre GitHub. Vérifie ta connexion." : e.message, true);
    } finally {
      $("actualiser").disabled = false;
    }
  }
  async function modifier(issue, corps) {
    const maj = await (await api("/issues/" + issue.number, { method: "PATCH", corps })).json();
    issues[issues.findIndex((x) => x.number === maj.number)] = maj;
    return maj;
  }
  async function deplacer(numero, colonne) {
    const issue = issues.find((x) => x.number === numero);
    if (!issue || colonneDe(issue) === colonne) return;
    try {
      // Relire avant d'écrire : Claude ou GitHub a pu changer les étiquettes entre-temps.
      const fraiche = await (await api("/issues/" + numero)).json();
      await modifier(issue, changementPour(fraiche, colonne));
      message("#" + numero + " → " + COLONNES.find((c) => c.id === colonne).titre);
    } catch (e) { message(e.message, true); }
    dessiner();
  }

  // ---------- Tableau ----------
  const zoneDe = (issue) => nomsEtiquettes(issue).filter((n) => n.startsWith("zone: ")).map((n) => n.slice(6));
  function zones() {
    const s = $("filtre-zone");
    const garde = s.value;
    const noms = [...new Set(issues.flatMap(zoneDe))].sort((a, b) => a.localeCompare(b, "fr"));
    s.replaceChildren(new Option("Toutes les zones", ""), ...noms.map((n) => new Option(n, n)));
    s.value = noms.includes(garde) ? garde : "";
  }
  const correspond = (texte) => {
    const plat = (t) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    return plat(texte).includes(plat($("recherche").value.trim()));
  };
  function vignette(issue) {
    const couverture = premiereImage(issue.body_html) ||
      (commentaires.get(issue.number) || []).map((c) => premiereImage(c.body_html)).find(Boolean);
    const taches = cases(issue.body);
    const faites = taches.filter((t) => t.cochee).length;
    const nb = (commentaires.get(issue.number) || []).length;
    const b = el("button", { class: "vignette", draggable: !!jeton, onclick: () => ouvrir(issue.number) },
      couverture && el("img", { src: couverture, alt: "", loading: "lazy", draggable: false }),
      el("span", { class: "titre" }, el("span", { class: "numero" }, "#" + issue.number), " " + titreCourt(issue.title)),
      el("span", { class: "pied" },
        ...zoneDe(issue).map((z) => el("span", { class: "zone" }, z)),
        taches.length ? el("span", {}, faites + "/" + taches.length + " tâches") : null,
        nb ? el("span", {}, nb + (nb > 1 ? " notes" : " note")) : null),
      taches.length && faites ? el("progress", { max: taches.length, value: faites, "aria-hidden": "true" }) : null);
    if (nomsEtiquettes(issue).includes("bloquant")) {
      b.classList.add("bloquant");
      b.prepend(el("span", { class: "alerte" }, "Bloquant"));
    }
    b.addEventListener("dragstart", (e) => e.dataTransfer.setData("text/plain", String(issue.number)));
    return b;
  }
  function dessiner() {
    const zone = $("filtre-zone").value;
    const visibles = issues.filter((i) => !nomsEtiquettes(i).includes("feuille de route") &&
      (!zone || zoneDe(i).includes(zone)) && correspond("#" + i.number + " " + i.title + " " + (i.body || "")));
    $("colonnes").replaceChildren(...COLONNES.map((c) => {
      const cartes = visibles.filter((i) => colonneDe(i) === c.id);
      if (c.raison) cartes.sort((a, b) => b.closed_at.localeCompare(a.closed_at) || a.number - b.number);
      else cartes.sort((a, b) => nomsEtiquettes(b).includes("bloquant") - nomsEtiquettes(a).includes("bloquant") || a.number - b.number);
      const nouvelle = WEB + "/issues/new?template=carte.md" + (c.etiquette ? "&labels=" + encodeURIComponent(c.etiquette) : "");
      const col = el("section", { class: "colonne", "data-colonne": c.id },
        el("h2", {}, c.titre, el("span", { class: "compte" }, String(cartes.length))),
        ...cartes.map(vignette),
        c.raison ? null : el("a", { class: "ajouter", href: nouvelle, target: "_blank", rel: "noopener" }, "+ Ajouter une carte"));
      if (jeton) {
        col.addEventListener("dragover", (e) => { e.preventDefault(); col.classList.add("cible"); });
        col.addEventListener("dragleave", (e) => { if (!col.contains(e.relatedTarget)) col.classList.remove("cible"); });
        col.addEventListener("drop", (e) => {
          e.preventDefault();
          col.classList.remove("cible");
          deplacer(+e.dataTransfer.getData("text/plain"), c.id);
        });
      }
      return col;
    }));
  }

  // ---------- Carte ouverte ----------
  function ouvrir(numero) {
    const issue = issues.find((x) => x.number === numero);
    if (!issue) return;
    ouverte = numero;
    $("carte-titre").textContent = "#" + numero + " " + titreCourt(issue.title);
    $("carte-github").href = issue.html_url;
    $("carte-photo").href = issue.html_url + "#new_comment_field";
    $("carte-colonne").replaceChildren(...COLONNES.map((c) => new Option(c.titre, c.id)));
    $("carte-colonne").value = colonneDe(issue);
    $("carte-colonne").disabled = !jeton;
    $("carte-commenter").hidden = !jeton;
    const corps = el("div", {}, htmlSur(issue.body_html || "<p>Carte sans description.</p>"));
    const cochables = [...corps.querySelectorAll("input.task-list-item-checkbox")];
    const alignees = cochables.length === cases(issue.body).length;
    cochables.forEach((c, n) => {
      c.disabled = !(jeton && alignees);
      c.addEventListener("change", () => cocher(numero, n, c));
    });
    const notes = (commentaires.get(numero) || []).map((c) => el("article", { class: "note" },
      el("p", { class: "quand" }, new Date(c.created_at).toLocaleDateString("fr-CA", { dateStyle: "long" }) + " · " + c.user.login),
      htmlSur(c.body_html)));
    $("carte-corps").replaceChildren(corps, ...notes);
    if (!$("carte").open) $("carte").showModal();
  }
  async function cocher(numero, n, boite) {
    const voulue = boite.checked;
    boite.disabled = true;
    try {
      const fraiche = await (await api("/issues/" + numero)).json();
      const actuelle = cases(fraiche.body)[n];
      const affichee = issues.find((x) => x.number === numero);
      if (!actuelle || cases(fraiche.body).length !== cases(affichee.body).length) {
        await charger();
        ouvrir(numero);
        message("La carte avait changé sur GitHub. Elle est à jour : recoche la tâche.", true);
        return;
      }
      if (actuelle.cochee !== voulue) await modifier(fraiche, { body: basculerCase(fraiche.body, n) });
      dessiner();
    } catch (e) { boite.checked = !voulue; message(e.message, true); }
    boite.disabled = false;
  }

  // ---------- Décisions et pièces (lues directement dans Git) ----------
  const chargees = {};
  async function brut(chemin) {
    const r = await fetch(BRUT + chemin.split("/").map(encodeURIComponent).join("/"), { cache: "no-cache" });
    if (!r.ok) throw new Error(chemin + " est introuvable dans la branche main.");
    return r;
  }
  async function decisions() {
    const liste = lireDecisions(await (await brut("docs/decisions.md")).text());
    $("decisions").replaceChildren(...liste.map((d) => el("article",
      { class: "decision" + (/^En vigueur/.test(d.statut) ? "" : " autre") },
      el("p", { class: "quand" }, d.id + " · " + d.date),
      el("h2", {}, d.titre.replace(/`/g, "")),
      el("p", {}, d.pourquoi.replace(/`/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")),
      el("p", { class: "pied" }, el("span", { class: "zone" }, d.statut),
        ...d.cartes.map((n) => el("button", { class: "lien", onclick: () => ouvrir(n) }, "#" + n))))));
  }
  async function pieces() {
    const liste = await (await brut("cad/catalogue.json")).json();
    const lien = (p) => p.split("/").map(encodeURIComponent).join("/");
    const dossiers = [...new Set(liste.map((p) => p.dossier))];
    $("pieces").replaceChildren(...dossiers.map((d) => el("section", {},
      el("h2", { class: "dossier" }, d.split("/").pop()),
      el("div", { class: "grille petites" }, ...liste.filter((p) => p.dossier === d).map((p) =>
        el("a", { class: "piece", href: WEB + "/blob/main/" + lien(p.fichier), target: "_blank", rel: "noopener" },
          p.apercu ? el("img", { src: BRUT + lien(p.apercu), alt: "Aperçu de " + p.nom, loading: "lazy" })
            : el("span", { class: "sans-image" }, "Pas d'aperçu"),
          el("span", { class: "titre" }, p.nom), el("span", { class: "pied" }, p.type)))))));
  }
  // La carte s'ouvre par-dessus la maquette si GitHub l'a déjà fournie, sinon sur GitHub.
  const ouvrirCarte = (n) => (issues.some((x) => x.number === n) ? ouvrir(n) : window.open(WEB + "/issues/" + n, "_blank", "noopener"));
  const maquette = () => Maquette.charger({ el, ouvrirCarte });
  const sections = { tableau: null, maquette, decisions, pieces };
  async function montrer(nom) {
    for (const s of Object.keys(sections)) {
      $("vue-" + s).hidden = s !== nom;
      $("onglet-" + s).setAttribute("aria-selected", String(s === nom));
    }
    $("recherche").hidden = $("filtre-zone").hidden = nom !== "tableau";
    if (sections[nom] && !chargees[nom]) {
      try { await sections[nom](); chargees[nom] = true; message(""); }
      catch (e) { message(e instanceof TypeError ? "Impossible de joindre GitHub. Vérifie ta connexion." : e.message, true); }
    }
  }

  // ---------- Événements ----------
  for (const s of Object.keys(sections)) $("onglet-" + s).onclick = () => montrer(s);
  $("actualiser").onclick = () => {
    delete chargees.decisions; delete chargees.pieces;
    charger();
    montrer(Object.keys(sections).find((s) => !$("vue-" + s).hidden));
  };
  $("recherche").oninput = dessiner;
  $("filtre-zone").onchange = dessiner;
  $("carte-fermer").onclick = () => $("carte").close();
  $("carte").onclick = (e) => { if (e.target === $("carte")) $("carte").close(); };
  $("carte-colonne").onchange = async (e) => { const n = ouverte; await deplacer(n, e.target.value); if (ouverte === n && $("carte").open) ouvrir(n); };
  $("carte-commenter").onsubmit = async (e) => {
    e.preventDefault();
    const n = ouverte;
    const bouton = e.target.querySelector("button");
    bouton.disabled = true;
    try {
      const c = await (await api("/issues/" + n + "/comments", { method: "POST", corps: { body: $("carte-commentaire").value } })).json();
      commentaires.set(n, [...(commentaires.get(n) || []), c]);
      $("carte-commentaire").value = "";
      dessiner();
      if (ouverte === n) ouvrir(n);
    } catch (err) { message(err.message, true); }
    bouton.disabled = false;
  };
  function etatConnexion() { $("connexion").textContent = jeton ? "Désactiver l'édition" : "Activer l'édition"; }
  function garderJeton(v) {
    jeton = v;
    try { v ? localStorage.setItem(CLE, v) : localStorage.removeItem(CLE); } catch { /* valable pour cette visite */ }
    etatConnexion();
    charger();
  }
  $("connexion").onclick = () => (jeton ? garderJeton("") : $("jeton").showModal());
  $("jeton-annuler").onclick = () => $("jeton").close();
  $("jeton-form").onsubmit = (e) => {
    e.preventDefault();
    const v = $("jeton-valeur").value.trim();
    $("jeton-valeur").value = "";
    $("jeton").close();
    if (v) garderJeton(v);
  };
  // Au retour sur l'onglet (ex. après avoir collé une photo sur GitHub), on recharge.
  document.addEventListener("visibilitychange", async () => {
    if (document.hidden || Date.now() - dernierChargement < (jeton ? 5000 : 120000)) return;
    const enEcriture = $("carte-commentaire").value;
    await charger();
    if ($("carte").open && !enEcriture) ouvrir(ouverte);
  });
  etatConnexion();
  charger();
  if (location.hash === "#maquette") montrer("maquette");
})();
