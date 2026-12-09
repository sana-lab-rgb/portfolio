/* =====================================================================
   PORTFOLIO SANA TARAFI : moteur de zoom infini et rendu des contenus
   Aucun texte ici : tout vient de contenu.js.
   ===================================================================== */
(function () {
  'use strict';

  var C = window.PORTFOLIO;
  var BROUILLON = /[?&]brouillon\b/.test(location.search);
  var PRINT = document.body.classList.contains('page-print');
  var REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (BROUILLON) document.documentElement.classList.add('brouillon');

  /* ================================================================
     1. OUTILS DE TEXTE
     ================================================================ */
  var TODO = /\[À COMPLÉTER PAR SANA\s*:\s*([^\]]*)\]/g;
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function todoOnly(s) { return typeof s === 'string' && s.replace(TODO, '').trim() === ''; }
  function vis(s) { return s != null && s !== '' && (BROUILLON || !todoOnly(s)); }
  function fmt(s) {
    if (s == null) return '';
    return esc(s)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(TODO, function (m, q) {
        return '<span class="todo"><span class="todo__tag">À compléter</span>' + q.trim() + '</span>';
      });
  }
  function paras(x) {
    if (x == null) return '';
    var arr = Array.isArray(x) ? x : [x];
    return arr.filter(vis).map(function (s) { return '<p>' + fmt(s) + '</p>'; }).join('');
  }
  function list(x, cls) {
    if (!x) return '';
    var items = x.filter(vis);
    if (!items.length) return '';
    return '<ul class="' + (cls || 'list') + '">' + items.map(function (s) { return '<li>' + fmt(s) + '</li>'; }).join('') + '</ul>';
  }
  function piste(x) {
    if (!BROUILLON || !x || (Array.isArray(x) && !x.length)) return '';
    var body = Array.isArray(x) ? '<ul>' + x.map(function (s) { return '<li>' + fmt(s) + '</li>'; }).join('') + '</ul>' : '<p>' + fmt(x) + '</p>';
    return '<aside class="piste"><span class="piste__tag">Piste proposée, à valider</span>' + body + '</aside>';
  }
  function countTodos() {
    var m = JSON.stringify(C).match(/\[À COMPLÉTER PAR SANA/g);
    return m ? m.length : 0;
  }

  var SK = C.competences;
  var FAM = {};
  C.familles.forEach(function (f) { FAM[f.id] = f; });
  var FCLS = { communication: 'com', personnalite: 'per', agilite: 'agi' };
  var SKILL_IDS = [];
  C.familles.forEach(function (f) { SKILL_IDS = SKILL_IDS.concat(f.competences); });
  var LEVELS = ['Débutant', 'Intermédiaire', 'Confirmé'];

  /* ================================================================
     2. PREUVES : détection des images présentes dans preuves/
     ================================================================ */
  var PROOF = {};
  function detectProofs() {
    var exts = ['jpg', 'png'];
    return Promise.all(C.preuves.map(function (p) {
      PROOF[p.id] = { data: p, src: null };
      return new Promise(function (resolve) {
        var i = 0;
        (function tryNext() {
          if (i >= exts.length) return resolve();
          var src = 'preuves/' + p.fichier + '.' + exts[i++];
          var img = new Image();
          var done = false;
          var timer = setTimeout(function () { if (!done) { done = true; tryNext(); } }, 2500);
          img.onload = function () { if (done) return; done = true; clearTimeout(timer); PROOF[p.id].src = src; PROOF[p.id].ratio = img.naturalWidth / img.naturalHeight; resolve(); };
          img.onerror = function () { if (done) return; done = true; clearTimeout(timer); tryNext(); };
          img.src = src;
        })();
      });
    }));
  }
  function proofShown(id) { var p = PROOF[id]; return !!(p && (p.src || BROUILLON)); }
  function skillProofs(skId) { return (SK[skId].preuves || []).filter(proofShown); }

  /* ================================================================
     3. RENDU HTML DES BLOCS (partagé par le site et la version imprimable)
     ================================================================ */
  function chipsSkills(ids) {
    return (ids || []).filter(function (id) { return SK[id]; }).map(function (id) {
      return '<button type="button" class="chip chip--' + FCLS[SK[id].famille] + '" data-goto="skill-' + id + '">' + esc(SK[id].court) + '</button>';
    }).join('');
  }

  function gauge(niv, compact) {
    var d = niv && niv.depart, a = niv && niv.actuel;
    if (!d && !a) {
      if (!BROUILLON) return '';
      return '<div class="gauge gauge--unknown' + (compact ? ' gauge--compact' : '') + '">' +
        '<div class="gauge__segs">' + LEVELS.map(function () { return '<span class="gauge__seg"></span>'; }).join('') + '</div>' +
        '<div class="gauge__labels">' + LEVELS.map(function (l) { return '<span>' + l + '</span>'; }).join('') + '</div>' +
        '<span class="todo"><span class="todo__tag">À compléter</span>niveau de départ et niveau actuel</span></div>';
    }
    return '<div class="gauge' + (compact ? ' gauge--compact' : '') + '" role="img" aria-label="Niveau de départ : ' + (d ? LEVELS[d - 1] : 'non précisé') + ', niveau actuel : ' + (a ? LEVELS[a - 1] : 'non précisé') + '">' +
      '<div class="gauge__segs">' + LEVELS.map(function (l, i) {
        var c = 'gauge__seg';
        if (a && i < a) c += ' is-fill';
        if (d && i === d - 1) c += ' is-start';
        return '<span class="' + c + '" style="--i:' + i + '"></span>';
      }).join('') + '</div>' +
      '<div class="gauge__labels">' + LEVELS.map(function (l) { return '<span>' + l + '</span>'; }).join('') + '</div>' +
      '<div class="gauge__legend"><span><i class="lg-start"></i>Point de départ</span><span><i class="lg-now"></i>Aujourd’hui</span></div></div>';
  }

  /* ---------- Noyau (couverture) ---------- */
  function renderCore() {
    var id = C.identite;
    var acc = vis(id.accroche) ? '<p class="core__hook">' + fmt(id.accroche) + '</p>' : '';
    acc += piste(id.pisteAccroche);
    return '<div class="core">' +
      '<div class="core__eyebrow"><span class="dot"></span>' + esc(id.titre) + ' · ' + esc(id.sousTitre) + '</div>' +
      '<h1 class="core__name">' + esc(id.prenom) + ' <span>' + esc(id.nom) + '</span></h1>' +
      '<p class="core__formation">' + esc(id.formation) + '<br><span>' + esc(id.ecole) + ' · ' + esc(id.annee) + '</span></p>' +
      acc +
      '<div class="core__fns">' + C.fonctions.map(function (f, i) {
        return '<button type="button" class="fn" data-goto="zone-' + f.zones[0] + '"><span class="fn__n">0' + (i + 1) + '</span><span class="fn__t">Outil ' + (/^[aeiouéè]/i.test(f.nom) ? 'd’' : 'de ') + esc(f.nom.toLowerCase()) + '</span><span class="fn__d">' + esc(f.texte) + '</span></button>';
      }).join('') + '</div>' +
      '<div class="core__actions"><button type="button" class="btn btn--primary core__start" data-action="start">Commencer le parcours guidé <span aria-hidden="true">→</span></button>' +
      '<span class="core__tip">ou cliquez sur une zone</span></div>' +
      '</div>';
  }

  function renderZoneLabel(z) {
    return '<div class="zlabel"><span class="zlabel__num">' + z.num + '</span>' +
      '<h2 class="zlabel__title">' + esc(z.titre) + '</h2>' +
      '<p class="zlabel__desc">' + esc(z.desc) + '</p>' +
      '<span class="zlabel__hint"><i></i>Zoomer pour découvrir</span></div>';
  }

  function zoneHead(num, title, sub) {
    return '<header class="zhead"><span class="zhead__num">' + num + '</span><div><h2>' + esc(title) + '</h2>' + (sub ? '<p>' + sub + '</p>' : '') + '</div></header>';
  }

  /* ---------- Zone 1 : Qui je suis ---------- */
  function renderQui() {
    var q = C.quiJeSuis, d = q.disc;
    var discGrid = [['D', 'Dominance'], ['I', 'Influence'], ['S', 'Stabilité'], ['C', 'Conformité']].map(function (x) {
      var on = d.dominants.indexOf(x[0]) >= 0;
      return '<div class="disc__q' + (on ? ' is-on' : '') + '"><b>' + x[0] + '</b><span>' + x[1] + '</span></div>';
    }).join('');
    var proofBtn = proofShown(d.preuve) ? '<button type="button" class="link" data-goto="pr-leadership-' + d.preuve + '">Voir le résultat du test →</button>' : '';
    return '<div class="panel qui">' +
      zoneHead('01', 'Qui je suis', 'Outil de présentation') +
      '<div class="qui__grid">' +
      '<section class="qui__col qui__col--main"><h3 class="h-label">En bref</h3>' + paras(q.enBref) +
      '<h3 class="h-label">Ce qui me fait avancer</h3>' + paras(q.moteur) +
      (C.identite.linkedin ? '<p class="qui__contact"><a href="' + esc(C.identite.linkedin) + '" target="_blank" rel="noopener">LinkedIn : sana-tarafi ↗</a></p>' : '') +
      '</section>' +
      '<section class="qui__col qui__col--disc"><h3 class="h-label">Mon profil DISC</h3>' +
      '<div class="disc">' + discGrid + '</div>' +
      paras([d.intro, d.resultat, d.lecture]) + piste(d.piste) + proofBtn +
      '<button type="button" class="link" data-goto="skill-leadership">Lien avec ma compétence leadership →</button>' +
      '</section>' +
      '<section class="qui__col"><h3 class="h-label">Langues</h3><div class="langs">' +
      q.langues.map(function (l) { return '<div class="lang"><b>' + esc(l.nom) + '</b><span>' + esc(l.niveau) + '</span></div>'; }).join('') + '</div>' +
      '<h3 class="h-label">Certifications et outils</h3>' + list(q.outils, 'list list--tight') +
      '<h3 class="h-label">En dehors des études</h3><div class="tags">' +
      q.interets.map(function (i) { return '<span class="tagi"><b>' + esc(i.nom) + '</b> ' + esc(i.detail) + '</span>'; }).join('') + '</div>' +
      '<p class="qui__envies">' + fmt(q.envies) + '</p>' +
      '</section></div></div>';
  }

  /* ---------- Zone 2 : Parcours ---------- */
  var YEARS = ['2022', '2022-23', '2023-24', '2024-25', '2025-26', '2026-27', '2027-28'];
  function renderParcours() {
    var P = C.parcours;
    function cell(items, rowCls) {
      var byCol = {};
      items.forEach(function (it) { (byCol[it.col] = byCol[it.col] || []).push(it); });
      return Object.keys(byCol).map(function (col) {
        var its = byCol[col], first = its[0];
        return '<div class="tl__cell" style="grid-column:' + col + ' / span ' + (first.span || 1) + '">' +
          its.map(function (it) { return '<div class="slot slot--step" data-slot="' + it.id + '"></div>'; }).join('') + '</div>';
      }).join('');
    }
    return '<div class="panel parcours">' +
      zoneHead('02', 'Mon parcours', 'Formation, expériences professionnelles et projets personnels : les trois sphères de mon e-portfolio') +
      '<div class="tl">' +
      '<div class="tl__row tl__row--years"><span class="tl__label"></span><div class="tl__grid">' + YEARS.map(function (y) { return '<span class="tl__year">' + y + '</span>'; }).join('') + '</div></div>' +
      '<div class="tl__axis" aria-hidden="true"></div>' +
      '<div class="tl__row"><span class="tl__label"><i class="sph sph--f"></i>Formation</span><div class="tl__grid">' + cell(P.formation) + '</div></div>' +
      '<div class="tl__row"><span class="tl__label"><i class="sph sph--e"></i>Expériences professionnelles</span><div class="tl__grid">' + cell(P.experiences) + '</div></div>' +
      '<div class="tl__row tl__row--free"><span class="tl__label"><i class="sph sph--p"></i>Projets personnels et engagements</span><div class="tl__free">' +
      P.projets.map(function (it) { return '<div class="slot slot--step" data-slot="' + it.id + '"></div>'; }).join('') + '</div></div>' +
      '</div></div>';
  }

  function renderStep(it, kind) {
    var badge = it.avenir ? '<span class="step__badge">À venir</span>' : '';
    return '<article class="step step--' + kind + (it.avenir ? ' step--avenir' : '') + '">' +
      '<div class="step__top">' + (vis(it.annee) ? '<span class="step__year">' + fmt(it.annee) + '</span>' : '<span></span>') + badge + '</div>' +
      '<h3 class="step__title">' + fmt(it.titre) + '</h3>' +
      (vis(it.lieu) ? '<p class="step__place">' + fmt(it.lieu) + '</p>' : '') +
      '<div class="deep">' +
      (it.option ? '<p class="step__opt">' + fmt(it.option) + '</p>' : '') +
      list(it.details, 'list list--step') +
      (it.competences && it.competences.length ? '<div class="step__skills"><span>Compétences mobilisées</span><div>' + chipsSkills(it.competences) + '</div></div>' : '') +
      '</div></article>';
  }

  function renderCoherence() {
    var c = C.parcours.coherence;
    var vir = c.virages.filter(function (v) { return true; }).map(function (v) {
      return '<li class="vir"><span class="vir__from">' + esc(v.de) + '</span><span class="vir__arrow" aria-hidden="true"></span><span class="vir__to">' + esc(v.vers) + '</span>' +
        (vis(v.pourquoi) ? '<p class="vir__why">' + fmt(v.pourquoi) + '</p>' : '') + '</li>';
    }).join('');
    return '<div class="panel coh">' +
      '<div class="coh__grid">' +
      '<section class="coh__a"><span class="h-label">Consigne : cohérence du parcours</span><h3 class="coh__title">' + esc(c.titre) + '</h3>' +
      '<p>' + fmt(c.constat) + '</p><p class="coh__fil">' + fmt(c.fil) + '</p>' +
      '<ul class="virs">' + vir + '</ul></section>' +
      '<section class="coh__b"><span class="h-label">Ce que cela m’apporte</span>' +
      '<div class="piles">' + c.piles.map(function (p, i) {
        return '<div class="pile pile--' + i + '"><b>' + esc(p.nom) + '</b>' + p.items.map(function (s) { return '<span>' + esc(s) + '</span>'; }).join('') + '</div>';
      }).join('') + '</div>' +
      '<p>' + fmt(c.apport) + '</p></section>' +
      '</div></div>';
  }

  /* ---------- Zone 3 : Compétences ---------- */
  function constellationLayout(fam) {
    var n = fam.competences.length, m = fam.autres.length;
    var start = n === 4 ? -135 : -90;
    var ret = [];
    for (var i = 0; i < n; i++) ret.push(start + i * 360 / n);
    var gaps = ret.map(function (a, i) { return [a, i + 1 < n ? ret[i + 1] : ret[0] + 360, 0]; });
    for (var j = 0; j < m; j++) gaps[(j * 2 + 1) % n][2]++;
    var disc = [];
    gaps.forEach(function (g) {
      for (var k = 0; k < g[2]; k++) disc.push(g[0] + (g[1] - g[0]) * (k + 1) / (g[2] + 1));
    });
    return { ret: ret, disc: disc };
  }
  function pol(a, r) { var t = a * Math.PI / 180; return [50 + r * Math.cos(t), 50 + r * Math.sin(t)]; }

  function renderConstellation(fam) {
    var L = constellationLayout(fam), f = FCLS[fam.id];
    var RR = 30, RD = 41;
    var lines = '', items = '';
    fam.competences.forEach(function (id, i) {
      var p = pol(L.ret[i], RR);
      lines += '<line x1="50" y1="50" x2="' + p[0].toFixed(2) + '" y2="' + p[1].toFixed(2) + '" class="cl-main"/>';
      items += '<div class="slot slot--skill" data-slot="skill-' + id + '" style="left:' + p[0].toFixed(2) + '%;top:' + p[1].toFixed(2) + '%"></div>';
    });
    fam.autres.forEach(function (o, i) {
      var a = L.disc[i];
      var p = pol(a, RD), pin = pol(a, 13);
      lines += '<line x1="' + pin[0].toFixed(2) + '" y1="' + pin[1].toFixed(2) + '" x2="' + p[0].toFixed(2) + '" y2="' + p[1].toFixed(2) + '" class="cl-minor"/>';
      items += '<div class="minor" style="left:' + p[0].toFixed(2) + '%;top:' + p[1].toFixed(2) + '%"><i></i><b>' + esc(o.nom) + '</b><span>' + esc(o.mention) + '</span>' +
        (BROUILLON && o.piste ? '<em class="minor__piste">' + esc(o.piste) + '</em>' : '') + '</div>';
    });
    // liens entre compétences approfondies (anneau)
    for (var i = 0; i < fam.competences.length; i++) {
      var a = pol(L.ret[i], RR), b = pol(L.ret[(i + 1) % fam.competences.length], RR);
      lines += '<line x1="' + a[0].toFixed(2) + '" y1="' + a[1].toFixed(2) + '" x2="' + b[0].toFixed(2) + '" y2="' + b[1].toFixed(2) + '" class="cl-ring"/>';
    }
    return '<div class="const fam-' + f + '">' +
      '<svg class="const__svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><circle cx="50" cy="50" r="' + RR + '" class="cl-orbit"/><circle cx="50" cy="50" r="' + RD + '" class="cl-orbit cl-orbit--outer"/>' + lines + '</svg>' +
      '<div class="const__center"><span class="const__k">Famille</span><h3>' + esc(fam.nom) + '</h3><span class="const__n">' + fam.competences.length + ' compétences approfondies</span></div>' +
      items + '</div>';
  }

  function renderSkill(id) {
    var sk = SK[id], f = FCLS[sk.famille];
    return '<article class="skill fam-' + f + '" data-skill="' + id + '">' +
      '<div class="skill__face" aria-hidden="true"><div class="skill__orb"></div>' +
      '<span class="skill__fam">' + esc(FAM[sk.famille].nom) + '</span>' +
      '<strong class="skill__short">' + esc(sk.court) + '</strong>' +
      '<span class="skill__seen">✓ explorée</span></div>' +
      '<div class="skill__card">' +
      '<header class="skill__head"><span class="tag tag--' + f + '">' + esc(FAM[sk.famille].nom) + '</span>' +
      '<h3>' + esc(sk.nom) + '</h3><p class="skill__sub">' + esc(sk.sousTitre) + '</p></header>' +
      '<p class="skill__def">' + fmt(sk.definition) + '</p>' +
      gauge(sk.niveau, true) +
      '<div class="skill__src"><span class="h-label">Expériences sources</span><div class="skill__srcs">' +
      sk.sources.map(function (s) { return '<span class="src">' + esc(C.sources[s] || s) + '</span>'; }).join('') + '</div></div>' +
      '<div class="skill__fichehead"><span class="h-label">Fiche détaillée</span><button type="button" class="link" data-goto="fiche-' + id + '">Ouvrir la fiche →</button></div>' +
      '<div class="slot slot--fiche" data-slot="fiche-' + id + '"></div>' +
      '</div></article>';
  }

  function rub(n, title, body, cls) {
    if (!body) return '';
    return '<section class="rub ' + (cls || '') + '"><h4 class="rub__h"><span class="rub__n">' + (n < 10 ? '0' : '') + n + '</span>' + title + '</h4>' + body + '</section>';
  }

  function renderFiche(id, idx, printMode) {
    var sk = SK[id], f = FCLS[sk.famille], P = sk.pistes || {};
    var v = idx % 3;
    var lvl = (gauge(sk.niveau) + paras(sk.niveau && sk.niveau.justification) + piste(P.niveau));
    var plan = list(sk.plan && sk.plan.length ? sk.plan : ['[À COMPLÉTER PAR SANA : tes actions concrètes et datées]'], 'list list--plan') + piste(P.plan);
    var shown = skillProofs(id);
    var proofs = '';
    if (shown.length) {
      proofs = '<div class="proofs proofs--' + shown.length + '">' + shown.map(function (pid) {
        return printMode ? renderProof(pid, id, true) : '<div class="slot slot--proof" data-slot="pr-' + id + '-' + pid + '"></div>';
      }).join('') + '</div>';
    }
    var proofTxt = (shown.length ? '' : '<span class="nonvis">Preuve non visuelle</span>') + paras(sk.preuveTexte);
    var situation = rub(4, 'Une situation concrète', paras(sk.situation) + (sk.complement ? '<p class="rub__note">' + fmt(sk.complement) + '</p>' : ''), 'rub--situation');
    var rest = [
      rub(2, 'Attendus professionnels', paras(sk.attendus), 'rub--attendus'),
      rub(3, 'Mon point de départ', paras(sk.depart) + piste(P.depart)),
      v === 2 ? '' : situation,
      rub(5, 'Mon analyse réflexive', paras(sk.analyse) + piste(P.analyse)),
      rub(6, 'Mon niveau de maîtrise', lvl),
      rub(7, 'Mon évolution', paras(sk.evolution)),
      rub(8, 'Mes axes d’amélioration', paras(sk.axes) + piste(P.axes)),
      rub(9, 'Mon plan d’action', plan)
    ].join('');
    var head = '<header class="fiche__head"><span class="rub__n">01</span><div>' +
      '<span class="tag tag--' + f + '">' + esc(FAM[sk.famille].nom) + ' · Fiche détaillée</span>' +
      '<h3>' + esc(sk.nom) + '</h3><p class="fiche__def">' + fmt(sk.definition) + '</p></div></header>';
    return '<article class="fiche fiche--v' + v + ' fam-' + f + '">' + head +
      (v === 2 ? '<div class="fiche__lead">' + situation + '</div>' : '') +
      '<div class="fiche__body">' + rest + '</div>' +
      '<div class="fiche__proof">' + rub(10, 'Ma preuve', proofs + proofTxt, 'rub--preuve') + '</div>' +
      '</article>';
  }

  function renderProof(pid, skId, inline) {
    var P = PROOF[pid], p = P.data;
    var media = P.src
      ? '<img src="' + esc(P.src) + '" alt="' + esc(p.titre) + '" loading="lazy">'
      : '<div class="proof__ph"><span>Emplacement prévu</span><code>preuves/' + esc(p.fichier) + '.jpg</code></div>';
    return '<figure class="proof' + (P.src ? '' : ' proof--missing') + (inline ? ' proof--inline' : '') + '">' +
      '<div class="proof__media">' + media + '</div>' +
      '<figcaption class="proof__cap"><span class="h-label">Preuve</span><h4>' + esc(p.titre) + '</h4>' +
      (vis(p.legende) ? '<p class="proof__leg">' + fmt(p.legende) + '</p>' : '') +
      '<p class="proof__dem"><b>Ce que cette preuve démontre</b>' + fmt(p.demontre) + '</p>' +
      '<div class="proof__skills"><span>Compétences illustrées</span><div>' + chipsSkills(p.competences) + '</div></div>' +
      '</figcaption></figure>';
  }

  function renderSocle() {
    var s = C.socle;
    return '<div class="panel card3 card3--socle">' +
      '<span class="h-label">Savoirs, savoir-faire, savoir-être</span><h3 class="card3__title">' + esc(s.titre) + '</h3>' +
      '<div class="socle">' +
      '<section><h4><i class="ic ic--k"></i>Connaissances</h4>' + list(s.connaissances, 'list list--tight') + '</section>' +
      '<section><h4><i class="ic ic--sf"></i>Savoir-faire</h4>' + list(s.savoirFaire, 'list list--tight') + '</section>' +
      '<section><h4><i class="ic ic--se"></i>Savoir-être</h4>' + list(s.savoirEtre, 'list list--tight') + '</section>' +
      '</div></div>';
  }

  function renderGRC() {
    var g = C.grc;
    return '<div class="panel card3 card3--grc">' +
      '<span class="h-label">Compétences en relation client, Healthcare Business</span><h3 class="card3__title">' + esc(g.titre) + '</h3>' +
      '<p class="card3__intro">' + fmt(g.intro) + '</p>' +
      '<div class="grc">' +
      '<section><h4>Ce que mes clients attendent</h4>' + g.attentes.map(function (a) { return '<div class="grc__row"><b>' + esc(a.qui) + '</b><span>' + esc(a.attend) + '</span></div>'; }).join('') + '</section>' +
      '<section><h4>Ce que j’apporte</h4>' + g.atouts.map(function (a) { return '<div class="grc__row grc__row--a"><b>' + esc(a.quoi) + '</b><span>' + esc(a.preuve) + '</span></div>'; }).join('') + '</section>' +
      '</div>' + (vis(g.cours) ? '<div class="grc__cours"><h4>Où j’en suis à la fin du cours</h4>' + paras(g.cours) + '</div>' : '') +
      '</div>';
  }

  function renderMatrice() {
    var keys = Object.keys(C.sources).filter(function (k) {
      return SKILL_IDS.some(function (id) { return SK[id].sources.indexOf(k) >= 0; });
    });
    var head = '<tr><th></th>' + SKILL_IDS.map(function (id) {
      return '<th class="mx__h fam-' + FCLS[SK[id].famille] + '"><button type="button" data-goto="skill-' + id + '"><span>' + esc(SK[id].court) + '</span></button></th>';
    }).join('') + '<th class="mx__tot">Total</th></tr>';
    var rows = keys.map(function (k) {
      var tot = 0;
      var cells = SKILL_IDS.map(function (id) {
        var on = SK[id].sources.indexOf(k) >= 0;
        if (on) tot++;
        return '<td class="fam-' + FCLS[SK[id].famille] + '">' + (on ? '<i class="mx__dot" title="' + esc(SK[id].nom) + '"></i>' : '') + '</td>';
      }).join('');
      return '<tr><th class="mx__row">' + esc(C.sources[k]) + '</th>' + cells + '<td class="mx__tot">' + tot + '</td></tr>';
    }).join('');
    return '<div class="panel card3 card3--mx">' +
      '<span class="h-label">Une expérience, plusieurs compétences</span><h3 class="card3__title">Où chaque compétence a été mobilisée</h3>' +
      '<p class="card3__intro">TechNat’ILIS, le CHU de Lille et EurAsport prouvent chacun plusieurs compétences. Chaque compétence garde son analyse individuelle dans sa fiche.</p>' +
      '<table class="mx"><thead>' + head + '</thead><tbody>' + rows + '</tbody></table></div>';
  }

  /* ---------- Zone 4 : Développement ---------- */
  function renderDev() {
    var d = C.developpement;
    return '<div class="panel dev">' +
      zoneHead('04', 'Mon développement', 'Outil de développement personnel et professionnel') +
      '<div class="dev__grid">' +
      '<section class="dev__box dev__box--forces"><h3 class="h-label">Mes forces</h3><p class="muted">' + fmt(d.forces.intro) + '</p>' +
      '<div class="forces">' + d.forces.items.map(function (f) { return '<div class="force"><b>' + esc(f.nom) + '</b><span>' + esc(f.detail) + '</span></div>'; }).join('') + '</div></section>' +
      (list(d.axes.items) || BROUILLON ? '<section class="dev__box dev__box--axes"><h3 class="h-label">Mes axes de progrès</h3><p class="muted">' + fmt(d.axes.intro) + '</p>' + list(d.axes.items) + piste(d.axes.piste) + '</section>' : '') +
      '<section class="dev__box dev__box--projet"><h3 class="h-label">Mon projet professionnel</h3>' +
      '<div class="proj"><div class="proj__step"><span>Court terme</span><p>' + fmt(d.projet.court) + '</p></div>' +
      (vis(d.projet.moyen) ? '<div class="proj__step"><span>Après le Master</span><p>' + fmt(d.projet.moyen) + '</p></div>' : '') +
      '</div>' + piste(d.projet.pisteMoyen) +
      '<p class="proj__why">' + fmt(d.projet.pourquoi) + '</p></section>' +
      (list(d.plan.items) || BROUILLON ? '<section class="dev__box dev__box--plan"><h3 class="h-label">Mon plan d’action</h3><p class="muted">' + fmt(d.plan.intro) + '</p>' + list(d.plan.items, 'list list--plan') + piste(d.plan.piste) + '</section>' : '') +
      '</div>' +
      (vis(d.bilan) ? '<section class="dev__bilan"><h3 class="h-label">Ce que ce portfolio m’a appris</h3>' + paras(d.bilan) + '</section>' : '') +
      '</div>';
  }

  /* ---------- Zone 5 : Preuves ---------- */
  function proofTarget(pid) {
    for (var i = 0; i < SKILL_IDS.length; i++) {
      if ((SK[SKILL_IDS[i]].preuves || []).indexOf(pid) >= 0) return 'pr-' + SKILL_IDS[i] + '-' + pid;
    }
    return 'zone-preuves';
  }
  function renderPreuves(printMode) {
    var groups = Object.keys(C.groupesPreuves).map(function (g) {
      var items = C.preuves.filter(function (p) { return p.groupe === g && proofShown(p.id); });
      if (!items.length) return '';
      return '<div class="pidx__group"><h3 class="h-label">' + esc(C.groupesPreuves[g]) + '</h3><div class="pidx__list">' +
        items.map(function (p) {
          var P = PROOF[p.id];
          var thumb = P.src ? '<img src="' + esc(P.src) + '" alt="">' : '<span class="pidx__ph">' + esc(p.fichier) + '</span>';
          return '<button type="button" class="pidx__item" data-goto="' + proofTarget(p.id) + '"><span class="pidx__thumb">' + thumb + '</span>' +
            '<span class="pidx__txt"><b>' + esc(p.titre) + '</b><small>' + p.competences.map(function (c) { return esc(SK[c].court); }).join(' · ') + '</small></span></button>';
        }).join('') + '</div></div>';
    }).join('');
    var bySkill = SKILL_IDS.map(function (id) {
      var sk = SK[id];
      return '<button type="button" class="pmap__row" data-goto="fiche-' + id + '"><span class="pmap__sk fam-' + FCLS[sk.famille] + '"><i></i>' + esc(sk.nom) + '</span><span class="pmap__p">' + fmt(sk.preuveTexte) + '</span><span class="pmap__go" aria-hidden="true">→</span></button>';
    }).join('');
    var refs = list(C.references.faites);
    return '<div class="panel preuves">' +
      zoneHead('05', 'Mes preuves', 'Annexes : preuves et références') +
      '<div class="preuves__grid">' +
      '<section class="preuves__map"><h3 class="h-label">Où trouver la preuve de chaque compétence</h3><div class="pmap">' + bySkill + '</div></section>' +
      '<section class="preuves__side">' + groups +
      '<div class="pidx__group"><h3 class="h-label">Références : recherches et interviews</h3>' + refs + piste(C.references.pistes) + '</div>' +
      '</section></div></div>';
  }

  /* ================================================================
     4. VERSION IMPRIMABLE
     ================================================================ */
  function renderPrint() {
    var root = document.getElementById('print');
    var P = C.parcours;
    var steps = function (arr, kind) { return '<div class="p-steps">' + arr.map(function (it) { return renderStep(it, kind); }).join('') + '</div>'; };
    var html = '<section class="p-sec p-cover">' + renderCore() + '</section>' +
      '<section class="p-sec">' + renderQui() + '</section>' +
      '<section class="p-sec"><div class="panel">' + zoneHead('02', 'Mon parcours', 'Formation, expériences professionnelles et projets personnels') +
      '<h3 class="p-h3">Formation</h3>' + steps(P.formation, 'formation') +
      '<h3 class="p-h3">Expériences professionnelles</h3>' + steps(P.experiences, 'experience') +
      '<h3 class="p-h3">Projets personnels et engagements</h3>' + steps(P.projets, 'projet') + '</div>' +
      renderCoherence() + '</section>' +
      '<section class="p-sec"><div class="panel">' + zoneHead('03', 'Mes compétences', 'Outil d’apprentissage : les trois familles de soft skills') + '</div>' +
      renderSocle() + renderGRC() + renderMatrice() + '</section>';
    var idx = 0;
    C.familles.forEach(function (fam) {
      html += '<section class="p-sec"><h2 class="p-fam fam-' + FCLS[fam.id] + '">' + esc(fam.nom) + '</h2>' +
        '<p class="p-others"><b>Autres compétences de la famille :</b> ' + fam.autres.map(function (o) { return esc(o.nom) + ' (' + esc(o.mention.toLowerCase()) + ')'; }).join(', ') + '.</p>';
      fam.competences.forEach(function (id) { html += '<div class="p-fiche">' + renderFiche(id, idx++, true) + '</div>'; });
      html += '</section>';
    });
    html += '<section class="p-sec">' + renderDev() + '</section><section class="p-sec">' + renderPreuves(true) + '</section>';
    root.innerHTML = html;
    root.querySelectorAll('[data-goto]').forEach(function (b) { b.setAttribute('tabindex', '-1'); });
    if (BROUILLON) addDraftBanner();
  }

  function addDraftBanner() {
    var missing = C.preuves.filter(function (p) { return !PROOF[p.id].src; }).length;
    var b = document.createElement('div');
    b.className = 'draft-banner';
    b.innerHTML = '<b>Mode brouillon</b><span>' + countTodos() + ' repères à compléter</span><span>' + missing + ' / ' + C.preuves.length + ' photos manquantes</span>' +
      '<span class="draft-banner__leg"><i class="lg-todo"></i>À compléter <i class="lg-piste"></i>Piste à valider</span>' +
      '<a href="' + location.pathname.split('/').pop() + location.hash + '">Voir la version publique</a>';
    document.body.appendChild(b);
  }

  /* ================================================================
     5. MOTEUR DE ZOOM
     ================================================================ */
  var stage, worldEl, svg, gridEl;
  var vw = window.innerWidth, vh = window.innerHeight;
  var HUD_T = 64, HUD_B = 92;
  var cam = { cx: 0, cy: 0, z: 0.2 };
  var df = 1;
  var nodes = [], byId = {}, zoneCircles = [];
  var current = 'overview';
  var PATH = [], pathIdx = 0;
  var isMobile = false;

  var KIND = {
    core: { outR: [1.25, 2.1], maxS: 1.2 },
    label: { outR: [0.46, 0.66] },
    panel: { inS: [0.3, 0.48], outR: [1.5, 2.4], maxS: 1.25, minS: 0.78 },
    step: { inS: [0.15, 0.25], outR: [1.3, 2.1], maxS: 1.8 },
    'const': { inS: [0.26, 0.4], outR: [0.85, 1.2], maxS: 1.5 },
    skill: { inS: [0.045, 0.075], outR: [1.4, 2.2], maxS: 1.2 },
    card: { inS: [0.2, 0.32], outR: [1.5, 2.4], maxS: 1.25, minS: 0.8 },
    fiche: { inS: [0.17, 0.27], outR: [1.4, 2.2], maxS: 1.25, minS: 0.85 },
    proof: { inS: [0.11, 0.19], outR: [1.4, 2.2], maxS: 1.3 },
    virtual: {}
  };

  function ramp(x, a, b) { return x <= a ? 0 : x >= b ? 1 : (x - a) / (b - a); }
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }

  function addNode(o) {
    o.k = KIND[o.kind] || {};
    o.children = [];
    byId[o.id] = o;
    nodes.push(o);
    if (o.html != null) {
      var el = document.createElement('div');
      el.className = 'node node--' + o.kind;
      el.dataset.node = o.id;
      el.style.width = o.dw + 'px';
      el.innerHTML = o.html;
      if (o.focusable !== false) {
        el.tabIndex = 0;
        el.setAttribute('role', 'group');
        el.setAttribute('aria-label', o.title);
      } else {
        el.setAttribute('aria-hidden', 'true');
      }
      el.style.visibility = 'hidden';
      worldEl.appendChild(el);
      o.el = el;
    }
    return o;
  }

  function buildWorld() {
    var portrait = vw / vh < 0.8;
    var RX = portrait ? 1500 : 1900, RY = portrait ? 2200 : 1350;
    var ZR = 575;
    var angles = [-90, -18, 54, 126, 198];

    addNode({ id: 'overview', kind: 'virtual', title: 'Vue d’ensemble', parent: null, x: 0, y: 0, w: 1, h: 1 });
    addNode({ id: 'core', kind: 'core', title: C.identite.prenom + ' ' + C.identite.nom, parent: 'overview', html: renderCore(), dw: 1000, w: portrait ? 1100 : 1300, x: 0, y: 0, reader: true });

    C.zones.forEach(function (z, i) {
      var a = angles[i] * Math.PI / 180;
      var zx = RX * Math.cos(a), zy = RY * Math.sin(a);
      zoneCircles.push({ id: 'zone-' + z.id, x: zx, y: zy, r: ZR, num: z.num, titre: z.titre });
      addNode({ id: 'zl-' + z.id, kind: 'label', title: z.titre, parent: 'overview', html: renderZoneLabel(z), dw: 1000, w: portrait ? 1500 : 1000, rw: 1560, x: zx, y: zy, focusable: false, clickTo: 'zone-' + z.id });
      z.cx = zx; z.cy = zy;
    });
    var Z = {};
    C.zones.forEach(function (z) { Z[z.id] = z; });

    // Zone 1
    addNode({ id: 'zone-qui', kind: 'panel', title: 'Qui je suis', parent: 'overview', html: renderQui(), dw: 1460, w: 1460, x: Z.qui.cx, y: Z.qui.cy, reader: true });

    // Zone 2
    addNode({ id: 'zone-parcours', kind: 'panel', title: 'Mon parcours', parent: 'overview', html: renderParcours(), dw: 1460, w: 1460, x: Z.parcours.cx, y: Z.parcours.cy, layout: 'parcours', reader: true });
    [['formation', C.parcours.formation], ['experience', C.parcours.experiences], ['projet', C.parcours.projets]].forEach(function (g) {
      g[1].forEach(function (it) {
        addNode({ id: it.id, kind: 'step', title: it.titre.replace(TODO, '').trim(), parent: 'zone-parcours', host: 'zone-parcours', html: renderStep(it, g[0]), dw: 300, reader: true });
      });
    });
    addNode({ id: 'coherence', kind: 'panel', title: 'Cohérence du parcours', parent: 'zone-parcours', html: renderCoherence(), dw: 1460, w: 1460, x: Z.parcours.cx, y: Z.parcours.cy, below: 'zone-parcours', reader: true });

    // Zone 3
    var zc = Z.competences;
    addNode({ id: 'zone-competences', kind: 'virtual', title: 'Mes compétences', parent: 'overview', x: zc.cx, y: zc.cy + 40, w: 1560, h: 980 });
    var fx = [-505, 0, 505];
    var ficheIdx = 0;
    C.familles.forEach(function (fam, i) {
      addNode({ id: 'const-' + fam.id, kind: 'const', title: fam.nom, parent: 'zone-competences', html: renderConstellation(fam), dw: 640, w: 470, x: zc.cx + fx[i], y: zc.cy - 150, reader: false });
      fam.competences.forEach(function (id) {
        addNode({ id: 'skill-' + id, kind: 'skill', title: SK[id].nom, parent: 'const-' + fam.id, host: 'const-' + fam.id, html: renderSkill(id), dw: 640, slotW: 150, reader: true, skill: id });
        addNode({ id: 'fiche-' + id, kind: 'fiche', title: 'Fiche : ' + SK[id].court, parent: 'skill-' + id, host: 'skill-' + id, html: renderFiche(id, ficheIdx++), dw: 1200, reader: true, skill: id });
        skillProofs(id).forEach(function (pid) {
          addNode({ id: 'pr-' + id + '-' + pid, kind: 'proof', title: 'Preuve : ' + PROOF[pid].data.titre, parent: 'fiche-' + id, host: 'fiche-' + id, html: renderProof(pid, id), dw: 900, reader: true, skill: id });
        });
      });
    });
    [['socle', renderSocle], ['grc', renderGRC], ['matrice', renderMatrice]].forEach(function (c, i) {
      addNode({ id: c[0], kind: 'card', title: { socle: 'Savoirs et savoir-faire', grc: 'La relation client en santé', matrice: 'Une expérience, plusieurs compétences' }[c[0]], parent: 'zone-competences', html: c[1](), dw: 920, w: 460, x: zc.cx + fx[i], y: zc.cy + 330, reader: true, top: true });
    });

    // Zone 4 et 5
    addNode({ id: 'zone-developpement', kind: 'panel', title: 'Mon développement', parent: 'overview', html: renderDev(), dw: 1460, w: 1460, x: Z.developpement.cx, y: Z.developpement.cy, reader: true });
    addNode({ id: 'zone-preuves', kind: 'panel', title: 'Mes preuves', parent: 'overview', html: renderPreuves(), dw: 1460, w: 1460, x: Z.preuves.cx, y: Z.preuves.cy, reader: true });

    nodes.forEach(function (n) { if (n.parent && byId[n.parent]) byId[n.parent].children.push(n); });

    // Parcours guidé
    PATH = ['overview', 'core', 'zone-qui', 'zone-parcours'];
    C.parcours.formation.concat(C.parcours.experiences, C.parcours.projets).forEach(function (it) { PATH.push(it.id); });
    PATH.push('coherence', 'zone-competences');
    C.familles.forEach(function (fam) {
      PATH.push('const-' + fam.id);
      fam.competences.forEach(function (id) {
        PATH.push('skill-' + id, 'fiche-' + id);
        skillProofs(id).forEach(function (pid) { if (PROOF[pid].src) PATH.push('pr-' + id + '-' + pid); });
      });
    });
    PATH.push('socle', 'grc', 'matrice', 'zone-developpement', 'zone-preuves', 'overview');

    buildSvg(ZR);
  }

  /* Mesure du DOM puis calcul des positions dans le monde */
  function offsetIn(el, host) {
    var x = 0, y = 0;
    while (el && el !== host) { x += el.offsetLeft; y += el.offsetTop; el = el.offsetParent; }
    return { x: x, y: y };
  }
  function depth(n) { var d = 0; while (n.host) { d++; n = byId[n.host]; } return d; }

  function layoutWorld() {
    var withEl = nodes.filter(function (n) { return n.el; });
    // 1. Taille des emplacements, des plus profonds aux moins profonds
    withEl.slice().sort(function (a, b) { return depth(b) - depth(a); }).forEach(function (n) {
      n.dh = n.el.offsetHeight;
      if (n.host) {
        var slot = byId[n.host].el.querySelector('[data-slot="' + n.id + '"]');
        n.slot = slot;
        if (slot) {
          if (n.slotW) slot.style.width = n.slotW + 'px';
          var sh = slot.offsetWidth * n.dh / n.dw;
          slot.style.height = sh + 'px';
          if (slot.classList.contains('slot--skill')) slot.style.marginTop = (-sh / 2) + 'px';
        }
      }
    });
    withEl.forEach(function (n) { n.dh = n.el.offsetHeight; });
    // 2. Positions, des moins profonds aux plus profonds
    withEl.slice().sort(function (a, b) { return depth(a) - depth(b); }).forEach(function (n) {
      if (n.host && n.slot) {
        var h = byId[n.host], k = h.w / h.dw, o = offsetIn(n.slot, h.el);
        n.w = n.slot.offsetWidth * k;
        n.h = n.w * n.dh / n.dw;
        n.x = h.x - h.w / 2 + (o.x + n.slot.offsetWidth / 2) * k;
        n.y = h.y - h.h / 2 + (o.y + n.slot.offsetHeight / 2) * k;
      } else {
        n.h = n.w * n.dh / n.dw;
      }
    });
    // Parcours : frise + encart cohérence centrés ensemble
    var pc = byId['zone-parcours'], co = byId.coherence;
    var total = pc.h + 60 + co.h, top = pc.y0 != null ? pc.y0 : pc.y;
    pc.y0 = top;
    pc.y = top - total / 2 + pc.h / 2;
    co.y = pc.y + pc.h / 2 + 60 + co.h / 2;
    // repositionner les étapes (ancrées sur la frise)
    nodes.filter(function (n) { return n.host === 'zone-parcours'; }).forEach(function (n) {
      var h = pc, k = h.w / h.dw, o = offsetIn(n.slot, h.el);
      n.y = h.y - h.h / 2 + (o.y + n.slot.offsetHeight / 2) * k;
    });
    // Cartes du bas de la zone compétences : alignées par le haut
    var zc = byId['zone-competences'];
    ['socle', 'grc', 'matrice'].forEach(function (id) { var n = byId[id]; n.y = zc.y + 100 + n.h / 2; });
    var maxB = Math.max(byId.socle.h, byId.grc.h, byId.matrice.h);
    var cTop = byId['const-communication'].y - byId['const-communication'].h / 2;
    zc.h = (zc.y + 100 + maxB) - cTop + 40;
    zc.y = cTop - 20 + zc.h / 2;
    // les descendants ancrés des cartes et constellations ont été calculés avant ce recentrage : on recalcule
    withEl.slice().sort(function (a, b) { return depth(a) - depth(b); }).forEach(function (n) {
      if (n.host && n.slot && n.host !== 'zone-parcours') {
        var h = byId[n.host], k = h.w / h.dw, o = offsetIn(n.slot, h.el);
        n.x = h.x - h.w / 2 + (o.x + n.slot.offsetWidth / 2) * k;
        n.y = h.y - h.h / 2 + (o.y + n.slot.offsetHeight / 2) * k;
      }
    });
    // Vue d'ensemble
    var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    zoneCircles.forEach(function (c) { minX = Math.min(minX, c.x - c.r); maxX = Math.max(maxX, c.x + c.r); minY = Math.min(minY, c.y - c.r); maxY = Math.max(maxY, c.y + c.r); });
    var core = byId.core;
    minY = Math.min(minY, core.y - core.h / 2); maxY = Math.max(maxY, core.y + core.h / 2);
    var ov = byId.overview;
    ov.x = (minX + maxX) / 2; ov.y = (minY + maxY) / 2; ov.w = (maxX - minX) * 1.06; ov.h = (maxY - minY) * 1.06;
    buildMinimap();
  }

  /* ---------- Pistes de circuit et halos (SVG en coordonnées du monde) ---------- */
  // Piste à angles de 0, 45 et 90 degrés entre deux points, décalée de off unités
  function circuitPath(ax, ay, bx, by, off) {
    var dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy);
    var nx = -dy / L * off, ny = dx / L * off;
    ax += nx; ay += ny; bx += nx; by += ny; dx = bx - ax; dy = by - ay;
    var sx = dx < 0 ? -1 : 1, sy = dy < 0 ? -1 : 1, adx = Math.abs(dx), ady = Math.abs(dy), p1, p2;
    if (adx > ady) {
      var h = (adx - ady) / 2;
      p1 = [ax + sx * h, ay]; p2 = [bx - sx * h, by];
    } else {
      var v = (ady - adx) / 2;
      p1 = [ax, ay + sy * v]; p2 = [bx, by - sy * v];
    }
    return {
      d: 'M' + ax.toFixed(1) + ' ' + ay.toFixed(1) + ' L' + p1[0].toFixed(1) + ' ' + p1[1].toFixed(1) + ' L' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1) + ' L' + bx.toFixed(1) + ' ' + by.toFixed(1),
      pts: [p1, p2]
    };
  }
  function buildSvg(ZR) {
    var s = '<defs><radialGradient id="zg" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#E146FF" stop-opacity=".10"/><stop offset="45%" stop-color="#6D35E8" stop-opacity=".10"/><stop offset="100%" stop-color="#6D35E8" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="dotglow"><stop offset="0%" stop-color="#E146FF" stop-opacity=".55"/><stop offset="100%" stop-color="#E146FF" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="cg" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#E146FF" stop-opacity=".16"/><stop offset="55%" stop-color="#6D35E8" stop-opacity=".10"/><stop offset="100%" stop-color="#6D35E8" stop-opacity="0"/></radialGradient></defs>';
    // halo derrière le noyau, entouré d'un anneau de circuits
    s += '<circle cx="0" cy="0" r="1150" fill="url(#cg)"/>';
    s += '<ellipse class="core-ring" cx="0" cy="0" rx="780" ry="590"/><ellipse class="core-ring" cx="0" cy="0" rx="830" ry="635"/>';
    for (var a = 0; a < 360; a += 30) {
      var t = a * Math.PI / 180, px = 780 * Math.cos(t), py = 590 * Math.sin(t), qx = 830 * Math.cos(t), qy = 635 * Math.sin(t);
      s += '<line class="circuit" x1="' + px.toFixed(1) + '" y1="' + py.toFixed(1) + '" x2="' + qx.toFixed(1) + '" y2="' + qy.toFixed(1) + '"/>' +
        '<circle class="circuit-node' + (a === 300 ? ' circuit-node--hot' : '') + '" cx="' + qx.toFixed(1) + '" cy="' + qy.toFixed(1) + '" r="7"/>';
    }
    var n = zoneCircles.length, d = '', nodesSvg = '';
    zoneCircles.forEach(function (c) {
      var L = Math.hypot(c.x, c.y), ux = c.x / L, uy = c.y / L;
      s += '<line class="spoke" x1="' + (ux * 830).toFixed(1) + '" y1="' + (uy * 635).toFixed(1) + '" x2="' + (c.x - ux * c.r).toFixed(1) + '" y2="' + (c.y - uy * c.r).toFixed(1) + '"/>';
    });
    var traces = [];
    zoneCircles.forEach(function (c, i) {
      var nx = zoneCircles[(i + 1) % n];
      var dx = nx.x - c.x, dy = nx.y - c.y, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
      var tr = circuitPath(c.x + ux * c.r, c.y + uy * c.r, nx.x - ux * nx.r, nx.y - uy * nx.r, 0);
      var tr2 = circuitPath(c.x + ux * c.r, c.y + uy * c.r, nx.x - ux * nx.r, nx.y - uy * nx.r, 26);
      traces.push(tr);
      d += tr.d + ' ' + tr2.d + ' ';
      tr.pts.concat(tr2.pts).forEach(function (p, k) {
        nodesSvg += '<circle class="circuit-node' + (i === 2 && k === 1 ? ' circuit-node--hot' : '') + '" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="8"/>';
      });
    });
    s += '<path class="circuit circuit--glow" d="' + d + '"/><path class="circuit" d="' + d + '"/>' + nodesSvg;
    zoneCircles.forEach(function (c) {
      s += '<g class="zone" data-zone="' + c.id + '"><circle class="zone__fill" cx="' + c.x + '" cy="' + c.y + '" r="' + c.r + '" fill="url(#zg)"/>' +
        '<circle class="zone__ring" cx="' + c.x + '" cy="' + c.y + '" r="' + c.r + '"/>' +
        '<circle class="zone__ring2" cx="' + c.x + '" cy="' + c.y + '" r="' + (c.r + 26) + '"/>' +
        '<circle class="zone__pulse" cx="' + c.x + '" cy="' + c.y + '" r="' + c.r + '"/></g>';
    });
    // Boucle continue dans le sens des aiguilles d'une montre :
    // piste vers la zone suivante, puis arc le long de son anneau jusqu'à la piste d'après.
    var loop = '';
    traces.forEach(function (tr, i) {
      loop += (i === 0 ? tr.d : tr.d.replace(/^M/, 'L'));
      var c = zoneCircles[(i + 1) % n], nx2 = zoneCircles[(i + 2) % n];
      var end = tr.d.trim().split(' L').pop().split(' ').map(Number);
      var dx2 = nx2.x - c.x, dy2 = nx2.y - c.y, L2 = Math.hypot(dx2, dy2);
      var ex = c.x + dx2 / L2 * c.r, ey = c.y + dy2 / L2 * c.r;
      var a1 = Math.atan2(end[1] - c.y, end[0] - c.x), a2 = Math.atan2(ey - c.y, ex - c.x);
      var delta = ((a2 - a1) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI); // > 0 = sens horaire à l'écran
      loop += ' A' + c.r + ' ' + c.r + ' 0 ' + (delta > Math.PI ? 1 : 0) + ' 1 ' + ex.toFixed(1) + ' ' + ey.toFixed(1) + ' ';
    });
    s += '<path id="loop-path" class="loop-path" d="' + loop + 'Z"/>';
    if (!REDUCED) {
      for (var k = 0; k < 4; k++) {
        s += '<circle class="loop-dot" r="34"><animateMotion dur="26s" repeatCount="indefinite" begin="' + (-k * 6.5) + 's"><mpath href="#loop-path"/></animateMotion></circle>' +
          '<circle class="loop-dot loop-dot--core" r="13"><animateMotion dur="26s" repeatCount="indefinite" begin="' + (-k * 6.5) + 's"><mpath href="#loop-path"/></animateMotion></circle>';
      }
    }
    svg.innerHTML = s;
  }

  /* ---------- Mini-carte ---------- */
  var mm, mmView, mmK = 1, mmOx = 0, mmOy = 0;
  function buildMinimap() {
    mm = document.getElementById('minimap-svg');
    if (!mm) return;
    var ov = byId.overview, W = 184, H = 132;
    mmK = Math.min(W / ov.w, H / ov.h);
    mmOx = W / 2 - ov.x * mmK; mmOy = H / 2 - ov.y * mmK;
    var s = '';
    zoneCircles.forEach(function (c) {
      s += '<g class="mm-zone" data-zone="' + c.id + '"><circle cx="' + (c.x * mmK + mmOx).toFixed(1) + '" cy="' + (c.y * mmK + mmOy).toFixed(1) + '" r="' + (c.r * mmK).toFixed(1) + '"/>' +
        '<text x="' + (c.x * mmK + mmOx).toFixed(1) + '" y="' + (c.y * mmK + mmOy + 3).toFixed(1) + '">' + c.num + '</text></g>';
    });
    var core = byId.core;
    s += '<rect class="mm-core" x="' + ((core.x - core.w / 2) * mmK + mmOx).toFixed(1) + '" y="' + ((core.y - core.h / 2) * mmK + mmOy).toFixed(1) + '" width="' + (core.w * mmK).toFixed(1) + '" height="' + (core.h * mmK).toFixed(1) + '" rx="3"/>';
    s += '<rect id="mm-view" class="mm-view" x="0" y="0" width="0" height="0"/>';
    mm.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    mm.innerHTML = s;
    mmView = document.getElementById('mm-view');
  }

  /* ---------- Rendu d'une image ---------- */
  var needs = false;
  function requestRender() { if (!needs) { needs = true; requestAnimationFrame(render); } }
  function render() {
    needs = false;
    var z = cam.z, hw = vw / 2, hh = vh / 2;
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (!n.el || n.w == null) continue;
      var sw = n.w * z, sh = n.h * z;
      var sx = (n.x - cam.cx) * z + hw, sy = (n.y - cam.cy) * z + hh;
      var s = z * n.w / n.dw, sn = s / df, k = n.k, o = 1;
      if (k.inS) o *= ramp(sn, k.inS[0], k.inS[1]);
      if (k.outR) o *= 1 - ramp((n.rw || n.w) * z / vw, k.outR[0], k.outR[1]);
      if (sx + sw / 2 < -60 || sx - sw / 2 > vw + 60 || sy + sh / 2 < -60 || sy - sh / 2 > vh + 60) o = 0;
      if (o < 0.01) {
        if (n.vis) { n.el.style.visibility = 'hidden'; n.vis = false; }
        continue;
      }
      if (!n.vis) { n.el.style.visibility = 'visible'; n.vis = true; }
      n.el.style.opacity = o > 0.995 ? '1' : o.toFixed(3);
      n.el.style.pointerEvents = o < 0.4 ? 'none' : '';
      n.el.style.transform = 'translate(' + (sx - sw / 2).toFixed(2) + 'px,' + (sy - sh / 2).toFixed(2) + 'px) scale(' + s.toFixed(5) + ')';
      n.el.style.setProperty('--s', sn.toFixed(3));
      if (!n.revealed && sn > 0.55 && o > 0.6) { n.revealed = true; n.el.classList.add('revealed'); }
    }
    // SVG du monde
    var ww = vw / z, wh = vh / z;
    svg.setAttribute('viewBox', (cam.cx - ww / 2) + ' ' + (cam.cy - wh / 2) + ' ' + ww + ' ' + wh);
    // grille de fond
    var step = 100 * z;
    if (!(step > 1e-9) || !isFinite(step)) step = 50;
    while (step < 26) step *= 4;
    while (step > 104) step /= 4;
    var t = Math.log(step / 26) / Math.log(4);
    var ox = vw / 2 - cam.cx * z, oy = vh / 2 - cam.cy * z;
    var m1 = function (v, st) { return ((v % st) + st) % st; };
    gridEl.style.backgroundSize = step + 'px ' + step + 'px, ' + step + 'px ' + step + 'px, ' + (step * 4) + 'px ' + (step * 4) + 'px, ' + (step * 4) + 'px ' + (step * 4) + 'px';
    gridEl.style.backgroundPosition = m1(ox, step) + 'px ' + m1(oy, step) + 'px, ' + m1(ox, step) + 'px ' + m1(oy, step) + 'px, ' + m1(ox, step * 4) + 'px ' + m1(oy, step * 4) + 'px, ' + m1(ox, step * 4) + 'px ' + m1(oy, step * 4) + 'px';
    gridEl.style.setProperty('--ga', (0.025 + 0.045 * t).toFixed(3));
    // mini-carte
    if (mmView) {
      var x0 = (cam.cx - ww / 2) * mmK + mmOx, y0 = (cam.cy - wh / 2) * mmK + mmOy;
      var w0 = Math.max(3, ww * mmK), h0 = Math.max(3, wh * mmK);
      mmView.setAttribute('x', (x0 + (ww * mmK - w0) / 2).toFixed(1));
      mmView.setAttribute('y', (y0 + (wh * mmK - h0) / 2).toFixed(1));
      mmView.setAttribute('width', w0.toFixed(1));
      mmView.setAttribute('height', h0.toFixed(1));
    }
    var zr = cam.z / fitFor('overview').z;
    document.body.classList.toggle('at-overview', zr < 1.6);
    svg.style.opacity = (1 - 0.75 * ramp(zr, 2.5, 6)).toFixed(3);
  }

  /* ---------- Caméra ---------- */
  function fitFor(id) {
    var n = byId[id];
    var pad = vw < 760 ? 0.03 : 0.045;
    var aw = vw * (1 - 2 * pad), ah = (vh - HUD_T - HUD_B) * (1 - 2 * pad);
    var z = Math.min(aw / n.w, ah / n.h);
    if (n.el && n.k.maxS) z = Math.min(z, n.k.maxS * n.dw / n.w);
    // Contenu haut : on garde un texte lisible et on aligne le haut (glisser pour lire la suite)
    if (n.el && n.k.minS && !isMobile) {
      var zMin = Math.min(n.k.minS * n.dw / n.w, aw / n.w);
      if (z < zMin) {
        z = zMin;
        var topScreen = HUD_T + 18;
        return { cx: n.x, cy: (n.y - n.h / 2) - (topScreen - vh / 2) / z, z: z };
      }
    }
    return { cx: n.x, cy: n.y - (HUD_T - HUD_B) / 2 / z, z: z };
  }

  var anim = null;
  function cancelAnim() { if (anim) { cancelAnimationFrame(anim.raf); anim = null; } }
  // Interpolation de zoom fluide (van Wijk et Nuij), comme d3.interpolateZoom
  function interpZoom(p0, p1) {
    var rho = Math.SQRT2, rho2 = 2, rho4 = 4;
    var ux0 = p0[0], uy0 = p0[1], w0 = p0[2], ux1 = p1[0], uy1 = p1[1], w1 = p1[2];
    var dx = ux1 - ux0, dy = uy1 - uy0, d2 = dx * dx + dy * dy, S, f;
    if (d2 < 1e-12) {
      S = Math.log(w1 / w0) / rho;
      f = function (t) { return [ux0 + t * dx, uy0 + t * dy, w0 * Math.exp(rho * t * S)]; };
    } else {
      var d1 = Math.sqrt(d2);
      var b0 = (w1 * w1 - w0 * w0 + rho4 * d2) / (2 * w0 * rho2 * d1);
      var b1 = (w1 * w1 - w0 * w0 - rho4 * d2) / (2 * w1 * rho2 * d1);
      var r0 = Math.log(Math.sqrt(b0 * b0 + 1) - b0), r1 = Math.log(Math.sqrt(b1 * b1 + 1) - b1);
      S = (r1 - r0) / rho;
      f = function (t) {
        var s = t * S, c0 = Math.cosh(r0);
        var u = w0 / (rho2 * d1) * (c0 * Math.tanh(rho * s + r0) - Math.sinh(r0));
        return [ux0 + u * dx, uy0 + u * dy, w0 * c0 / Math.cosh(rho * s + r0)];
      };
    }
    f.S = Math.abs(S);
    return f;
  }
  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  function fly(target, done) {
    cancelAnim();
    if (REDUCED) {
      cam.cx = target.cx; cam.cy = target.cy; cam.z = target.z;
      requestRender(); if (done) done();
      return;
    }
    var f = interpZoom([cam.cx, cam.cy, vw / cam.z], [target.cx, target.cy, vw / target.z]);
    var dur = clamp(650 + f.S * 260, 800, 1350);
    var t0 = performance.now();
    anim = {};
    (function step(now) {
      var t = clamp((now - t0) / dur, 0, 1), p = f(ease(t));
      cam.cx = p[0]; cam.cy = p[1]; cam.z = vw / p[2];
      render();
      if (t < 1) anim.raf = requestAnimationFrame(step);
      else { anim = null; if (done) done(); }
    })(t0);
  }

  /* ---------- Navigation ---------- */
  function goTo(id, opts) {
    opts = opts || {};
    var n = byId[id];
    if (!n) return;
    closeSheet();
    setCurrent(id);
    var t = fitFor(id);
    var after = function () { if (isMobile && n.reader) openSheet(id); };
    if (opts.instant) { cam.cx = t.cx; cam.cy = t.cy; cam.z = t.z; requestRender(); after(); }
    else fly(t, after);
    dismissIntro();
  }

  function setCurrent(id) {
    current = id;
    var pi = PATH.indexOf(id);
    if (pi >= 0 && !(id === 'overview' && pathIdx === PATH.length - 1)) pathIdx = pi;
    var n = byId[id];
    if (n.skill) markVisited(n.skill);
    updateHUD();
    try { history.replaceState(null, '', location.pathname + location.search + (id === 'overview' ? '' : '#' + id)); } catch (e) { /* file:// */ }
  }

  function detectCurrent() {
    var px = cam.cx, py = cam.cy + (HUD_T - HUD_B) / 2 / cam.z;
    var best = 'overview', bestScore = Math.abs(Math.log(cam.z / fitFor('overview').z));
    nodes.forEach(function (n) {
      if (n.id === 'overview' || n.focusable === false || n.w == null) return;
      if (Math.abs(px - n.x) > n.w / 2 || Math.abs(py - n.y) > n.h / 2) return;
      if (n.el && !n.vis) return;
      var sc = Math.abs(Math.log(cam.z / fitFor(n.id).z));
      if (sc < bestScore) { best = n.id; bestScore = sc; }
    });
    if (best !== current) setCurrent(best);
  }
  var detectTimer;
  function scheduleDetect() { clearTimeout(detectTimer); detectTimer = setTimeout(detectCurrent, 220); }

  function next() { if (pathIdx < PATH.length - 1) goTo(PATH[++pathIdx]); }
  function prev() { if (pathIdx > 0) goTo(PATH[--pathIdx]); }
  function up() { var n = byId[current]; if (n && n.parent) goTo(n.parent); }

  /* ---------- Compétences explorées ---------- */
  var visited = {};
  try { visited = JSON.parse(localStorage.getItem('portfolio-sana-visites') || '{}') || {}; } catch (e) { visited = {}; }
  function markVisited(id) {
    if (!visited[id]) {
      visited[id] = 1;
      try { localStorage.setItem('portfolio-sana-visites', JSON.stringify(visited)); } catch (e) { /* stockage indisponible */ }
    }
    paintVisited();
  }
  function paintVisited() {
    SKILL_IDS.forEach(function (id) {
      var n = byId['skill-' + id];
      if (n && n.el) n.el.classList.toggle('is-visited', !!visited[id]);
    });
    var c = SKILL_IDS.filter(function (id) { return visited[id]; }).length;
    var el = document.getElementById('explored');
    if (el) {
      el.innerHTML = '<span class="explored__ring" style="--p:' + (c / SKILL_IDS.length) + '"></span><b>' + c + '</b>/' + SKILL_IDS.length + '<span class="explored__l"> compétences explorées</span>';
    }
  }

  /* ---------- HUD ---------- */
  function chain(id) {
    var out = [], n = byId[id];
    while (n) { out.unshift(n); n = n.parent ? byId[n.parent] : null; }
    return out;
  }
  function updateHUD() {
    var crumbs = document.getElementById('crumbs');
    var ch = chain(current);
    crumbs.innerHTML = ch.map(function (n, i) {
      var label = n.id === 'overview' ? 'Portfolio' : n.title;
      return (i ? '<span class="crumbs__sep" aria-hidden="true">›</span>' : '') +
        (i === ch.length - 1 ? '<span class="crumbs__cur" aria-current="location">' + esc(label) + '</span>' : '<button type="button" data-goto="' + n.id + '">' + esc(label) + '</button>');
    }).join('');
    var n = byId[PATH[pathIdx]];
    document.getElementById('g-count').textContent = (pathIdx + 1) + ' / ' + PATH.length;
    document.getElementById('g-title').textContent = n ? (n.id === 'overview' ? (pathIdx ? 'Retour à la vue d’ensemble' : 'Vue d’ensemble') : n.title) : '';
    document.getElementById('g-bar').style.transform = 'scaleX(' + (pathIdx / (PATH.length - 1)) + ')';
    document.getElementById('g-prev').disabled = pathIdx === 0;
    document.getElementById('g-next').disabled = pathIdx === PATH.length - 1;
    // zone courante dans la mini-carte
    var zoneId = ch.length > 1 ? ch[1].id : null;
    if (mm) mm.querySelectorAll('.mm-zone').forEach(function (g) { g.classList.toggle('is-cur', g.getAttribute('data-zone') === zoneId); });
    svg.querySelectorAll('.zone').forEach(function (g) { g.classList.toggle('is-cur', g.getAttribute('data-zone') === zoneId); });
  }

  /* ---------- Lecteur mobile ---------- */
  var sheet;
  function openSheet(id) {
    var n = byId[id];
    if (!n || !n.el) return;
    var clone = n.el.cloneNode(true);
    clone.removeAttribute('style'); clone.removeAttribute('tabindex'); clone.removeAttribute('role');
    clone.className = 'sheet__node node--' + n.kind;
    clone.querySelectorAll('.skill__face').forEach(function (e) { e.remove(); });
    clone.querySelectorAll('[data-slot]').forEach(function (slot) {
      var cid = slot.getAttribute('data-slot'), c = byId[cid];
      if (!c) { slot.remove(); return; }
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'sheet__open'; b.setAttribute('data-goto', cid);
      b.innerHTML = '<span>Ouvrir</span>' + esc(c.title) + ' <span aria-hidden="true">→</span>';
      slot.replaceWith(b);
    });
    sheet.querySelector('.sheet__body').innerHTML = '';
    sheet.querySelector('.sheet__body').appendChild(clone);
    sheet.querySelector('.sheet__title').textContent = n.title;
    sheet.classList.add('is-open');
    sheet.querySelector('.sheet__body').scrollTop = 0;
  }
  function closeSheet() { if (sheet) sheet.classList.remove('is-open'); }

  /* ---------- Intro ---------- */
  var introSeen = false;
  try { introSeen = localStorage.getItem('portfolio-sana-intro') === '1'; } catch (e) { /* rien */ }
  function dismissIntro() {
    if (document.body.classList.contains('intro-done')) return;
    document.body.classList.add('intro-done');
    try { localStorage.setItem('portfolio-sana-intro', '1'); } catch (e) { /* rien */ }
  }

  /* ---------- Entrées utilisateur ---------- */
  function worldPoint(sx, sy) { return { x: cam.cx + (sx - vw / 2) / cam.z, y: cam.cy + (sy - vh / 2) / cam.z }; }
  function zoomAt(sx, sy, f) {
    var ov = fitFor('overview').z;
    var nz = clamp(cam.z * f, ov * 0.5, 600);
    var p = worldPoint(sx, sy);
    cam.z = nz;
    cam.cx = p.x - (sx - vw / 2) / nz;
    cam.cy = p.y - (sy - vh / 2) / nz;
    requestRender();
    scheduleDetect();
    dismissIntro();
  }

  function handleActivate(target, ev) {
    var a = target.closest('[data-goto],[data-action]');
    if (a) {
      if (a.hasAttribute('data-goto')) { goTo(a.getAttribute('data-goto')); return true; }
      var act = a.getAttribute('data-action');
      if (act === 'start') { pathIdx = 1; goTo(PATH[2]); return true; }
      if (act === 'next') { next(); return true; }
      if (act === 'prev') { prev(); return true; }
      if (act === 'close-sheet') { closeSheet(); return true; }
    }
    if (target.closest('a[href]')) return true;
    var nodeEl = target.closest('.node');
    if (nodeEl && stage.contains(nodeEl)) {
      var n = byId[nodeEl.dataset.node];
      goTo(n.clickTo || n.id);
      return true;
    }
    if (ev && stage.contains(target)) {
      var p = worldPoint(ev.clientX, ev.clientY);
      for (var i = 0; i < zoneCircles.length; i++) {
        var c = zoneCircles[i];
        if (Math.hypot(p.x - c.x, p.y - c.y) < c.r) { goTo(c.id); return true; }
      }
      if (Math.hypot(p.x, p.y) < 700) { goTo('core'); return true; }
    }
    return false;
  }

  function bindInputs() {
    var pointers = new Map(), drag = null, pinch = null;
    stage.addEventListener('wheel', function (e) {
      e.preventDefault();
      cancelAnim();
      var dy = e.deltaY * (e.deltaMode === 1 ? 18 : e.deltaMode === 2 ? 400 : 1);
      if (!e.ctrlKey && Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.2) {
        cam.cx += e.deltaX / cam.z; requestRender(); scheduleDetect(); return;
      }
      zoomAt(e.clientX, e.clientY, Math.exp(-dy * (e.ctrlKey ? 0.012 : 0.0016)));
    }, { passive: false });

    stage.addEventListener('pointerdown', function (e) {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 1) {
        drag = { x: e.clientX, y: e.clientY, cx: cam.cx, cy: cam.cy, moved: false, target: e.target };
      } else if (pointers.size === 2) {
        var ps = Array.from(pointers.values());
        pinch = { d: Math.hypot(ps[0].x - ps[1].x, ps[0].y - ps[1].y), z: cam.z, m: { x: (ps[0].x + ps[1].x) / 2, y: (ps[0].y + ps[1].y) / 2 } };
        pinch.w = worldPoint(pinch.m.x, pinch.m.y);
        if (drag) drag.moved = true;
      }
    });
    window.addEventListener('pointermove', function (e) {
      if (!pointers.has(e.pointerId)) return;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinch && pointers.size >= 2) {
        var ps = Array.from(pointers.values());
        var d = Math.hypot(ps[0].x - ps[1].x, ps[0].y - ps[1].y);
        var m = { x: (ps[0].x + ps[1].x) / 2, y: (ps[0].y + ps[1].y) / 2 };
        var ov = fitFor('overview').z;
        cam.z = clamp(pinch.z * d / pinch.d, ov * 0.5, 600);
        cam.cx = pinch.w.x - (m.x - vw / 2) / cam.z;
        cam.cy = pinch.w.y - (m.y - vh / 2) / cam.z;
        requestRender();
        return;
      }
      if (drag) {
        var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        if (!drag.moved && Math.hypot(dx, dy) > 5) {
          drag.moved = true; cancelAnim(); stage.classList.add('is-dragging');
          try { stage.setPointerCapture(e.pointerId); } catch (err) { /* rien */ }
        }
        if (drag.moved) {
          cam.cx = drag.cx - dx / cam.z; cam.cy = drag.cy - dy / cam.z;
          requestRender();
        }
      }
    });
    function end(e) {
      if (!pointers.has(e.pointerId)) return;
      pointers.delete(e.pointerId);
      if (pointers.size < 2) pinch = null;
      if (pointers.size === 0 && drag) {
        stage.classList.remove('is-dragging');
        if (!drag.moved && e.type === 'pointerup') handleActivate(drag.target, e);
        else { scheduleDetect(); dismissIntro(); }
        drag = null;
      }
    }
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);

    // Clics sur l'interface (hors scène)
    document.addEventListener('click', function (e) {
      if (stage.contains(e.target)) {
        // les clics souris de la scène sont gérés par pointerup ; ici seulement l'activation au clavier
        if (e.target.closest('[data-goto],[data-action]')) {
          e.preventDefault();
          if (e.detail === 0) handleActivate(e.target, null);
        }
        return;
      }
      if (handleActivate(e.target, null)) {
        if (e.target.closest('[data-goto],[data-action]')) e.preventDefault();
      }
    });

    // Clavier
    document.addEventListener('keydown', function (e) {
      if (e.altKey || e.metaKey || e.ctrlKey) return;
      var tag = (e.target.tagName || '').toLowerCase();
      var k = e.key;
      if (k === 'ArrowRight' || k === 'PageDown') { e.preventDefault(); next(); }
      else if (k === 'ArrowLeft' || k === 'PageUp') { e.preventDefault(); prev(); }
      else if (k === ' ' && tag !== 'button' && tag !== 'a') { e.preventDefault(); next(); }
      else if (k === 'Escape') { e.preventDefault(); if (sheet && sheet.classList.contains('is-open')) closeSheet(); else goTo('overview'); }
      else if (k === 'Home') { e.preventDefault(); goTo('overview'); }
      else if (k === 'Backspace') { e.preventDefault(); up(); }
      else if (k === 'ArrowDown' || k === 'ArrowUp') {
        e.preventDefault(); cancelAnim();
        cam.cy += (k === 'ArrowDown' ? 1 : -1) * vh * 0.35 / cam.z; requestRender(); scheduleDetect();
      }
      else if (k === '+' || k === '=') { cancelAnim(); zoomAt(vw / 2, vh / 2, 1.25); }
      else if (k === '-' || k === '_') { cancelAnim(); zoomAt(vw / 2, vh / 2, 0.8); }
      else if ((k === 'Enter') && e.target.classList && e.target.classList.contains('node')) {
        e.preventDefault(); var n = byId[e.target.dataset.node]; goTo(n.clickTo || n.id);
      }
    });
    // Tabulation : amener la caméra sur l'élément qui reçoit le focus
    stage.addEventListener('focusin', function (e) {
      stage.scrollTop = 0; stage.scrollLeft = 0;
      if (!kbd) return;
      var el = e.target.closest('.node');
      if (!el) return;
      var n = byId[el.dataset.node];
      if (n && n.id !== current && e.target === el) goTo(n.id);
    });
    var kbd = false;
    window.addEventListener('keydown', function (e) { if (e.key === 'Tab') kbd = true; });
    window.addEventListener('pointerdown', function () { kbd = false; });
    stage.addEventListener('scroll', function () { stage.scrollTop = 0; stage.scrollLeft = 0; });

    // Mini-carte
    var mmEl = document.getElementById('minimap');
    if (mmEl) mmEl.addEventListener('click', function (e) {
      var r = mm.getBoundingClientRect();
      var vb = mm.viewBox.baseVal;
      var x = (e.clientX - r.left) * vb.width / r.width, y = (e.clientY - r.top) * vb.height / r.height;
      var wx = (x - mmOx) / mmK, wy = (y - mmOy) / mmK;
      for (var i = 0; i < zoneCircles.length; i++) {
        var c = zoneCircles[i];
        if (Math.hypot(wx - c.x, wy - c.y) < c.r * 1.1) { goTo(c.id); return; }
      }
      goTo(Math.hypot(wx, wy) < 800 ? 'core' : 'overview');
    });

    window.addEventListener('hashchange', function () {
      var h = decodeURIComponent((location.hash || '').slice(1));
      if (h && byId[h] && h !== current) goTo(h);
    });

    var rt;
    window.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(function () {
        var oldFit = fitFor(current).z, ratio = cam.z / oldFit;
        measureViewport();
        var t = fitFor(current);
        cam.cx = t.cx; cam.cy = t.cy; cam.z = t.z * (isFinite(ratio) ? ratio : 1);
        requestRender();
      }, 120);
    });
  }

  function measureViewport() {
    vw = window.innerWidth; vh = window.innerHeight;
    isMobile = vw < 760;
    HUD_T = (isMobile ? 56 : 64) + (BROUILLON ? (isMobile ? 64 : 46) : 0);
    HUD_B = isMobile ? 76 : 92;
    df = clamp(Math.min(vw / 1500, (vh - HUD_T - HUD_B) / 760), 0.22, 1.4);
    if (vw / vh < 0.8) df = Math.max(df, 0.4); // disposition portrait (téléphone)
    document.body.classList.toggle('is-mobile', isMobile);
  }

  /* ================================================================
     5 bis. FOND ANIMÉ : hélices d'ADN, tracés cardiaques, réseau de neurones
     Dessiné sur un canvas fixe, derrière tout le reste, à faible opacité.
     ================================================================ */
  function startBackground() {
    var cv = document.getElementById('bg-anim');
    if (!cv || !cv.getContext) return;
    var ctx = cv.getContext('2d'), W = 0, H = 0, dpr = 1, neurons = [], signals = [], last = 0;
    var VIOLET = '183, 156, 255', PINK = '225, 70, 255', SOFT = '255, 122, 217';

    function resize() {
      dpr = 1; // le fond est flou et discret : la pleine résolution n'apporte rien et coûte cher
      W = window.innerWidth; H = window.innerHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.round(Math.min(34, Math.max(14, W * H / 42000)));
      neurons = [];
      for (var i = 0; i < count; i++) {
        neurons.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * 6, vy: (Math.random() - .5) * 6, r: 1.6 + Math.random() * 1.8, glow: 0 });
      }
      signals = [];
    }

    // Hélice d'ADN : deux brins en sinusoïde, barreaux entre eux, profondeur simulée
    function helix(cx, cy, len, angle, amp, t, alpha) {
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(angle);
      var step = 9, k = 0.045;
      for (var y = -len / 2; y <= len / 2; y += step) {
        var ph = y * k + t;
        var x1 = Math.sin(ph) * amp, x2 = Math.sin(ph + Math.PI) * amp;
        var d1 = (Math.cos(ph) + 1) / 2, d2 = (Math.cos(ph + Math.PI) + 1) / 2;
        var fade = 1 - Math.pow(Math.abs(y) / (len / 2), 3);
        if (Math.round(y / step) % 3 === 0) {
          ctx.strokeStyle = 'rgba(' + VIOLET + ',' + (alpha * 0.45 * fade).toFixed(3) + ')';
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(x1, y); ctx.lineTo(x2, y); ctx.stroke();
        }
        ctx.fillStyle = 'rgba(' + PINK + ',' + (alpha * (0.35 + 0.65 * d1) * fade).toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(x1, y, 1.2 + 1.8 * d1, 0, 6.283); ctx.fill();
        ctx.fillStyle = 'rgba(' + VIOLET + ',' + (alpha * (0.35 + 0.65 * d2) * fade).toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(x2, y, 1.2 + 1.8 * d2, 0, 6.283); ctx.fill();
      }
      ctx.restore();
    }

    // Tracé cardiaque qui défile, avec une tête lumineuse
    var BEAT = [[0, 0], [0.30, 0], [0.34, -0.12], [0.38, 0], [0.44, 0], [0.47, 0.16], [0.5, -1], [0.53, 0.42], [0.56, 0], [0.64, 0], [0.70, -0.22], [0.76, 0], [1, 0]];
    function ecg(y, amp, period, speed, t, alpha) {
      var off = (t * speed) % period;
      ctx.lineWidth = 1.2; ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(' + SOFT + ',' + alpha.toFixed(3) + ')';
      ctx.beginPath();
      for (var x0 = -period + off; x0 < W + period; x0 += period) {
        BEAT.forEach(function (p, i) {
          var x = x0 + p[0] * period, yy = y + p[1] * amp;
          if (x0 === -period + off && i === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
        });
      }
      ctx.stroke();
      // tête lumineuse
      var hx = (t * speed * 1.6) % (W + 200) - 100;
      var g = ctx.createRadialGradient(hx, y, 0, hx, y, 60);
      g.addColorStop(0, 'rgba(' + PINK + ',' + (alpha * 1.6).toFixed(3) + ')'); g.addColorStop(1, 'rgba(' + PINK + ',0)');
      ctx.fillStyle = g; ctx.fillRect(hx - 60, y - 60, 120, 120);
    }

    function frame(now) {
      // 24 images par seconde suffisent pour un décor lent ; on laisse le reste au zoom
      if (!REDUCED && now - last < 41) { requestAnimationFrame(frame); return; }
      var t = now / 1000, dt = Math.min(0.08, (now - last) / 1000 || 0); last = now;
      ctx.clearRect(0, 0, W, H);

      // Neurones : connexions entre voisins, influx qui voyagent d'un neurone à l'autre
      var maxD = Math.min(190, Math.max(130, W / 9));
      neurons.forEach(function (n) {
        n.x += n.vx * dt; n.y += n.vy * dt;
        if (n.x < -20) n.x = W + 20; if (n.x > W + 20) n.x = -20;
        if (n.y < -20) n.y = H + 20; if (n.y > H + 20) n.y = -20;
        n.glow = Math.max(0, n.glow - dt * 0.8);
      });
      ctx.lineWidth = 1;
      for (var i = 0; i < neurons.length; i++) {
        for (var j = i + 1; j < neurons.length; j++) {
          var a = neurons[i], b = neurons[j], dx = a.x - b.x, dy = a.y - b.y, dd = Math.sqrt(dx * dx + dy * dy);
          if (dd < maxD) {
            ctx.strokeStyle = 'rgba(' + VIOLET + ',' + ((1 - dd / maxD) * 0.13).toFixed(3) + ')';
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
      }
      if (!REDUCED && Math.random() < dt * 1.2 && neurons.length > 1) {
        var from = neurons[Math.floor(Math.random() * neurons.length)], best = null, bd = 1e9;
        neurons.forEach(function (m) { var d0 = Math.hypot(m.x - from.x, m.y - from.y); if (m !== from && d0 < maxD && d0 < bd) { bd = d0; best = m; } });
        if (best) { signals.push({ a: from, b: best, p: 0 }); from.glow = 1; }
      }
      signals = signals.filter(function (s) {
        s.p += dt * 0.9;
        if (s.p >= 1) { s.b.glow = 1; return false; }
        var x = s.a.x + (s.b.x - s.a.x) * s.p, y = s.a.y + (s.b.y - s.a.y) * s.p;
        ctx.fillStyle = 'rgba(' + SOFT + ',0.7)';
        ctx.beginPath(); ctx.arc(x, y, 1.8, 0, 6.283); ctx.fill();
        return true;
      });
      neurons.forEach(function (n) {
        if (n.glow > 0) {
          var g = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, 16);
          g.addColorStop(0, 'rgba(' + PINK + ',' + (0.35 * n.glow).toFixed(3) + ')'); g.addColorStop(1, 'rgba(' + PINK + ',0)');
          ctx.fillStyle = g; ctx.fillRect(n.x - 16, n.y - 16, 32, 32);
        }
        ctx.fillStyle = 'rgba(' + VIOLET + ',' + (0.32 + 0.5 * n.glow).toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, 6.283); ctx.fill();
      });

      // Hélices d'ADN sur les bords, qui tournent lentement
      var small = W < 760;
      helix(W * 0.06, H * 0.5, H * 0.9, 0.08, small ? 14 : 24, t * 0.9, 0.42);
      helix(W * 0.94, H * 0.45, H * 0.85, -0.1, small ? 14 : 24, -t * 0.8 + 1.5, 0.42);
      if (!small) helix(W * 0.5, H * 0.93, W * 0.42, Math.PI / 2, 16, t * 0.7 + 3, 0.22);

      // Rythme cardiaque en haut et en bas de l'écran
      ecg(H * 0.16, small ? 16 : 26, small ? 170 : 260, 38, t, 0.10);
      ecg(H * 0.84, small ? 14 : 22, small ? 150 : 220, 30, t + 7, 0.08);

      if (!REDUCED) requestAnimationFrame(frame);
    }

    resize();
    window.addEventListener('resize', resize);
    requestAnimationFrame(frame);
  }

  /* ================================================================
     6. DÉMARRAGE
     ================================================================ */
  function start() {
    stage = document.getElementById('stage');
    worldEl = document.getElementById('world');
    svg = document.getElementById('world-svg');
    gridEl = document.getElementById('grid');
    sheet = document.getElementById('sheet');
    measureViewport();
    startBackground();
    buildWorld();
    layoutWorld();
    paintVisited();
    if (BROUILLON) addDraftBanner();
    if (introSeen) document.body.classList.add('intro-done');
    bindInputs();
    var h = decodeURIComponent((location.hash || '').slice(1));
    if (h && byId[h]) {
      goTo(h, { instant: true });
    } else {
      setCurrent('overview');
      var t = fitFor('overview');
      if (REDUCED) { cam.cx = t.cx; cam.cy = t.cy; cam.z = t.z; requestRender(); }
      else {
        cam.cx = t.cx; cam.cy = t.cy; cam.z = t.z * 0.35;
        render();
        setTimeout(function () { fly(t); }, 120);
      }
    }
    document.body.classList.add('is-ready');
  }

  if (location.search) {
    document.querySelectorAll('a[data-keepq]').forEach(function (a) { a.setAttribute('href', a.getAttribute('href') + location.search); });
  }
  var fontsReady = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();
  Promise.all([detectProofs(), fontsReady]).then(function () {
    if (PRINT) renderPrint(); else start();
  }).catch(function (err) {
    console.error(err);
    if (PRINT) renderPrint(); else start();
  });
})();
