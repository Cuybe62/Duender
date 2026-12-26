// Maquette 3D simplifiée. Tout le contenu vient de maquette.json : pour faire
// évoluer la maquette, on modifie ce fichier, pas le code.
(function () {
  const $ = (id) => document.getElementById(id);
  const VUES = { iso: [0.65, 0.42], face: [0, 0], cote: [Math.PI / 2, 0], dessus: [0, Math.PI / 2 - 0.001] };

  // ---------- Vérification de maquette.json ----------
  const triplet = (v) => Array.isArray(v) && v.length === 3 && v.every(Number.isFinite);
  function verifier(d) {
    const erreurs = [];
    const ids = new Set();
    if (!d || !Array.isArray(d.modules) || !d.etats) return ["« etats » ou « modules » est absent"];
    d.modules.forEach((m, i) => {
      const ou = "module " + (m.id || "n° " + (i + 1));
      if (!m.id || !m.nom) erreurs.push(ou + " : « id » ou « nom » manquant");
      if (ids.has(m.id)) erreurs.push(ou + " : « id » utilisé deux fois");
      ids.add(m.id);
      if (!d.etats[m.etat]) erreurs.push(ou + " : état « " + m.etat + " » inconnu");
      if (!/^#[0-9a-f]{6}$/i.test(m.couleur || "")) erreurs.push(ou + " : couleur attendue sous la forme #rrggbb");
      if (!Array.isArray(m.formes) || !m.formes.length) { erreurs.push(ou + " : aucune forme"); return; }
      for (const f of m.formes) {
        const bon = f.type === "cylindre"
          ? triplet(f.centre) && f.rayon > 0 && f.longueur > 0 && "xyz".includes(f.axe || "?")
          : triplet(f.de) && triplet(f.a) && f.de.every((v, k) => v < f.a[k]);
        if (!bon) erreurs.push(ou + " : forme « " + (f.nom || "?") + " » invalide");
      }
    });
    return erreurs;
  }

  // ---------- Géométrie : liste de triangles [position, normale] ----------
  function boite(f) {
    const [a, b] = [f.de, f.a];
    const t = [];
    for (let axe = 0; axe < 3; axe++) {
      const [u, v] = [(axe + 1) % 3, (axe + 2) % 3];
      for (const cote of [0, 1]) {
        const n = [0, 0, 0];
        n[axe] = cote ? 1 : -1;
        const p = (pu, pv) => { const q = []; q[axe] = (cote ? b : a)[axe]; q[u] = (pu ? b : a)[u]; q[v] = (pv ? b : a)[v]; return q; };
        for (const s of [p(0, 0), p(1, 0), p(1, 1), p(0, 0), p(1, 1), p(0, 1)]) t.push(...s, ...n);
      }
    }
    return t;
  }
  function cylindre(f) {
    const axe = "xyz".indexOf(f.axe);
    const [u, v] = [(axe + 1) % 3, (axe + 2) % 3];
    const N = 24;
    const t = [];
    const p = (angle, r, h) => { const q = [...f.centre]; q[axe] += h; q[u] += r * Math.cos(angle); q[v] += r * Math.sin(angle); return q; };
    const radiale = (angle) => { const n = [0, 0, 0]; n[u] = Math.cos(angle); n[v] = Math.sin(angle); return n; };
    const h = f.longueur / 2;
    for (let i = 0; i < N; i++) {
      const [a, b] = [i * 2 * Math.PI / N, (i + 1) * 2 * Math.PI / N];
      const [na, nb] = [radiale(a), radiale(b)];
      t.push(...p(a, f.rayon, -h), ...na, ...p(b, f.rayon, -h), ...nb, ...p(b, f.rayon, h), ...nb);
      t.push(...p(a, f.rayon, -h), ...na, ...p(b, f.rayon, h), ...nb, ...p(a, f.rayon, h), ...na);
      for (const s of [-1, 1]) {
        const n = [0, 0, 0];
        n[axe] = s;
        t.push(...p(0, 0, s * h), ...n, ...p(a, f.rayon, s * h), ...n, ...p(b, f.rayon, s * h), ...n);
      }
    }
    return t;
  }
  function limites(f) {
    if (f.type !== "cylindre") return [f.de, f.a];
    const axe = "xyz".indexOf(f.axe);
    const demi = [0, 1, 2].map((k) => (k === axe ? f.longueur / 2 : f.rayon));
    return [f.centre.map((c, k) => c - demi[k]), f.centre.map((c, k) => c + demi[k])];
  }
  const rvb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

  // ---------- Rendu WebGL ----------
  const SOMMET = "attribute vec3 p,n;uniform mat4 m;uniform vec3 d;varying vec3 vn;void main(){vn=n;gl_Position=m*vec4(p+d,1.);}";
  const POINT = "precision mediump float;varying vec3 vn;uniform vec4 c;uniform vec3 l;uniform float s;void main(){float e=.62+.38*abs(dot(normalize(vn),l));gl_FragColor=vec4(mix(c.rgb*e,vec3(1.),s),c.a);}";
  function multiplier(a, b) {
    const r = new Float32Array(16);
    for (let c = 0; c < 4; c++) for (let l = 0; l < 4; l++) for (let k = 0; k < 4; k++) r[c * 4 + l] += a[k * 4 + l] * b[c * 4 + k];
    return r;
  }

  function creer(donnees, options) {
    const toile = $("maquette-toile");
    const gl = toile.getContext("webgl", { antialias: true, alpha: true });
    if (!gl) throw new Error("La 3D (WebGL) est désactivée dans ce navigateur.");
    const prog = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, SOMMET], [gl.FRAGMENT_SHADER, POINT]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, source);
      gl.compileShader(s);
      gl.attachShader(prog, s);
    }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error("La vue 3D n'a pas pu démarrer sur cet appareil.");
    gl.useProgram(prog);
    const U = Object.fromEntries(["m", "d", "c", "l", "s"].map((n) => [n, gl.getUniformLocation(prog, n)]));

    const formes = donnees.modules.flatMap((m) => m.formes.map((f) => {
      const t = f.type === "cylindre" ? cylindre(f) : boite(f);
      const tampon = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, tampon);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(t), gl.STATIC_DRAW);
      return { m, f, tampon, nb: t.length / 6, couleur: rvb(f.couleur || m.couleur), limites: limites(f), eclate: f.eclate || m.eclate || [0, 0, 0] };
    }));

    const visibles = new Set(donnees.modules.filter((m) => m.etat === "modelise").map((m) => m.id));
    let choisi = null;
    let ecart = 0;
    let [tour, haut] = VUES.iso;
    let zoom = 1;
    let demande = false;
    let base = null; // repère caméra du dernier rendu, réutilisé pour le clic

    function cadrage() {
      const vus = formes.filter((x) => visibles.has(x.m.id));
      if (!vus.length) return { centre: [0, 250, -150], rayon: 350 };
      const min = [0, 1, 2].map((k) => Math.min(...vus.map((x) => x.limites[0][k] + x.eclate[k] * ecart)));
      const max = [0, 1, 2].map((k) => Math.max(...vus.map((x) => x.limites[1][k] + x.eclate[k] * ecart)));
      return { centre: min.map((v, k) => (v + max[k]) / 2), rayon: Math.hypot(...min.map((v, k) => max[k] - v)) / 2 };
    }
    function rendre() {
      demande = false;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const [L, H] = [Math.round(toile.clientWidth * dpr), Math.round(toile.clientHeight * dpr)];
      if (!L || !H) return;
      if (toile.width !== L || toile.height !== H) { toile.width = L; toile.height = H; }
      gl.viewport(0, 0, L, H);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

      const { centre, rayon } = cadrage();
      const droite = [Math.cos(tour), 0, -Math.sin(tour)];
      const avant = [Math.sin(tour) * Math.cos(haut), Math.sin(haut), Math.cos(tour) * Math.cos(haut)]; // vers la caméra
      const dessus = [-Math.sin(tour) * Math.sin(haut), Math.cos(haut), -Math.cos(tour) * Math.sin(haut)];
      const demi = rayon * 0.88 / zoom; // projection orthographique, comme en dessin technique
      const [ex, ey] = L > H ? [demi * L / H, demi] : [demi, demi * H / L];
      const prof = rayon * 4;
      const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
      const vue = new Float32Array([droite[0], dessus[0], avant[0], 0, droite[1], dessus[1], avant[1], 0, droite[2], dessus[2], avant[2], 0,
        -dot(droite, centre), -dot(dessus, centre), -dot(avant, centre), 1]);
      const proj = new Float32Array([1 / ex, 0, 0, 0, 0, 1 / ey, 0, 0, 0, 0, -1 / prof, 0, 0, 0, 0, 1]);
      base = { droite, dessus, avant, centre, ex, ey };
      gl.uniformMatrix4fv(U.m, false, multiplier(proj, vue));
      const lum = [0.35, 0.85, 0.4];
      const n = Math.hypot(...lum);
      gl.uniform3fv(U.l, lum.map((v) => v / n));

      const opacite = (x) => (x.m.transparent ? 0.28 : x.m.etat === "modelise" ? 1 : 0.62) * (choisi && choisi !== x.m.id ? 0.35 : 1);
      const milieu = (x) => dot(avant, x.limites[0].map((v, k) => (v + x.limites[1][k]) / 2 + x.eclate[k] * ecart));
      const vus = formes.filter((x) => visibles.has(x.m.id));
      const pleins = vus.filter((x) => opacite(x) >= 1);
      const clairs = vus.filter((x) => opacite(x) < 1).sort((a, b) => milieu(a) - milieu(b));
      for (const x of [...pleins, ...clairs]) {
        const o = opacite(x);
        gl.depthMask(o >= 1);
        gl.bindBuffer(gl.ARRAY_BUFFER, x.tampon);
        const [ap, an] = [gl.getAttribLocation(prog, "p"), gl.getAttribLocation(prog, "n")];
        gl.enableVertexAttribArray(ap);
        gl.vertexAttribPointer(ap, 3, gl.FLOAT, false, 24, 0);
        gl.enableVertexAttribArray(an);
        gl.vertexAttribPointer(an, 3, gl.FLOAT, false, 24, 12);
        gl.uniform3fv(U.d, x.eclate.map((v) => v * ecart));
        gl.uniform4fv(U.c, [...x.couleur, o]);
        gl.uniform1f(U.s, choisi === x.m.id ? 0.12 : 0);
        gl.drawArrays(gl.TRIANGLES, 0, x.nb);
      }
      gl.depthMask(true);
    }
    function dessiner() { if (!demande) { demande = true; requestAnimationFrame(rendre); } }

    // Rayon parallèle à l'axe de vue, testé contre l'enveloppe de chaque forme.
    function viser(e) {
      if (!base) return null;
      const r = toile.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width * 2 - 1) * base.ex;
      const y = (1 - (e.clientY - r.top) / r.height * 2) * base.ey;
      const o = base.centre.map((c, k) => c + base.droite[k] * x + base.dessus[k] * y + base.avant[k] * 5000);
      let mieux = null;
      for (const s of formes) {
        if (!visibles.has(s.m.id)) continue;
        let [t0, t1] = [-Infinity, Infinity];
        for (let k = 0; k < 3; k++) {
          const dir = -base.avant[k];
          const [a, b] = [s.limites[0][k] + s.eclate[k] * ecart - o[k], s.limites[1][k] + s.eclate[k] * ecart - o[k]];
          if (Math.abs(dir) < 1e-9) { if (a > 0 || b < 0) t1 = -Infinity; continue; }
          t0 = Math.max(t0, Math.min(a / dir, b / dir));
          t1 = Math.min(t1, Math.max(a / dir, b / dir));
        }
        // Une vitre ne doit pas empêcher de cliquer ce qu'il y a derrière.
        const cout = t0 + (s.m.transparent ? 1e6 : 0);
        if (t0 <= t1 && (!mieux || cout < mieux.cout)) mieux = { cout, s };
      }
      return mieux && mieux.s;
    }

    // ---------- Panneau ----------
    function fiche(forme) {
      const m = donnees.modules.find((x) => x.id === choisi);
      const zone = $("maquette-fiche");
      if (!m) {
        zone.replaceChildren(options.el("p", { class: "quand" }, "Clique un module, dans la vue ou dans la liste, pour voir ses détails."));
        return;
      }
      const { el } = options;
      zone.replaceChildren(
        el("h2", {}, m.nom),
        forme ? el("p", { class: "quand" }, "Élément cliqué : " + forme) : "",
        el("p", {}, m.description || ""),
        m.positionIllustrative ? el("p", { class: "avis" }, "Position et dimensions illustratives : rien n'est encore décidé.") : "",
        el("p", { class: "pied" }, el("span", { class: "zone" }, donnees.etats[m.etat]),
          ...(m.decisions || []).map((d) => el("span", { class: "zone" }, d)),
          ...(m.cartes || []).map((n) => el("button", { class: "lien", onclick: () => options.ouvrirCarte(n) }, "#" + n))),
        m.cad ? el("p", { class: "quand" }, "CAO : DuenderMG/" + m.cad) : "");
    }
    function choisir(id, forme) {
      choisi = id;
      fiche(forme);
      for (const b of $("maquette-liste").querySelectorAll("button")) b.setAttribute("aria-pressed", String(b.dataset.id === id));
      dessiner();
    }
    function liste() {
      const { el } = options;
      $("maquette-liste").replaceChildren(...Object.entries(donnees.etats).map(([etat, titre]) => {
        const mods = donnees.modules.filter((m) => m.etat === etat);
        if (!mods.length) return "";
        const tous = mods.every((m) => visibles.has(m.id));
        const basculer = (ms, oui) => { for (const m of ms) { oui ? visibles.add(m.id) : visibles.delete(m.id); if (!oui && choisi === m.id) choisir(null); } liste(); dessiner(); };
        return el("fieldset", {},
          el("legend", {}, el("label", {}, el("input", { type: "checkbox", checked: tous, onchange: (e) => basculer(mods, e.target.checked) }), " " + titre)),
          ...mods.map((m) => {
            const pastille = el("span", { class: "pastille" });
            pastille.style.background = m.couleur;
            return el("div", { class: "module" },
              el("input", { type: "checkbox", checked: visibles.has(m.id), "aria-label": "Afficher " + m.nom, onchange: (e) => basculer([m], e.target.checked) }),
              el("button", { "data-id": m.id, "aria-pressed": String(choisi === m.id), onclick: () => { if (!visibles.has(m.id)) { visibles.add(m.id); } choisir(choisi === m.id ? null : m.id); liste(); } }, pastille, m.nom));
          }));
      }));
    }

    // ---------- Souris, doigt, clavier ----------
    const pointeurs = new Map();
    let deplace = 0;
    toile.onpointerdown = (e) => { toile.setPointerCapture(e.pointerId); pointeurs.set(e.pointerId, [e.clientX, e.clientY]); if (pointeurs.size === 1) deplace = 0; else deplace = 99; };
    toile.onpointermove = (e) => {
      const avantP = pointeurs.get(e.pointerId);
      if (!avantP) return;
      const [dx, dy] = [e.clientX - avantP[0], e.clientY - avantP[1]];
      if (pointeurs.size === 2) {
        const autre = [...pointeurs].find(([id]) => id !== e.pointerId)[1];
        const d0 = Math.hypot(avantP[0] - autre[0], avantP[1] - autre[1]);
        const d1 = Math.hypot(e.clientX - autre[0], e.clientY - autre[1]);
        if (d0 > 0) zoomer(d1 / d0);
      } else { tour -= dx * 0.008; haut = Math.max(-1.57, Math.min(1.57, haut + dy * 0.008)); }
      deplace += Math.abs(dx) + Math.abs(dy);
      pointeurs.set(e.pointerId, [e.clientX, e.clientY]);
      dessiner();
    };
    toile.onpointerup = (e) => {
      pointeurs.delete(e.pointerId);
      if (deplace < 5) { const s = viser(e); choisir(s ? s.m.id : null, s && s.f.nom); }
    };
    toile.onpointercancel = (e) => pointeurs.delete(e.pointerId);
    function zoomer(f) { zoom = Math.max(0.5, Math.min(8, zoom * f)); dessiner(); }
    toile.addEventListener("wheel", (e) => { e.preventDefault(); zoomer(Math.exp(-e.deltaY * 0.0012)); }, { passive: false });
    toile.onkeydown = (e) => {
      const pas = { ArrowLeft: [0.1, 0], ArrowRight: [-0.1, 0], ArrowUp: [0, 0.1], ArrowDown: [0, -0.1] }[e.key];
      if (pas) { tour += pas[0]; haut = Math.max(-1.57, Math.min(1.57, haut + pas[1])); dessiner(); }
      else if (e.key === "+" || e.key === "=") zoomer(1.15);
      else if (e.key === "-") zoomer(1 / 1.15);
      else return;
      e.preventDefault();
    };
    for (const b of document.querySelectorAll("[data-vue]")) b.onclick = () => { [tour, haut] = VUES[b.dataset.vue]; zoom = 1; dessiner(); };
    $("maquette-ecart").oninput = (e) => { ecart = e.target.value / 100; dessiner(); };
    new ResizeObserver(dessiner).observe(toile);

    $("maquette-date").textContent = "Mise à jour : " + donnees.maj;
    liste();
    fiche();
    dessiner();
  }

  window.Maquette = {
    verifier,
    async charger(options) {
      const r = await fetch("maquette.json", { cache: "no-cache" });
      if (!r.ok) throw new Error("maquette.json est introuvable.");
      let donnees;
      try { donnees = await r.json(); } catch (e) { throw new Error("maquette.json contient une erreur de syntaxe : " + e.message); }
      const erreurs = verifier(donnees);
      if (erreurs.length) throw new Error("maquette.json à corriger : " + erreurs.join(" ; "));
      creer(donnees, options);
    },
  };
})();
