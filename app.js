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
  // Version du site (le ?v= de app.js) : ajoutée aux images pour qu'une photo remplacée s'affiche tout de suite
  var ASSET_V = ((document.currentScript && /[?&]v=(\d+)/.exec(document.currentScript.src)) || [])[1] || '';
  var VQ = ASSET_V ? '?v=' + ASSET_V : '';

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
          var src = 'preuves/' + p.fichier + '.' + exts[i++] + VQ;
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
      (id.photo ? '<div class="core__photo"><img src="' + esc(id.photo) + VQ + '" alt="Portrait de ' + esc(id.prenom + ' ' + id.nom) + '"></div>' : '') +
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

  // Étiquette d'une rubrique : titre au centre de la sphère, et ses sous-thèmes en pastilles
  // reliées à la sphère par un fil fin (comme des structures connectées).
  function renderZoneLabel(z, rpx, outward) {
    var tags = z.desc.split(/,\s*/);
    // Pastilles du côté extérieur du réseau, pour ne pas encombrer l'espace entre les sphères
    var spread = tags.length === 1 ? [0] : tags.length === 2 ? [-34, 34] : [-58, 0, 58];
    var pills = tags.map(function (t, i) {
      var a = outward + spread[i % spread.length] * Math.PI / 180, R = rpx * 1.07;
      var x = Math.cos(a) * R, y = Math.sin(a) * R;
      var right = Math.cos(a) >= 0;
      return '<span class="zpill' + (right ? '' : ' zpill--left') + '" style="left:calc(50% + ' + x.toFixed(0) + 'px);top:calc(50% + ' + y.toFixed(0) + 'px)">' +
        '<i></i>' + esc(t.charAt(0).toUpperCase() + t.slice(1)) + '</span>';
    }).join('');
    return '<div class="zlabel">' + pills + '<span class="zlabel__num">' + z.num + '</span>' +
      '<h2 class="zlabel__title">' + esc(z.titre) + '</h2>' +
      '<span class="zlabel__hint"><i></i>Zoomer pour découvrir</span></div>';
  }

  // Illustrations scientifiques discrètes : une seule par rubrique, à un endroit précis
  var ILLUS = {
    // Qui je suis : un tracé cardiaque (ce qui me fait avancer)
    ecg: '<svg class="illus illus--ecg" viewBox="0 0 320 70" aria-hidden="true">' +
      '<path class="illus__base" d="M0 40 H70 L80 34 L90 40 H110 L118 46 L128 8 L138 60 L146 40 H170 L182 30 L194 40 H320"/>' +
      '<path class="illus__pulse" pathLength="100" d="M0 40 H70 L80 34 L90 40 H110 L118 46 L128 8 L138 60 L146 40 H170 L182 30 L194 40 H320"/>' +
      '</svg>',
    // Mon parcours : imagerie médicale, une échographie (clin d'œil à TechNat'ILIS)
    echo: '<svg class="illus illus--echo" viewBox="0 0 240 150" aria-hidden="true">' +
      '<defs><radialGradient id="echoG" cx="50%" cy="0%" r="100%"><stop offset="0%" stop-color="#E9DBFF" stop-opacity=".35"/><stop offset="100%" stop-color="#6D35E8" stop-opacity=".05"/></radialGradient>' +
      '<clipPath id="echoClip"><path d="M120 6 L222 140 A170 170 0 0 1 18 140 Z"/></clipPath></defs>' +
      '<path d="M120 6 L222 140 A170 170 0 0 1 18 140 Z" fill="url(#echoG)" class="illus__frame"/>' +
      '<g clip-path="url(#echoClip)" class="illus__speckle">' +
        '<ellipse cx="124" cy="92" rx="34" ry="22" class="illus__organ"/>' +
        '<ellipse cx="112" cy="88" rx="12" ry="9" class="illus__organ illus__organ--in"/>' +
        '<path d="M60 118 Q120 98 180 118" class="illus__arc"/><path d="M48 132 Q120 112 192 132" class="illus__arc"/>' +
        '<line x1="120" y1="6" x2="120" y2="160" class="illus__scan"/></g>' +
      '<text x="6" y="14">ÉCHO</text></svg>',
    // Mon développement : une seule hélice d'ADN, horizontale (croissance)
    dna: '<svg class="illus illus--dna" viewBox="0 0 300 70" aria-hidden="true"><g class="illus__dna">' +
      (function () {
        var s = '', i, x, a, b;
        for (i = 0; i <= 30; i++) {
          x = i * 10; a = 35 + Math.sin(i * 0.55) * 22; b = 35 - Math.sin(i * 0.55) * 22;
          if (i % 2 === 0) s += '<line x1="' + x + '" y1="' + a.toFixed(1) + '" x2="' + x + '" y2="' + b.toFixed(1) + '" class="illus__rung"/>';
          s += '<circle cx="' + x + '" cy="' + a.toFixed(1) + '" r="2.4" class="illus__bp"/><circle cx="' + x + '" cy="' + b.toFixed(1) + '" r="2.4" class="illus__bp illus__bp--2"/>';
        }
        return s;
      })() + '</g></svg>'
  };
  // Repères pour les fiches détaillées, selon la famille de compétences
  var GLYPH = {
    com: '<svg class="glyph" viewBox="0 0 80 40" aria-hidden="true"><path d="M0 20 Q10 4 20 20 T40 20 T60 20 T80 20"/><path d="M0 20 Q10 30 20 20 T40 20 T60 20 T80 20" class="glyph__2"/></svg>',
    per: '<svg class="glyph" viewBox="0 0 80 60" aria-hidden="true"><path d="M20 10 L36 1 L52 10 L52 28 L36 37 L20 28 Z"/><path d="M52 28 L66 36 L66 52"/><path d="M20 28 L8 36"/><circle cx="66" cy="54" r="3"/><circle cx="7" cy="37" r="3"/></svg>',
    agi: '<svg class="glyph" viewBox="0 0 80 60" aria-hidden="true"><circle cx="40" cy="30" r="7"/><path d="M40 23 L34 4 M47 28 L76 20 M45 36 L66 56 M33 33 L6 44 M35 25 L10 12"/><circle cx="34" cy="4" r="2.5"/><circle cx="76" cy="20" r="2.5"/><circle cx="66" cy="56" r="2.5"/><circle cx="6" cy="44" r="2.5"/></svg>'
  };
  // Signature graphique propre à chaque compétence (abstraite, en trait fin, couleur de la famille)
  var SIG = (function () {
    var w = function (inner) { return '<svg class="sig" viewBox="0 0 120 70" aria-hidden="true">' + inner + '</svg>'; };
    var dots = function (pts, r) { return pts.map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (r || 3) + '"/>'; }).join(''); };
    return {
      // Communiquer et transmettre : une onde qui se propage depuis une source
      transmettre: w('<circle cx="14" cy="35" r="5" class="sig__fill"/><path d="M26 20 Q34 35 26 50"/><path d="M38 12 Q50 35 38 58" class="sig__2"/><path d="M50 5 Q66 35 50 65" class="sig__3"/><path d="M62 35 Q70 22 78 35 T94 35 T110 35"/>'),
      // Travailler en équipe : des nœuds interconnectés, sans centre
      equipe: w('<path d="M20 20 L55 12 L95 24 L100 52 L60 60 L22 50 Z"/><path d="M20 20 L60 60 M55 12 L100 52 M95 24 L22 50 M55 12 L60 60" class="sig__2"/>' + dots([[20, 20], [55, 12], [95, 24], [100, 52], [60, 60], [22, 50]])),
      // Leadership : un réseau organisé autour d'un pivot
      leadership: w('<path d="M60 35 L18 14 M60 35 L14 50 M60 35 L36 64 M60 35 L88 64 M60 35 L106 48 M60 35 L100 10"/><circle cx="60" cy="35" r="11" class="sig__2"/><circle cx="60" cy="35" r="6" class="sig__fill"/>' + dots([[18, 14], [14, 50], [36, 64], [88, 64], [106, 48], [100, 10]])),
      // Fiabilité : une structure stable (treillis)
      fiabilite: w('<path d="M15 60 L35 25 L55 60 L75 25 L95 60 L105 42"/><path d="M15 60 H105 M35 25 H95" class="sig__2"/><path d="M35 25 L25 42 M55 60 L65 42 M75 25 L85 42" class="sig__3"/>' + dots([[15, 60], [35, 25], [55, 60], [75, 25], [95, 60]], 2.6)),
      // Empathie : deux ondes qui entrent en résonance
      empathie: w('<path d="M4 35 C18 5 30 5 44 35 S70 65 84 35 S106 15 116 35"/><path d="M4 35 C18 60 30 60 44 35 S70 8 84 35 S106 52 116 35" class="sig__2"/><circle cx="44" cy="35" r="4" class="sig__fill"/><circle cx="84" cy="35" r="4" class="sig__fill"/>'),
      // Organisation : une grille ordonnée parcourue par un chemin
      organisation: w('<path d="M20 14 H100 M20 35 H100 M20 56 H100 M20 14 V56 M47 14 V56 M73 14 V56 M100 14 V56" class="sig__3"/><path d="M20 14 L47 14 L47 35 L73 35 L73 56 L100 56"/>' + dots([[20, 14], [47, 35], [73, 56], [100, 56]], 3.2)),
      // Persévérance : une courbe qui progresse, palier après palier
      perseverance: w('<path d="M8 62 L28 62 L32 50 L50 50 L54 38 L72 38 L76 26 L94 26 L98 12 L114 12"/><path d="M8 66 L114 66" class="sig__3"/><circle cx="114" cy="12" r="4.5" class="sig__fill"/>'),
      // Flexibilité : un réseau dynamique qui se reconfigure
      flexibilite: w('<path d="M15 45 Q35 10 60 30 T105 25"/><path d="M15 45 Q40 65 62 45 T105 55" class="sig__2"/><path d="M60 30 L62 45 M105 25 L105 55" class="sig__3"/>' + dots([[15, 45], [60, 30], [62, 45], [105, 25], [105, 55]])),
      // Gestion du stress : un tracé cardiaque qui s'apaise
      stress: w('<path d="M4 38 L14 38 L18 8 L24 66 L29 38 L40 38 L44 22 L49 52 L53 38 L66 38 L69 30 L72 45 L75 38 L116 38"/><circle cx="116" cy="38" r="3.5" class="sig__fill"/>'),
      // Curiosité : une ramification qui explore
      curiosite: w('<path d="M10 58 L40 40 L66 44 L92 22 M40 40 L52 16 M66 44 L84 60 M92 22 L112 14 M92 22 L108 36 M52 16 L70 8"/>' + dots([[10, 58], [40, 40], [66, 44], [92, 22], [52, 16], [84, 60], [112, 14], [108, 36], [70, 8]], 2.8))
    };
  })();
  function zoneHead(num, title, sub, illus) {
    return '<header class="zhead"><span class="zhead__num">' + num + '</span><div><h2>' + esc(title) + '</h2>' + (sub ? '<p>' + sub + '</p>' : '') + '</div>' +
      (illus && ILLUS[illus] ? '<div class="zhead__illus">' + ILLUS[illus] + '</div>' : '') + '</header>';
  }

  // Rangée de chiffres clés (même style que dans « Qui je suis »)
  function stats(arr) {
    return '<div class="qui__stats">' + arr.map(function (c) { return '<div class="qstat"><b>' + esc(String(c.valeur)) + '</b><span>' + esc(c.texte) + '</span></div>'; }).join('') + '</div>';
  }

  /* ---------- Zone 1 : Qui je suis ---------- */
  function renderQui() {
    var q = C.quiJeSuis, d = q.disc;
    var proofBtn = proofShown(d.preuve) ? '<button type="button" class="link" data-goto="pr-leadership-' + d.preuve + '">Voir le résultat du test →</button>' : '';

    // Roue DISC : les quatre styles en quadrants ; seuls les styles dominants sont allumés.
    // Aucun score n'est inventé : la roue montre la dominante, pas des pourcentages.
    var quads = [['D', 'Dominance', 180], ['I', 'Influence', 270], ['S', 'Stabilité', 0], ['C', 'Conformité', 90]];
    var arc = function (a0, a1, r0, r1) {
      var p = function (a, r) { var t = a * Math.PI / 180; return (100 + r * Math.cos(t)).toFixed(2) + ' ' + (100 + r * Math.sin(t)).toFixed(2); };
      return 'M' + p(a0, r1) + ' A' + r1 + ' ' + r1 + ' 0 0 1 ' + p(a1, r1) + ' L' + p(a1, r0) + ' A' + r0 + ' ' + r0 + ' 0 0 0 ' + p(a0, r0) + ' Z';
    };
    var wheel = '<svg class="discw" viewBox="0 0 200 200" role="img" aria-label="Profil DISC : dominantes ' + d.dominants.join(' et ') + '">' +
      '<defs><linearGradient id="discOn" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8B5CF6"/><stop offset="1" stop-color="#E146FF"/></linearGradient></defs>' +
      '<circle cx="100" cy="100" r="96" class="discw__ring"/>' +
      quads.map(function (x) {
        var on = d.dominants.indexOf(x[0]) >= 0, a0 = x[2] + 3, a1 = x[2] + 87, mid = (x[2] + 45) * Math.PI / 180;
        return '<path d="' + arc(a0, a1, 38, on ? 92 : 80) + '" class="discw__q' + (on ? ' is-on' : '') + '"/>' +
          '<text x="' + (100 + 62 * Math.cos(mid)).toFixed(1) + '" y="' + (100 + 62 * Math.sin(mid) + 8).toFixed(1) + '" class="discw__l' + (on ? ' is-on' : '') + '">' + x[0] + '</text>' +
          '<text x="' + (100 + 62 * Math.cos(mid)).toFixed(1) + '" y="' + (100 + 62 * Math.sin(mid) + 20).toFixed(1) + '" class="discw__n' + (on ? ' is-on' : '') + '">' + x[1] + '</text>';
      }).join('') +
      '<circle cx="100" cy="100" r="30" class="discw__core"/><text x="100" y="98" class="discw__c">' + d.dominants.join(' · ') + '</text><text x="100" y="112" class="discw__cs">dominantes</text></svg>';

    // Langues sur l'échelle européenne (A1 à C2)
    var CECR = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
    var langs = q.langues.map(function (l) {
      return '<div class="cecr"><div class="cecr__top"><b>' + esc(l.nom) + '</b><span>' + esc(l.niveau) + '</span></div><div class="cecr__bar' + (l.cecr ? '' : ' is-self') + '">' +
        CECR.map(function (c, i) { return '<i class="' + (l.cecr && i < l.cecr ? 'is-on' : '') + '" title="' + c + '"></i>'; }).join('') + '</div></div>';
    }).join('') + '<div class="cecr__scale">' + CECR.map(function (c) { return '<span>' + c + '</span>'; }).join('') + '</div>';

    // Indicateurs : jauges circulaires pour les scores, badge pour un niveau
    var inds = (q.indicateurs || []).map(function (it) {
      var vis2 = it.ratio == null
        ? '<svg viewBox="0 0 60 60" class="ind__badge"><path d="M30 5 L36 22 L54 22 L40 33 L45 51 L30 40 L15 51 L20 33 L6 22 L24 22 Z"/></svg>'
        : '<svg viewBox="0 0 60 60" class="ind__ring"><circle cx="30" cy="30" r="24" class="ind__track"/><circle cx="30" cy="30" r="24" class="ind__val" pathLength="100" style="stroke-dasharray:' + (it.ratio * 100).toFixed(1) + ' 100"/></svg>';
      return '<div class="ind">' + vis2 + '<div class="ind__txt"><b>' + esc(it.valeur) + '</b><span>' + esc(it.nom) + '</span><small>' + esc(it.detail || '') + '</small></div></div>';
    }).join('');

    // Le rythme cardiaque traverse toute la rubrique, comme un fil conducteur
    var beats = '';
    for (var b = 0; b < 7; b++) { var x0 = b * 200; beats += (b ? ' L' : 'M') + x0 + ' 35 H' + (x0 + 70) + ' L' + (x0 + 78) + ' 30 L' + (x0 + 86) + ' 35 H' + (x0 + 98) + ' L' + (x0 + 104) + ' 40 L' + (x0 + 112) + ' 6 L' + (x0 + 120) + ' 62 L' + (x0 + 127) + ' 35 H' + (x0 + 148) + ' L' + (x0 + 158) + ' 26 L' + (x0 + 168) + ' 35 H' + (x0 + 200); }
    var ecgBand = '<svg class="qui__ecg" viewBox="0 0 1400 70" preserveAspectRatio="none" aria-hidden="true"><path d="' + beats + '" class="qui__ecg-base"/><path d="' + beats + '" pathLength="100" class="qui__ecg-pulse"/></svg>';

    var lead = q.enBref[0], restBref = q.enBref.slice(1);
    return '<div class="panel qui">' +
      zoneHead('01', 'Qui je suis', 'Outil de présentation') + ecgBand +
      '<div class="qui__grid">' +
      '<section class="qui__col qui__col--main">' +
      '<p class="qui__lead">' + fmt(lead) + '</p>' +
      '<div class="qui__stats">' + (q.chiffres || []).map(function (c) { return '<div class="qstat"><b>' + esc(c.valeur) + '</b><span>' + esc(c.texte) + '</span></div>'; }).join('') + '</div>' +
      paras(restBref) +
      '<h3 class="h-label">Ce qui me fait avancer</h3>' + paras(q.moteur) +
      (C.identite.linkedin || C.identite.email ? '<p class="qui__contact">' +
        (C.identite.linkedin ? '<a href="' + esc(C.identite.linkedin) + '" target="_blank" rel="noopener">LinkedIn : sana-tarafi ↗</a>' : '') +
        (C.identite.email ? '<a href="mailto:' + esc(C.identite.email) + '">' + esc(C.identite.email) + '</a>' : '') + '</p>' : '') +
      '</section>' +
      '<section class="qui__col qui__col--disc"><h3 class="h-label">Mon profil DISC</h3>' + wheel +
      '<div class="qui__disctxt">' + paras([d.resultat, d.lecture]) + '<p class="qui__discintro">' + fmt(d.intro) + '</p></div>' + piste(d.piste) + proofBtn +
      '<button type="button" class="link" data-goto="skill-leadership">Lien avec ma compétence leadership →</button>' +
      '</section>' +
      '<section class="qui__col"><h3 class="h-label">Langues</h3>' + langs +
      '<h3 class="h-label">Certifications</h3><div class="inds">' + inds + '</div>' +
      '<div class="tags tags--tools">' + (q.autresOutils || []).map(function (o) { return '<span class="tagi">' + esc(o) + '</span>'; }).join('') + '</div>' +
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
    // Chiffres calculés à partir des données (rien d'inventé)
    var faites = P.experiences.filter(function (x) { return !x.avenir; }).length;
    var st = stats([
      { valeur: P.formation.length, texte: 'étapes de formation, du bac au Master' },
      { valeur: faites, texte: 'expériences professionnelles en santé' },
      { valeur: P.projets.length, texte: 'projets et engagements personnels' }
    ]);
    return '<div class="panel parcours">' +
      zoneHead('02', 'Mon parcours', 'Formation, expériences professionnelles et projets personnels : les trois sphères de mon e-portfolio', 'echo') +
      '<div class="parc__top">' + st + '<button type="button" class="link parc__coh" data-goto="coherence">Cohérence de mon parcours →</button></div>' +
      '<div class="tl">' +
      '<div class="tl__row tl__row--years"><span class="tl__label"></span><div class="tl__grid">' + YEARS.map(function (y) { return '<span class="tl__year">' + y + '</span>'; }).join('') + '</div></div>' +
      '<svg class="tl__axis" viewBox="0 0 1000 10" preserveAspectRatio="none" aria-hidden="true"><path d="M0 5 H1000" class="tl__sig-base"/><path d="M0 5 H1000" pathLength="100" class="tl__sig-pulse"/></svg>' +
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
    // Trajectoire : les trois orientations successives reliées par un même fil
    var etapes = [c.virages[0].de].concat(c.virages.map(function (v) { return v.vers; }));
    var quand = ['LAS 1 et LAS 2', 'LAS 3', 'Master'];
    var traj = '<div class="traj">' +
      '<svg class="traj__line" viewBox="0 0 1000 40" preserveAspectRatio="none" aria-hidden="true"><path d="M60 20 C230 -6 330 46 500 20 S770 -6 940 20" class="traj__base"/><path d="M60 20 C230 -6 330 46 500 20 S770 -6 940 20" pathLength="100" class="traj__pulse"/></svg>' +
      '<ol class="traj__nodes">' + etapes.map(function (e, i) {
        return '<li class="traj__n' + (i === etapes.length - 1 ? ' is-now' : '') + '"><i></i><b>' + esc(e) + '</b><span>' + quand[i] + '</span></li>';
      }).join('') + '</ol>' +
      '<div class="traj__whys">' + c.virages.map(function (v) { return '<p class="vir__why">' + (vis(v.pourquoi) ? fmt(v.pourquoi) : '') + '</p>'; }).join('') + '</div>' +
      '</div>';
    // Profil hybride : trois cercles qui se recoupent
    var pos = [[140, 120], [300, 120], [220, 232]];
    var venn = '<svg class="venn" viewBox="0 0 440 350" role="img" aria-label="Profil hybride : ' + c.piles.map(function (p) { return p.nom; }).join(', ') + '">' +
      c.piles.map(function (p, i) {
        var x = pos[i][0], y = pos[i][1], tx = x + (i === 0 ? -30 : i === 1 ? 30 : 0), ty = y + (i === 2 ? 46 : -42);
        return '<circle cx="' + x + '" cy="' + y + '" r="100" class="venn__c venn__c--' + i + '"/>' +
          '<text x="' + tx + '" y="' + ty + '" class="venn__t venn__t--' + i + '">' + esc(p.nom) + '</text>' +
          p.items.map(function (s, k) { return '<text x="' + tx + '" y="' + (ty + 17 + k * 14) + '" class="venn__i">' + esc(s) + '</text>'; }).join('');
      }).join('') +
      '<circle cx="220" cy="155" r="5" class="venn__core"/><text x="220" y="176" class="venn__h">profil hybride</text></svg>';
    return '<div class="panel coh">' +
      '<span class="h-label">Consigne : cohérence du parcours</span><h3 class="coh__title">' + esc(c.titre) + '</h3>' +
      '<div class="coh__grid">' +
      '<section class="coh__a"><p class="zlead">' + fmt(c.constat) + '</p>' + traj +
      '<p class="coh__fil">' + fmt(c.fil) + '</p></section>' +
      '<section class="coh__b"><span class="h-label">Ce que cela m’apporte</span>' + venn +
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
  // Courbe douce entre deux points (pour des liaisons organiques plutôt que des traits droits)
  function qcurve(ax, ay, bx, by, bend) {
    var dx = bx - ax, dy = by - ay, mx = (ax + bx) / 2 - dy * bend, my = (ay + by) / 2 + dx * bend;
    return 'M' + ax.toFixed(2) + ' ' + ay.toFixed(2) + ' Q' + mx.toFixed(2) + ' ' + my.toFixed(2) + ' ' + bx.toFixed(2) + ' ' + by.toFixed(2);
  }
  function pol(a, r) { var t = a * Math.PI / 180; return [50 + r * Math.cos(t), 50 + r * Math.sin(t)]; }

  function renderConstellation(fam) {
    // Chaque famille est un réseau : toutes les compétences approfondies sont reliées entre elles
    // par des synapses courbes, les compétences secondaires s'y raccrochent par des fibres fines.
    // Le réseau s'illumine à mesure qu'on s'en approche (voir .const__svg dans le CSS).
    var L = constellationLayout(fam), f = FCLS[fam.id];
    var RR = 30, RD = 41;
    var lines = '', items = '', syn = '', pts = [];
    fam.competences.forEach(function (id, i) {
      var p = pol(L.ret[i], RR); pts.push(p);
      items += '<div class="slot slot--skill" data-slot="skill-' + id + '" style="left:' + p[0].toFixed(2) + '%;top:' + p[1].toFixed(2) + '%"></div>';
    });
    var k = 0;
    for (var i = 0; i < pts.length; i++) for (var j = i + 1; j < pts.length; j++) {
      var bend = (k % 2 ? 0.16 : -0.16) * (j - i === 1 || (i === 0 && j === pts.length - 1) ? 1 : 0.45);
      var d = qcurve(pts[i][0], pts[i][1], pts[j][0], pts[j][1], bend);
      lines += '<path id="syn-' + fam.id + '-' + k + '" d="' + d + '" class="cl-main"/>';
      var mx = (pts[i][0] + pts[j][0]) / 2 - (pts[j][1] - pts[i][1]) * bend / 2, my = (pts[i][1] + pts[j][1]) / 2 + (pts[j][0] - pts[i][0]) * bend / 2;
      syn += '<circle cx="' + mx.toFixed(2) + '" cy="' + my.toFixed(2) + '" r=".8" class="cl-syn"/>';
      k++;
    }
    fam.autres.forEach(function (o, i) {
      var a = L.disc[i];
      var p = pol(a, RD);
      // fibre vers la compétence approfondie la plus proche
      var near = pts.reduce(function (b, q) { return Math.hypot(q[0] - p[0], q[1] - p[1]) < Math.hypot(b[0] - p[0], b[1] - p[1]) ? q : b; }, pts[0]);
      lines += '<path d="' + qcurve(near[0], near[1], p[0], p[1], i % 2 ? 0.22 : -0.22) + '" class="cl-minor"/>';
      items += '<div class="minor" style="left:' + p[0].toFixed(2) + '%;top:' + p[1].toFixed(2) + '%"><i></i><b>' + esc(o.nom) + '</b><span>' + esc(o.mention) + '</span>' +
        (BROUILLON && o.piste ? '<em class="minor__piste">' + esc(o.piste) + '</em>' : '') + '</div>';
    });
    // un influx qui parcourt le réseau
    var pulse = REDUCED ? '' : '<circle r="1.3" class="cl-pulse"><animateMotion dur="5s" repeatCount="indefinite"><mpath href="#syn-' + fam.id + '-0"/></animateMotion></circle>';
    return '<div class="const fam-' + f + '">' +
      '<svg class="const__svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' + lines + syn + pulse + '</svg>' +
      '<div class="const__center"><span class="const__k">Famille</span><h3>' + esc(fam.nom) + '</h3><span class="const__n">' + fam.competences.length + ' compétences approfondies</span></div>' +
      items + '</div>';
  }

  function renderSkill(id) {
    var sk = SK[id], f = FCLS[sk.famille];
    return '<article class="skill fam-' + f + '" data-skill="' + id + '">' +
      '<div class="skill__face" aria-hidden="true"><div class="skill__orb"></div>' +
      '<div class="skill__sig">' + (SIG[id] || '') + '</div>' +
      '<strong class="skill__short">' + esc(sk.court) + '</strong>' +
      '<span class="skill__seen">✓ explorée</span></div>' +
      '<div class="skill__card">' +
      '<div class="skill__cardsig">' + (SIG[id] || '') + '</div>' +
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
    // La situation concrète passe en tête, en grand : c'est elle qui montre ce que j'ai réellement fait
    var situation = rub(4, 'Ce que j’ai fait · une situation concrète', paras(sk.situation) + (sk.complement ? '<p class="rub__note">' + fmt(sk.complement) + '</p>' : ''), 'rub--situation');
    var rest = [
      rub(2, 'Attendus professionnels', paras(sk.attendus), 'rub--attendus'),
      rub(3, 'Mon point de départ', paras(sk.depart) + piste(P.depart)),
      rub(5, 'Mon analyse réflexive', paras(sk.analyse) + piste(P.analyse)),
      rub(6, 'Mon niveau de maîtrise', lvl),
      rub(7, 'Mon évolution', paras(sk.evolution)),
      rub(8, 'Mes axes d’amélioration', paras(sk.axes) + piste(P.axes)),
      rub(9, 'Mon plan d’action', plan)
    ].join('');
    var head = '<header class="fiche__head"><span class="rub__n">01</span><div>' +
      '<span class="tag tag--' + f + '">' + esc(FAM[sk.famille].nom) + ' · Fiche détaillée</span>' +
      '<h3>' + esc(sk.nom) + '</h3><p class="fiche__def">' + fmt(sk.definition) + '</p></div>' +
      '<div class="fiche__glyph">' + (SIG[id] || GLYPH[f] || '') + '</div></header>';
    return '<article class="fiche fiche--v' + v + ' fam-' + f + '">' + head +
      '<div class="fiche__lead">' + situation + '</div>' +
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
    // Trajectoire du projet : aujourd'hui, le stage visé, puis l'après-Master (affiché seulement s'il est renseigné)
    var jalons = [
      { k: 'Aujourd’hui', t: 'M1 Healthcare Business, ILIS', cls: 'is-done' },
      { k: 'Court terme', t: d.projet.court, cls: 'is-next' }
    ];
    if (vis(d.projet.moyen)) jalons.push({ k: 'Après le Master', t: d.projet.moyen, cls: 'is-far' });
    var traj = '<div class="ptraj ptraj--' + jalons.length + '">' +
      '<svg class="ptraj__line" viewBox="0 0 1000 10" preserveAspectRatio="none" aria-hidden="true"><path d="M0 5 H1000" class="tl__sig-base"/><path d="M0 5 H1000" pathLength="100" class="tl__sig-pulse"/></svg>' +
      '<ol>' + jalons.map(function (j) { return '<li class="ptraj__n ' + j.cls + '"><i></i><span>' + j.k + '</span><p>' + fmt(j.t) + '</p></li>'; }).join('') + '</ol></div>';
    var forces = d.forces.items.map(function (f) {
      var sk = f.competence && SK[f.competence];
      var inner = (sk ? '<span class="force__sig fam-' + FCLS[sk.famille] + '">' + SIG[f.competence] + '</span>' : '') + '<span class="force__txt"><b>' + esc(f.nom) + '</b><span>' + esc(f.detail) + '</span></span>';
      return sk ? '<button type="button" class="force" data-goto="fiche-' + f.competence + '">' + inner + '</button>' : '<div class="force">' + inner + '</div>';
    }).join('');
    return '<div class="panel dev">' +
      zoneHead('04', 'Mon développement', 'Outil de développement personnel et professionnel', 'dna') +
      '<p class="zlead dev__lead">' + fmt(d.projet.pourquoi) + '</p>' +
      '<section class="dev__projet" data-zoom="dev-projet"><h3 class="h-label">Mon projet professionnel</h3>' + traj + piste(d.projet.pisteMoyen) + '</section>' +
      '<div class="dev__grid">' +
      '<section class="dev__box dev__box--forces" data-zoom="dev-forces"><h3 class="h-label">Mes forces</h3><p class="muted">' + fmt(d.forces.intro) + '</p>' +
      '<div class="forces">' + forces + '</div></section>' +
      (list(d.axes.items) || BROUILLON ? '<section class="dev__box dev__box--axes" data-zoom="dev-axes"><h3 class="h-label">Mes axes de progrès</h3><p class="muted">' + fmt(d.axes.intro) + '</p>' + list(d.axes.items) + piste(d.axes.piste) + '</section>' : '') +
      (list(d.plan.items) || BROUILLON ? '<section class="dev__box dev__box--plan" data-zoom="dev-plan"><h3 class="h-label">Mon plan d’action</h3><p class="muted">' + fmt(d.plan.intro) + '</p>' + list(d.plan.items, 'list list--plan') + piste(d.plan.piste) + '</section>' : '') +
      '</div>' +
      (vis(d.bilan) ? '<section class="dev__bilan" data-zoom="dev-bilan"><h3 class="h-label">Ce que ce portfolio m’a appris</h3>' + paras(d.bilan) + '</section>' : '') +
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
      var sk = SK[id], n = (sk.preuves || []).filter(function (pid) { return PROOF[pid] && PROOF[pid].src; }).length;
      return '<button type="button" class="pmap__row" data-goto="fiche-' + id + '"><span class="pmap__sig fam-' + FCLS[sk.famille] + '">' + (SIG[id] || '') + '</span>' +
        '<span class="pmap__body"><span class="pmap__sk fam-' + FCLS[sk.famille] + '">' + esc(sk.nom) + '</span><span class="pmap__p">' + fmt(sk.preuveTexte) + '</span></span>' +
        '<span class="pmap__n fam-' + FCLS[sk.famille] + '" title="' + n + ' preuve' + (n > 1 ? 's' : '') + ' en image">' + (n ? new Array(n + 1).join('<i></i>') : '<small>texte</small>') + '</span>' +
        '<span class="pmap__go" aria-hidden="true">→</span></button>';
    }).join('');
    var refs = list(C.references.faites);
    // Chiffres calculés à partir des fichiers réellement présents dans preuves/
    var nImg = C.preuves.filter(function (p) { return PROOF[p.id] && PROOF[p.id].src; }).length;
    var nAtt = C.preuves.filter(function (p) { return p.groupe === 'attestations' && PROOF[p.id] && PROOF[p.id].src; }).length;
    return '<div class="panel preuves">' +
      zoneHead('05', 'Mes preuves', 'Annexes : preuves et références') +
      stats([
        { valeur: nImg, texte: 'preuves en image' },
        { valeur: nAtt, texte: 'attestations et certificats' }
      ]) +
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
    label: { outR: [0.28, 0.4] },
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
    var TOP_Y = -(860 + 575 + 120); // rond du haut : ne touche ni le noyau central (r 860) ni le portrait
    var ZR = 575;
    var angles = [-90, -18, 54, 126, 198];

    addNode({ id: 'overview', kind: 'virtual', title: 'Vue d’ensemble', parent: null, x: 0, y: 0, w: 1, h: 1 });
    addNode({ id: 'core', kind: 'core', title: C.identite.prenom + ' ' + C.identite.nom, parent: 'overview', html: renderCore(), dw: 1000, w: portrait ? 1100 : 1300, x: 0, y: 0, reader: true });

    C.zones.forEach(function (z, i) {
      var a = angles[i] * Math.PI / 180;
      var zx = RX * Math.cos(a), zy = RY * Math.sin(a);
      if (angles[i] === -90) zy = Math.min(zy, TOP_Y);
      zoneCircles.push({ id: 'zone-' + z.id, x: zx, y: zy, r: ZR, num: z.num, titre: z.titre });
      addNode({ id: 'zl-' + z.id, kind: 'label', title: z.titre, parent: 'overview', html: renderZoneLabel(z, ZR * 1000 / (portrait ? 1500 : 1000), Math.atan2(zy, zx)), dw: 1000, w: portrait ? 1500 : 1000, rw: 1560, x: zx, y: zy, focusable: false, clickTo: 'zone-' + z.id });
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
    addNode({ id: 'zone-developpement', kind: 'panel', title: 'Mon développement', parent: 'overview', html: renderDev(), dw: 1460, w: 1460, rw: 700, x: Z.developpement.cx, y: Z.developpement.cy, reader: true });
    // Sous-étapes de zoom : chaque partie du panneau devient une étape lisible du parcours guidé
    var DEV_PARTS = { 'dev-projet': 'Mon projet professionnel', 'dev-forces': 'Mes forces', 'dev-axes': 'Mes axes de progrès', 'dev-plan': 'Mon plan d’action', 'dev-bilan': 'Ce que ce portfolio m’a appris' };
    var devParts = [];
    byId['zone-developpement'].el.querySelectorAll('[data-zoom]').forEach(function (sec) {
      var pid = sec.getAttribute('data-zoom');
      devParts.push(pid);
      addNode({ id: pid, kind: 'virtual', title: DEV_PARTS[pid], parent: 'zone-developpement', zoomIn: 'zone-developpement', zoomEl: sec, maxZ: 1.45, sheetOf: 'zone-developpement', x: 0, y: 0, w: 1, h: 1 });
    });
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
    PATH.push('socle', 'grc', 'matrice', 'zone-developpement');
    PATH = PATH.concat(devParts);
    PATH.push('zone-preuves', 'overview');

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
    // Zones du bas : un panneau très haut ne doit pas remonter au-dessus de sa sphère (sinon il touche le noyau)
    // Zones du haut : un panneau très haut ne doit pas descendre sous sa sphère (sinon il touche la zone du bas)
    var coreN = byId.core, coreBottom = coreN.y + coreN.h / 2;
    zoneCircles.forEach(function (c) {
      var p = byId[c.id];
      if (!p || p.kind !== 'panel' || p.layout) return; // le parcours a sa propre mise en page (frise + cohérence)
      p.y = c.y;
      if (c.y > 0) {
        // ancré en haut de la sphère, et toujours sous le noyau (qui a grandi avec le portrait)
        var top = Math.max(c.y - c.r, coreBottom + 60);
        if (p.y - p.h / 2 < top) p.y = top + p.h / 2;
      } else if (c.y > -c.r && p.y + p.h / 2 > c.y + c.r) {
        // zone latérale haute (Mes preuves) : ancrée en bas de sa sphère, elle grandit vers le haut
        p.y = c.y + c.r - p.h / 2;
      }
    });
    // Aucune zone ne doit toucher le noyau : si son encadré le chevauche, on décale toute la zone
    // (encadré et tout son contenu) vers le haut ou vers le bas, loin du centre.
    var GAP = 70, cL = coreN.x - coreN.w / 2 - GAP, cR = coreN.x + coreN.w / 2 + GAP;
    var cT = coreN.y - coreN.h / 2 - GAP, cB = coreN.y + coreN.h / 2 + GAP;
    var ZONE_ROOTS = { 'zone-qui': ['zone-qui'], 'zone-parcours': ['zone-parcours', 'coherence'], 'zone-competences': ['zone-competences'], 'zone-developpement': ['zone-developpement'], 'zone-preuves': ['zone-preuves'] };
    function shiftTree(n, dy) { n.y += dy; if (n.y0 != null) n.y0 += dy; n.children.forEach(function (ch) { shiftTree(ch, dy); }); }
    zoneCircles.forEach(function (c) {
      var roots = (ZONE_ROOTS[c.id] || []).map(function (id) { return byId[id]; }).filter(Boolean);
      if (!roots.length) return;
      var L = Infinity, R = -Infinity, T = Infinity, B = -Infinity;
      roots.forEach(function (n) { L = Math.min(L, n.x - n.w / 2); R = Math.max(R, n.x + n.w / 2); T = Math.min(T, n.y - n.h / 2); B = Math.max(B, n.y + n.h / 2); });
      if (R <= cL || L >= cR || B <= cT || T >= cB) return; // pas de contact
      var dy = c.y < 0 ? cT - B : cB - T;
      // la cohérence est un enfant du parcours : on ne décale que les racines qui ne descendent pas d'une autre racine
      roots.forEach(function (n) { if (!(n.parent && roots.indexOf(byId[n.parent]) >= 0)) shiftTree(n, dy); });
    });
    // les descendants ancrés des cartes et constellations ont été calculés avant ce recentrage : on recalcule
    withEl.slice().sort(function (a, b) { return depth(a) - depth(b); }).forEach(function (n) {
      if (n.host && n.slot && n.host !== 'zone-parcours') {
        var h = byId[n.host], k = h.w / h.dw, o = offsetIn(n.slot, h.el);
        n.x = h.x - h.w / 2 + (o.x + n.slot.offsetWidth / 2) * k;
        n.y = h.y - h.h / 2 + (o.y + n.slot.offsetHeight / 2) * k;
      }
    });
    // Sous-étapes de zoom : cadrer une partie d'un panneau (calculé après le placement final du panneau)
    nodes.forEach(function (n) {
      if (!n.zoomIn) return;
      var h = byId[n.zoomIn], k = h.w / h.dw, o = offsetIn(n.zoomEl, h.el), m = 24;
      n.w = (n.zoomEl.offsetWidth + 2 * m) * k;
      n.h = (n.zoomEl.offsetHeight + 2 * m) * k;
      n.x = h.x - h.w / 2 + (o.x + n.zoomEl.offsetWidth / 2) * k;
      n.y = h.y - h.h / 2 + (o.y + n.zoomEl.offsetHeight / 2) * k;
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

  /* ---------- Univers : sphères translucides et connexions organiques (SVG du monde) ---------- */
  // Courbe organique (Bézier) entre deux points, bombée vers l'extérieur de l'univers
  function organicCurve(ax, ay, bx, by, bend) {
    var dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
    var nx = -uy, ny = ux, mx = (ax + bx) / 2, my = (ay + by) / 2;
    if (nx * mx + ny * my < 0) { nx = -nx; ny = -ny; }
    var c1x = ax + ux * L * 0.33 + nx * L * bend, c1y = ay + uy * L * 0.33 + ny * L * bend;
    var c2x = bx - ux * L * 0.33 + nx * L * bend, c2y = by - uy * L * 0.33 + ny * L * bend;
    var f = function (v) { return v.toFixed(1); };
    return {
      d: 'M' + f(ax) + ' ' + f(ay) + ' C' + f(c1x) + ' ' + f(c1y) + ' ' + f(c2x) + ' ' + f(c2y) + ' ' + f(bx) + ' ' + f(by),
      seg: ' C' + f(c1x) + ' ' + f(c1y) + ' ' + f(c2x) + ' ' + f(c2y) + ' ' + f(bx) + ' ' + f(by),
      at: function (t) {
        var u = 1 - t;
        return [u * u * u * ax + 3 * u * u * t * c1x + 3 * u * t * t * c2x + t * t * t * bx,
                u * u * u * ay + 3 * u * u * t * c1y + 3 * u * t * t * c2y + t * t * t * by];
      }
    };
  }
  function sphere(c, cls, idAttr) {
    var r = c.r, x = c.x, y = c.y;
    return '<g class="' + cls + '"' + (idAttr || '') + ' style="transform-origin:' + x + 'px ' + y + 'px">' +
      '<circle cx="' + x + '" cy="' + y + '" r="' + (r * 1.22) + '" fill="url(#sphGlow)"/>' +
      '<circle class="sph__body" cx="' + x + '" cy="' + y + '" r="' + r + '" fill="url(#sphBody)"/>' +
      '<ellipse class="sph__lat" cx="' + x + '" cy="' + y + '" rx="' + r + '" ry="' + (r * 0.3) + '"/>' +
      '<ellipse class="sph__lat sph__lat--2" cx="' + x + '" cy="' + y + '" rx="' + (r * 0.32) + '" ry="' + r + '"/>' +
      '<circle class="sph__rim" cx="' + x + '" cy="' + y + '" r="' + r + '"/>' +
      '<circle class="zone__pulse" cx="' + x + '" cy="' + y + '" r="' + r + '"/></g>';
  }
  function buildSvg(ZR) {
    var s = '<defs>' +
      '<radialGradient id="sphBody" cx="38%" cy="32%" r="72%">' +
        '<stop offset="0%" stop-color="#1A0B3D" stop-opacity=".55"/><stop offset="55%" stop-color="#1A0B3D" stop-opacity=".35"/>' +
        '<stop offset="85%" stop-color="#3A1A8A" stop-opacity=".18"/><stop offset="100%" stop-color="#E146FF" stop-opacity=".22"/></radialGradient>' +
      '<radialGradient id="sphGlow"><stop offset="70%" stop-color="#8B5CF6" stop-opacity=".16"/><stop offset="100%" stop-color="#8B5CF6" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="sphSpec"><stop offset="0%" stop-color="#FFFFFF" stop-opacity=".42"/><stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="nucBody" cx="50%" cy="46%" r="60%">' +
        '<stop offset="0%" stop-color="#140834" stop-opacity=".72"/><stop offset="62%" stop-color="#2A1066" stop-opacity=".42"/>' +
        '<stop offset="92%" stop-color="#E146FF" stop-opacity=".22"/><stop offset="100%" stop-color="#E146FF" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="nucHalo"><stop offset="55%" stop-color="#E146FF" stop-opacity=".12"/><stop offset="100%" stop-color="#6D35E8" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="dotglow"><stop offset="0%" stop-color="#E146FF" stop-opacity=".55"/><stop offset="100%" stop-color="#E146FF" stop-opacity="0"/></radialGradient>' +
      '</defs>';

    var n = zoneCircles.length;
    // Dendrites : du noyau vers chaque sphère, courbes fines et irrégulières
    zoneCircles.forEach(function (c, i) {
      var L = Math.hypot(c.x, c.y), ux = c.x / L, uy = c.y / L;
      var a = organicCurve(ux * 760, uy * 600, c.x - ux * c.r, c.y - uy * c.r, (i % 2 ? 0.07 : -0.07));
      var b = organicCurve(ux * 760, uy * 600, c.x - ux * c.r, c.y - uy * c.r, (i % 2 ? -0.04 : 0.05));
      s += '<path class="dendrite" d="' + a.d + '"/><path class="dendrite dendrite--thin" d="' + b.d + '"/>';
    });

    // Axones entre sphères voisines : trois brins entrelacés + synapses lumineuses
    var curves = [], strands = '', syn = '';
    zoneCircles.forEach(function (c, i) {
      var nx = zoneCircles[(i + 1) % n];
      var dx = nx.x - c.x, dy = nx.y - c.y, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
      var ax = c.x + ux * c.r, ay = c.y + uy * c.r, bx = nx.x - ux * nx.r, by = nx.y - uy * nx.r;
      var main = organicCurve(ax, ay, bx, by, 0.16);
      curves.push(main);
      strands += '<path class="axon axon--glow" d="' + main.d + '"/><path class="axon" d="' + main.d + '"/>' +
        '<path class="axon axon--thin" d="' + organicCurve(ax, ay, bx, by, 0.10).d + '"/>' +
        '<path class="axon axon--faint" d="' + organicCurve(ax, ay, bx, by, 0.23).d + '"/>';
      [0.22, 0.5, 0.78].forEach(function (t, k) {
        var p = main.at(t);
        syn += '<circle class="synapse' + (k === 1 ? ' synapse--hot' : '') + '" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="' + (k === 1 ? 11 : 7) + '"/>';
      });
    });
    s += strands + syn;

    // Noyau : sphère centrale avec membranes en orbite lente
    s += '<circle cx="0" cy="0" r="1180" fill="url(#nucHalo)"/>' +
      '<circle class="nuc__body" cx="0" cy="0" r="860" fill="url(#nucBody)"/>' +
      '<g class="nuc__orbit"><ellipse class="nuc__membrane" cx="0" cy="0" rx="900" ry="700"/></g>' +
      '<g class="nuc__orbit nuc__orbit--rev"><ellipse class="nuc__membrane nuc__membrane--2" cx="0" cy="0" rx="960" ry="650"/></g>';

    // Points lumineux, dans le sens des aiguilles d'une montre : chacun avance à son propre rythme,
    // suit les liaisons d'un rond à l'autre et traverse chaque sphère en ligne droite, par-derrière.
    // Ils s'éteignent pendant la traversée (calcul exact des longueurs, sans masque coûteux).
    var loop = '', segs = [];
    var curveLen = function (cv) { var L = 0, p = cv.at(0), q, k; for (k = 1; k <= 60; k++) { q = cv.at(k / 60); L += Math.hypot(q[0] - p[0], q[1] - p[1]); p = q; } return L; };
    curves.forEach(function (cv, i) {
      loop += (i === 0 ? cv.d : ' L' + cv.d.slice(1).split(' C')[0] + cv.seg);
      segs.push({ on: 1, len: curveLen(cv) });
      var a = cv.at(1), b = curves[(i + 1) % n].at(0);
      segs.push({ on: 0, len: Math.hypot(b[0] - a[0], b[1] - a[1]) });
    });
    if (!REDUCED) {
      var tot = segs.reduce(function (t, g) { return t + g.len; }, 0), acc = 0, kt = [], vals = [];
      // petite marge : le point s'éteint juste avant d'entrer dans la sphère et se rallume juste après
      segs.forEach(function (g, i) { kt.push(i === 0 ? '0' : (Math.max(0, acc + (g.on ? 50 : -50)) / tot).toFixed(4)); vals.push(g.on); acc += g.len; });
      s += '<path id="loop-path" class="loop-path" d="' + loop + ' Z"/>';
      // durée d'un tour et point de départ propres à chaque point : ils ne vont pas au même rythme
      [[26, 0], [34, -11], [41, -23], [53, -8]].forEach(function (d) {
        var tm = ' dur="' + d[0] + 's" begin="' + d[1] + 's" repeatCount="indefinite"';
        var blink = '<animate attributeName="opacity" calcMode="discrete"' + tm + ' keyTimes="' + kt.join(';') + '" values="' + vals.join(';') + '"/>';
        var move = '<animateMotion calcMode="paced"' + tm + '><mpath href="#loop-path"/></animateMotion>';
        s += '<circle class="loop-dot" r="34">' + move + blink + '</circle>' +
          '<circle class="loop-dot loop-dot--core" r="12">' + move + blink + '</circle>';
      });
    }

    // Sphères des zones
    zoneCircles.forEach(function (c, i) {
      s += sphere(c, 'zone orb orb--' + i, ' data-zone="' + c.id + '"');
    });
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

  /* ---------- Mode « en mouvement » ----------
     Pendant un vol ou un zoom à la molette, les cartes sont mises à l'échelle comme des images
     (très rapide) ; dès que la caméra s'arrête, elles sont redessinées nettes. */
  var moving = false, movingTimer = null;
  function setMoving(on, delay) {
    clearTimeout(movingTimer);
    if (on) {
      if (!moving) { moving = true; document.body.classList.add('is-moving'); }
      if (delay) movingTimer = setTimeout(function () { setMoving(false); }, delay);
    } else if (moving) {
      moving = false; document.body.classList.remove('is-moving');
      requestRender();
    }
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
      // Pendant un mouvement, on ne recalcule les styles internes que si l'échelle a vraiment changé
      if (!moving || !n.lastS || Math.abs(sn - n.lastS) / n.lastS > 0.06) { n.el.style.setProperty('--s', sn.toFixed(3)); n.lastS = sn; }
      if (!n.revealed && sn > 0.55 && o > 0.6) { n.revealed = true; n.el.classList.add('revealed'); }
    }
    // SVG du monde
    var ww = vw / z, wh = vh / z;
    svg.setAttribute('viewBox', (cam.cx - ww / 2) + ' ' + (cam.cy - wh / 2) + ' ' + ww + ' ' + wh);
    // (l'ancienne grille de fond, redessinée à chaque image, a été retirée : le fond en
    //  particules donne la profondeur, et le grain + le vignettage restent figés)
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
    // L'univers vectoriel s'efface quand on plonge dans les détails (il coûterait cher à redessiner
    // en très grand) ; le fond en particules prend alors le relais pour garder la profondeur.
    var so = 1 - ramp(zr, 2.0, 3.0);
    svg.style.opacity = so > 0.98 ? '' : so.toFixed(3);
    svg.style.display = so < 0.06 ? 'none' : '';
    svg.classList.toggle('is-calm', zr > 1.6);
  }

  /* ---------- Caméra ---------- */
  function fitFor(id) {
    var n = byId[id];
    var pad = vw < 760 ? 0.03 : 0.045;
    var aw = vw * (1 - 2 * pad), ah = (vh - HUD_T - HUD_B) * (1 - 2 * pad);
    var z = Math.min(aw / n.w, ah / n.h);
    if (n.el && n.k.maxS) z = Math.min(z, n.k.maxS * n.dw / n.w);
    if (n.maxZ) z = Math.min(z, n.maxZ);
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
  function cancelAnim() { if (anim) { cancelAnimationFrame(anim.raf); anim = null; setMoving(true, 220); } }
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
    setMoving(true);
    (function step(now) {
      var t = clamp((now - t0) / dur, 0, 1), p = f(ease(t));
      cam.cx = p[0]; cam.cy = p[1]; cam.z = vw / p[2];
      render();
      if (t < 1) anim.raf = requestAnimationFrame(step);
      else { anim = null; setMoving(false); if (done) done(); }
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
    var after = function () { if (isMobile && n.sheetOf) openSheet(n.sheetOf); else if (isMobile && n.reader) openSheet(id); };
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
    // encadré courant illuminé (étapes du parcours, cartes, preuves)
    nodes.forEach(function (m) {
      if (m.el && /^(step|card|proof)$/.test(m.kind)) m.el.classList.toggle('is-here', m.id === current);
      if (m.zoomEl) m.zoomEl.classList.toggle('is-here', m.id === current);
    });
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
    setMoving(true, 220);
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
        setMoving(true, 220);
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
          setMoving(true, 220);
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
     5 bis. FOND VIVANT ANCRÉ DANS L'ESPACE
     Le décor appartient au monde : il se déplace et se zoome avec la caméra,
     en plusieurs plans de profondeur (parallaxe).
     - une nébuleuse lointaine, dessinée une seule fois ;
     - des particules réparties en plans, générées à l'infini : plus on zoome,
       plus des particules fines apparaissent ;
     - des éléments biomédicaux discrets placés dans l'univers : hélices d'ADN,
       tracés cardiaques, grappes de neurones avec influx.
     ================================================================ */
  function startBackground() {
    var cv = document.getElementById('bg-anim');
    if (!cv || !cv.getContext) return;
    var ctx = cv.getContext('2d'), W = 0, H = 0;
    var VIOLET = '183, 156, 255', PINK = '225, 70, 255', SOFT = '255, 122, 217';
    var last = 0, lastCam = '';

    // Sprite de particule lumineuse, dessiné une fois puis réutilisé
    function makeSprite(rgb) {
      var c = document.createElement('canvas'); c.width = c.height = 32;
      var g = c.getContext('2d'), gr = g.createRadialGradient(16, 16, 0, 16, 16, 16);
      gr.addColorStop(0, 'rgba(' + rgb + ',1)'); gr.addColorStop(0.25, 'rgba(' + rgb + ',.55)'); gr.addColorStop(1, 'rgba(' + rgb + ',0)');
      g.fillStyle = gr; g.fillRect(0, 0, 32, 32); return c;
    }
    var spV = makeSprite(VIOLET), spP = makeSprite(PINK), spW = makeSprite('255, 236, 252');

    // Nébuleuse : nuages violets et roses, rendus une fois en petite taille
    var neb = document.createElement('canvas'); neb.width = 384; neb.height = 288;
    (function () {
      var g = neb.getContext('2d'), seed = 7;
      var rnd = function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
      for (var i = 0; i < 26; i++) {
        var x = rnd() * 384, y = rnd() * 288, r = 40 + rnd() * 110, pink = rnd() < 0.35;
        var gr = g.createRadialGradient(x, y, 0, x, y, r);
        gr.addColorStop(0, pink ? 'rgba(225,70,255,.16)' : 'rgba(109,53,232,.22)');
        gr.addColorStop(1, 'rgba(26,11,61,0)');
        g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r);
      }
    })();

    // Hachage déterministe : chaque cellule de l'espace a toujours les mêmes particules
    function hash(a, b, c) {
      var h = (a * 374761393 + b * 668265263 + c * 2147483647) | 0;
      h = (h ^ (h >>> 13)) * 1274126177 | 0;
      return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
    }

    // Éléments biomédicaux posés dans l'univers (coordonnées du monde)
    var deco = null;
    function buildDeco() {
      // Motifs rares et ciblés : l'ADN, l'ECG et l'imagerie sont dans les rubriques elles-mêmes.
      // Ici, seul un réseau de neurones entoure la rubrique « Mes compétences ».
      deco = { helices: [], ecg: [], clusters: [], plex: [] };
      // Sphères en réseau (points reliés, en 3D, qui tournent lentement)
      var N = 80, golden = Math.PI * (3 - Math.sqrt(5)), tpl = [], links = [];
      for (var i = 0; i < N; i++) {
        var y = 1 - 2 * (i + 0.5) / N, rr = Math.sqrt(1 - y * y), ph = i * golden;
        var jit = 0.94 + hash(i, 3, 9) * 0.1;
        tpl.push([Math.cos(ph) * rr * jit, y * jit, Math.sin(ph) * rr * jit]);
      }
      for (var p1 = 0; p1 < N; p1++) for (var p2 = p1 + 1; p2 < N; p2++) {
        var d = Math.hypot(tpl[p1][0] - tpl[p2][0], tpl[p1][1] - tpl[p2][1], tpl[p1][2] - tpl[p2][2]);
        if (d < 0.42) links.push([p1, p2]);
      }
      deco.plexTpl = tpl; deco.plexLinks = links;
      zoneCircles.forEach(function (c, ci) { deco.plex.push({ x: c.x, y: c.y, r: c.r * 0.97, rot: ci * 1.3, speed: 0.08 + ci * 0.01, alpha: 1 }); });
      // Élément secondaire : quelques structures moléculaires autour de « Mes compétences »
      deco.molecules = [];
      var cc = zoneCircles[2];
      for (var mk = 0; mk < 4; mk++) {
        var am = (mk * 90 + 20) * Math.PI / 180 + hash(mk, 2, 3), dm = cc.r * (1.35 + hash(mk, 4, 5) * 0.4);
        deco.molecules.push({ x: cc.x + Math.cos(am) * dm, y: cc.y + Math.sin(am) * dm, s: cc.r * (0.1 + hash(mk, 6, 7) * 0.05), rot: hash(mk, 8, 9) * 6.283, br: mk });
      }
    }

    // Le fond est fait de lueurs douces : on le dessine à 60 % de la résolution, le navigateur l'agrandit
    var RES = 0.6;
    function resize() {
      W = window.innerWidth; H = window.innerHeight;
      cv.width = Math.round(W * RES); cv.height = Math.round(H * RES);
      ctx.setTransform(RES, 0, 0, RES, 0, 0);
    }

    function frame(now) {
      requestAnimationFrame(frame);
      var camKey = cam.cx.toFixed(2) + ',' + cam.cy.toFixed(2) + ',' + cam.z.toFixed(5);
      var moving = camKey !== lastCam;
      // Pendant un déplacement : à chaque image. À l'arrêt : 20 images par seconde suffisent pour un décor lent.
      if (!moving && now - last < 50) return;
      if (REDUCED && !moving && last) return;
      last = now; lastCam = camKey;
      var t = now / 1000;
      ctx.clearRect(0, 0, W, H);
      if (!byId.overview || byId.overview.w <= 1) return;
      if (!deco) buildDeco();
      var zOv = fitFor('overview').z, F = cam.z / zOv;

      // Projection d'un plan de profondeur f (0 = infiniment loin, 1 = ancré au monde)
      function layerZ(f) { return zOv * Math.pow(F, f); }
      function proj(f, wx, wy, zf) { return [W / 2 + (wx - cam.cx * f) * zf, H / 2 + (wy - cam.cy * f) * zf]; }

      // 1. Nébuleuse lointaine
      var zn = layerZ(0.12), ov = byId.overview;
      var nw = ov.w * 2.6 * zn, nh = ov.h * 2.6 * zn, p0 = proj(0.12, -ov.w * 1.3, -ov.h * 1.3, zn);
      ctx.globalAlpha = 0.9; ctx.drawImage(neb, p0[0], p0[1], nw, nh); ctx.globalAlpha = 1;

      // 2. Texture principale : un réseau de neurones très discret, en deux plans de profondeur,
      //    généré à l'infini (de nouveaux neurones et synapses apparaissent à mesure qu'on zoome).
      [[0.45, 0.55], [1, 1]].forEach(function (L, li) {
        var f = L[0], zf = layerZ(f), amax = L[1];
        var lv = Math.log2(900 * zf / 300), base = Math.floor(lv), frac = lv - base;
        [base, base + 1].forEach(function (lev, k) {
          var a = (k === 0 ? 1 - frac : frac) * amax;
          if (a < 0.08) return;
          var S = 900 / Math.pow(2, lev), salt = lev * 31 + li * 977;
          // position (écran) du neurone d'une cellule, avec une légère respiration ; calculée une seule fois par image
          var cache = {};
          var node = function (gx, gy) {
            var key = gx + ',' + gy;
            if (cache[key]) return cache[key];
            var h1 = hash(gx, gy, salt), h2 = hash(gy, gx, salt + 5);
            var wx = (gx + 0.15 + h1 * 0.7) * S + Math.sin(t * 0.2 + h2 * 9) * S * 0.03;
            var wy = (gy + 0.15 + h2 * 0.7) * S + Math.cos(t * 0.17 + h1 * 9) * S * 0.03;
            return (cache[key] = [W / 2 + (wx - cam.cx * f) * zf, H / 2 + (wy - cam.cy * f) * zf, h1]);
          };
          var x0 = cam.cx * f - W / 2 / zf, x1 = cam.cx * f + W / 2 / zf, y0 = cam.cy * f - H / 2 / zf, y1 = cam.cy * f + H / 2 / zf;
          var gx0 = Math.floor(x0 / S) - 1, gx1 = Math.floor(x1 / S) + 1, gy0 = Math.floor(y0 / S) - 1, gy1 = Math.floor(y1 / S) + 1;
          var pulses = [];
          ctx.lineWidth = li ? 1 : 0.8;
          ctx.strokeStyle = 'rgba(' + VIOLET + ',' + (a * 0.11).toFixed(3) + ')';
          ctx.beginPath();
          for (var gx = gx0; gx <= gx1; gx++) for (var gy = gy0; gy <= gy1; gy++) {
            var p = node(gx, gy);
            [[1, 0, 0.72], [0, 1, 0.72], [1, 1, 0.3]].forEach(function (d) {
              var hl = hash(gx * 3 + d[0], gy * 3 + d[1], salt + 11);
              if (hl > d[2]) return;
              var q = node(gx + d[0], gy + d[1]);
              var mx = (p[0] + q[0]) / 2 + (q[1] - p[1]) * 0.18 * (hl - 0.35), my = (p[1] + q[1]) / 2 - (q[0] - p[0]) * 0.18 * (hl - 0.35);
              ctx.moveTo(p[0], p[1]); ctx.quadraticCurveTo(mx, my, q[0], q[1]);
              if (hl < 0.07 && !REDUCED) pulses.push([p, q, mx, my, hl]);
            });
          }
          ctx.stroke();
          // corps des neurones
          for (gx = gx0; gx <= gx1; gx++) for (gy = gy0; gy <= gy1; gy++) {
            var n2 = node(gx, gy), r2 = (li ? 2.4 : 1.6) * (0.7 + n2[2] * 0.8);
            ctx.globalAlpha = a * (0.28 + 0.12 * Math.sin(t * 0.9 + n2[2] * 30));
            ctx.drawImage(spV, n2[0] - r2 * 2, n2[1] - r2 * 2, r2 * 4, r2 * 4);
          }
          // quelques influx qui voyagent le long des synapses
          pulses.forEach(function (pl) {
            var u = (t * 0.22 + pl[4] * 40) % 1, v = 1 - u;
            var x = v * v * pl[0][0] + 2 * v * u * pl[2] + u * u * pl[1][0], y = v * v * pl[0][1] + 2 * v * u * pl[3] + u * u * pl[1][1];
            ctx.globalAlpha = a * 0.75 * Math.sin(u * Math.PI);
            ctx.drawImage(spP, x - 7, y - 7, 14, 14);
          });
          ctx.globalAlpha = 1;
        });
      });
      ctx.globalAlpha = 1;

      // 3. Éléments biomédicaux ancrés dans le monde (plan f = 1)
      var z = cam.z;
      function w2s(wx, wy) { return [W / 2 + (wx - cam.cx) * z, H / 2 + (wy - cam.cy) * z]; }
      function sizeAlpha(px) { return Math.min(1, px / 120) * (1 - Math.min(1, Math.max(0, (px - W * 2.5) / (W * 3)))); }

      // Sphères en réseau : chaque rubrique est une structure de points connectés, en 3D, qui tourne.
      // Visibles en vue d'ensemble ; elles s'effacent quand on plonge dans une rubrique.
      var plexA = 1 - Math.min(1, Math.max(0, (F - 1.8) / 1.4));
      if (plexA > 0.02) deco.plex.forEach(function (pl) {
        var c = w2s(pl.x, pl.y), R = pl.r * z;
        if (c[0] + R < 0 || c[0] - R > W || c[1] + R < 0 || c[1] - R > H) return;
        var ang = pl.rot + t * pl.speed, ca = Math.cos(ang), sa = Math.sin(ang), tilt = 0.38, ct = Math.cos(tilt), st = Math.sin(tilt);
        var P = deco.plexTpl.map(function (q) {
          var x = q[0] * ca + q[2] * sa, zz = -q[0] * sa + q[2] * ca;
          var y = q[1] * ct - zz * st, z2 = q[1] * st + zz * ct;
          return [c[0] + x * R, c[1] + y * R, z2];
        });
        var base = plexA * pl.alpha;
        ctx.lineWidth = 0.8;
        ctx.strokeStyle = 'rgba(' + VIOLET + ',' + (base * 0.13).toFixed(3) + ')';
        ctx.beginPath();
        deco.plexLinks.forEach(function (l) { var a = P[l[0]], b = P[l[1]]; if (a[2] + b[2] < 0) { ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); } });
        ctx.stroke();
        ctx.strokeStyle = 'rgba(' + PINK + ',' + (base * 0.42).toFixed(3) + ')';
        ctx.beginPath();
        deco.plexLinks.forEach(function (l) { var a = P[l[0]], b = P[l[1]]; if (a[2] + b[2] >= 0) { ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); } });
        ctx.stroke();
        var ps = Math.max(1.4, R * 0.012);
        // Points : seuls les nœuds de la face avant sont dessinés (les liens suffisent pour l'arrière)
        P.forEach(function (q, k) {
          if (q[2] < 0) return;
          var hot = k % 7 === 0;
          ctx.globalAlpha = base * (0.35 + 0.65 * q[2]) * (hot ? 1 : 0.75);
          var s2 = ps * (hot ? 2.6 : 1.3);
          ctx.drawImage(hot ? spW : spP, q[0] - s2 * 2, q[1] - s2 * 2, s2 * 4, s2 * 4);
        });
        ctx.globalAlpha = 1;
      });

      deco.helices.forEach(function (hx) {
        var len = hx.len * z, amp = hx.amp * z, c = w2s(hx.x, hx.y);
        var al = sizeAlpha(len) * 0.5;
        if (al < 0.02 || c[0] < -len || c[0] > W + len || c[1] < -len || c[1] > H + len) return;
        ctx.save(); ctx.translate(c[0], c[1]); ctx.rotate(hx.ang);
        var step = Math.max(6, len / 70), k = 6.283 * 3.2 / len, ph0 = t * 0.9 + hx.ph;
        for (var y = -len / 2; y <= len / 2; y += step) {
          var ph = y * k + ph0, x1 = Math.sin(ph) * amp, x2 = -x1;
          var d1 = (Math.cos(ph) + 1) / 2, fade = 1 - Math.pow(Math.abs(y) / (len / 2), 3);
          if (Math.round(y / step) % 3 === 0) {
            ctx.strokeStyle = 'rgba(' + VIOLET + ',' + (al * 0.5 * fade).toFixed(3) + ')'; ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(x1, y); ctx.lineTo(x2, y); ctx.stroke();
          }
          var r1 = Math.max(1.2, amp * 0.07) * (0.6 + 0.8 * d1), r2 = Math.max(1.2, amp * 0.07) * (1.4 - 0.8 * d1);
          ctx.globalAlpha = al * fade * (0.45 + 0.55 * d1); ctx.drawImage(spP, x1 - r1 * 2, y - r1 * 2, r1 * 4, r1 * 4);
          ctx.globalAlpha = al * fade * (1 - 0.55 * d1); ctx.drawImage(spV, x2 - r2 * 2, y - r2 * 2, r2 * 4, r2 * 4);
        }
        ctx.restore(); ctx.globalAlpha = 1;
      });

      var BEAT = [[0, 0], [0.3, 0], [0.34, -0.12], [0.38, 0], [0.44, 0], [0.47, 0.16], [0.5, -1], [0.53, 0.42], [0.56, 0], [0.64, 0], [0.7, -0.22], [0.76, 0], [1, 0]];
      deco.ecg.forEach(function (e) {
        var p = w2s(e.x, e.y), w = e.w * z, amp = e.amp * z, al = sizeAlpha(w) * 0.32;
        if (al < 0.02 || p[1] < -amp * 2 || p[1] > H + amp * 2 || p[0] > W || p[0] + w < 0) return;
        var period = w / 5;
        ctx.lineWidth = 1.2; ctx.lineJoin = 'round';
        ctx.strokeStyle = 'rgba(' + SOFT + ',' + al.toFixed(3) + ')';
        ctx.beginPath();
        for (var i = 0; i < 5; i++) BEAT.forEach(function (b, j) {
          var x = p[0] + (i + b[0]) * period, y = p[1] + b[1] * amp;
          if (i === 0 && j === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        });
        ctx.stroke();
        var hx2 = p[0] + ((t * 0.12 + e.ph) % 1) * w;
        ctx.globalAlpha = al * 2.2; ctx.drawImage(spP, hx2 - 30, p[1] - 30, 60, 60); ctx.globalAlpha = 1;
      });

      // Structures moléculaires (cycle hexagonal + ramifications), en trait fin, qui tournent lentement
      (deco.molecules || []).forEach(function (mo) {
        var c = w2s(mo.x, mo.y), s = mo.s * z, al = sizeAlpha(s * 6) * 0.5;
        if (al < 0.02 || c[0] < -s * 4 || c[0] > W + s * 4 || c[1] < -s * 4 || c[1] > H + s * 4) return;
        var rot = mo.rot + t * 0.04, pts = [];
        for (var i = 0; i < 6; i++) { var a = rot + i * Math.PI / 3; pts.push([c[0] + Math.cos(a) * s, c[1] + Math.sin(a) * s]); }
        ctx.strokeStyle = 'rgba(' + VIOLET + ',' + (al * 0.55).toFixed(3) + ')'; ctx.lineWidth = 1;
        ctx.beginPath();
        pts.forEach(function (p, i) { if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }); ctx.closePath();
        // double liaison intérieure, et deux ramifications
        var ends = [];
        [0, 2 + (mo.br % 2), 4].forEach(function (i, k) {
          var a = rot + i * Math.PI / 3, e = [c[0] + Math.cos(a) * s * 1.9, c[1] + Math.sin(a) * s * 1.9];
          if (k < 2 || mo.br > 1) { ctx.moveTo(pts[i][0], pts[i][1]); ctx.lineTo(e[0], e[1]); ends.push(e); }
        });
        ctx.stroke();
        ctx.beginPath(); ctx.arc(c[0], c[1], s * 0.55, 0, 6.283);
        ctx.strokeStyle = 'rgba(' + PINK + ',' + (al * 0.3).toFixed(3) + ')'; ctx.stroke();
        pts.concat(ends).forEach(function (p, k) {
          var r3 = Math.max(1.5, s * (k >= 6 ? 0.16 : 0.1));
          ctx.globalAlpha = al * (k >= 6 ? 0.9 : 0.6); ctx.drawImage(k >= 6 ? spP : spV, p[0] - r3 * 2, p[1] - r3 * 2, r3 * 4, r3 * 4);
        });
        ctx.globalAlpha = 1;
      });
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
