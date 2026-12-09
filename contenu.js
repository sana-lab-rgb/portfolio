/* =====================================================================
   CONTENU DU PORTFOLIO DE SANA TARAFI
   ---------------------------------------------------------------------
   C'est le SEUL fichier à modifier pour changer un texte ou une preuve.

   Règles d'écriture :
   - Garder les guillemets droits " autour de chaque texte, et une virgule
     à la fin de chaque ligne de liste.
   - Utiliser l'apostrophe typographique ’ dans les textes.
   - Un repère [À COMPLÉTER PAR SANA : ...] est masqué dans la version
     publique et affiché en orange dans le mode brouillon (index.html?brouillon).
     Une fois l'information trouvée, remplacer tout le repère par le vrai texte.
   - Les champs "piste" sont des PROPOSITIONS (non vérifiées). Ils ne
     s'affichent qu'en mode brouillon. À valider, puis recopier dans le
     vrai champ, ou supprimer.
   - **texte** met un passage en gras.
   - Niveaux : 1 = débutant, 2 = intermédiaire, 3 = confirmé, null = inconnu
     (la jauge est alors masquée dans la version publique).
   ===================================================================== */

window.PORTFOLIO = {

  /* ------------------------------------------------------------------ */
  identite: {
    prenom: "Sana",
    nom: "Tarafi",
    titre: "Portfolio de compétences",
    sousTitre: "Gestion de la Relation Client",
    formation: "Master 1 Healthcare Business et Recherche Clinique, option Healthcare Business",
    ecole: "ILIS, UFR3S, Université de Lille, Loos",
    accroche: "[À COMPLÉTER PAR SANA : valider ou réécrire la phrase d’accroche]",
    pisteAccroche: "Du terrain hospitalier au dispositif médical, je construis un profil entre soin, technique et business.",
    recherche: "Je recherche un stage technico-commercial de 5 mois à partir de mars.",
    linkedin: "https://www.linkedin.com/in/sana-tarafi",
    annee: "2026-2027"
  },

  /* Les 3 fonctions du portfolio (consignes de l'enseignante) */
  fonctions: [
    { nom: "Présentation", texte: "Mon parcours, mes expériences et la logique qui les relie.", zones: ["qui", "parcours"] },
    { nom: "Apprentissage", texte: "Ce que mes formations et mes expériences m’ont appris, compétence par compétence.", zones: ["competences"] },
    { nom: "Développement", texte: "Mes axes de progrès, mon projet professionnel et mon plan d’action.", zones: ["developpement", "preuves"] }
  ],

  /* Les 5 zones de la vue d'ensemble (l'ordre = l'ordre du parcours guidé) */
  zones: [
    { id: "qui", num: "01", titre: "Qui je suis", desc: "Identité, profil DISC, ce qui me fait avancer" },
    { id: "parcours", num: "02", titre: "Mon parcours", desc: "Formation, expériences, projets personnels" },
    { id: "competences", num: "03", titre: "Mes compétences", desc: "Communication, Personnalité, Agilité" },
    { id: "developpement", num: "04", titre: "Mon développement", desc: "Forces, axes de progrès, projet professionnel" },
    { id: "preuves", num: "05", titre: "Mes preuves", desc: "Annexes, attestations et références" }
  ],

  /* ------------------------------------------------------------------ */
  quiJeSuis: {
    enBref: [
      "Je suis en **Master 1 Healthcare Business et Recherche Clinique**, option Healthcare Business, à l’ILIS (Université de Lille).",
      "Diplômée d’une **licence Ingénierie et Management de la Santé**, option ingénierie biomédicale, j’ai travaillé en EHPAD, en laboratoire de recherche et à l’hôpital.",
      "Je recherche un **stage technico-commercial de 5 mois à partir de mars**, dans les dispositifs médicaux."
    ],
    moteur: [
      "Je suis passionnée par les **dispositifs médicaux** et par **l’innovation** en santé.",
      "[À COMPLÉTER PAR SANA : d’où vient cette passion, un dispositif ou un moment qui t’a marquée]"
    ],
    disc: {
      intro: "J’ai réalisé un test DISC, un outil qui décrit les préférences de comportement selon quatre styles.",
      resultat: "Mon profil fait ressortir une dominante **D (dominance)** et **S (stabilité)**. Je refais le test pour confirmer ce résultat.",
      lecture: "[À COMPLÉTER PAR SANA : résultat du second test, et un exemple où ton côté D ou ton côté S s’est vu]",
      piste: "D et S semblent opposés : l’un va vite vers le résultat, l’autre cherche la stabilité du groupe. C’est une tension intéressante à analyser avec l’exemple de TechNat’ILIS.",
      dominants: ["D", "S"],
      preuve: "test-disc"
    },
    // Chiffres clés mis en évidence (tous vérifiables : CV et certificats)
    chiffres: [
      { valeur: "M1", texte: "Healthcare Business et Recherche Clinique, ILIS" },
      { valeur: "2", texte: "stages en santé : CHU de Lille et laboratoire EurAsport" },
      { valeur: "100 %", texte: "aux certifications BPC ICH E6(R3) et SINCERE" }
    ],
    // cecr : 1 = A1 … 6 = C2 ; null = pas de niveau officiel
    langues: [
      { nom: "Anglais", niveau: "B2", cecr: 4 },
      { nom: "Espagnol", niveau: "B1", cecr: 3 },
      { nom: "Arabe", niveau: "en autodidacte", cecr: null }
    ],
    // Indicateurs : ratio entre 0 et 1 pour la jauge circulaire, null pour un badge
    indicateurs: [
      { nom: "BPC ICH E6(R3) et SINCERE", valeur: "100 %", ratio: 1, detail: "mai 2026" },
      { nom: "PIX", valeur: "687", ratio: 687 / 896, detail: "sur 896" },
      { nom: "Projet Voltaire", valeur: "Excellence", ratio: null, detail: "niveau atteint" }
    ],
    autresOutils: ["Pack Microsoft Office", "Permis B, véhiculée"],
    outils: ["Certifications BPC ICH E6(R3) et SINCERE", "Projet Voltaire, niveau Excellence", "PIX 687/896", "Pack Microsoft Office", "Permis B, véhiculée"],
    interets: [
      { nom: "Cinéma", detail: "action, romance, historique" },
      { nom: "Lecture", detail: "romans de littérature française" },
      { nom: "Jeux vidéo", detail: "jeux narratifs et battle royale" },
      { nom: "Cuisine", detail: "spécialités algériennes" },
      { nom: "Guitare", detail: "bases apprises seule" }
    ],
    envies: "Me lancer dans la couture et reprendre un sport collectif."
  },

  /* ------------------------------------------------------------------ */
  /* Colonnes de la frise : 2022, 22-23, 23-24, 24-25, 25-26, 26-27, 27-28 */
  parcours: {
    formation: [
      { id: "f-bac", col: 1, span: 1, annee: "2022", titre: "Baccalauréat scientifique", lieu: "Lycée Émile Zola, Wattrelos",
        details: ["Mention assez bien."] },
      { id: "f-las1", col: 2, span: 1, annee: "2022-2023", titre: "LAS 1 Sciences pour la santé", lieu: "UFR3S, Université de Lille", option: "Option maïeutique",
        details: ["[À COMPLÉTER PAR SANA : pourquoi ce choix, ce que tu en retiens]"] },
      { id: "f-l1", col: 3, span: 1, annee: "2023-2024", titre: "L1 Sciences pour la santé", lieu: "UFR3S, Université de Lille",
        details: ["[À COMPLÉTER PAR SANA : pourquoi cette année de L1 après la LAS 1]"] },
      { id: "f-las2", col: 4, span: 1, annee: "2024-2025", titre: "LAS 2 Ingénierie et Management de la Santé", lieu: "ILIS, UFR3S, Loos", option: "Option maïeutique",
        details: ["[À COMPLÉTER PAR SANA : ce que tu y as appris]"] },
      { id: "f-las3", col: 5, span: 1, annee: "2025-2026", titre: "LAS 3 Ingénierie et Management de la Santé", lieu: "ILIS, UFR3S, Loos", option: "Option ingénierie biomédicale",
        details: ["Qualité, réglementation et environnement clinique.", "Licence obtenue."] },
      { id: "f-master", col: 6, span: 2, annee: "2026-2028", titre: "Master HBRC, option Healthcare Business", lieu: "ILIS, UFR3S, Loos",
        details: ["Healthcare Business, dispositifs médicaux et stratégie commerciale.", "Je suis actuellement en première année.", "C’est dans ce Master que je suis le cours de Gestion de la Relation Client."] }
    ],
    experiences: [
      { id: "x-ehpad", col: 3, annee: "2023-2024", titre: "Hôtelière polyvalente en EHPAD", lieu: "Résidences Les Orchidées, Tourcoing et Roubaix",
        details: ["Respect des protocoles d’hygiène, de sécurité et de qualité.", "Polyvalence et travail en équipe pluridisciplinaire.", "[À COMPLÉTER PAR SANA : tes tâches concrètes et le rythme (en parallèle des études ?)]"],
        competences: ["flexibilite", "empathie", "equipe", "fiabilite"] },
      { id: "x-eurasport", col: 5, annee: "Oct. à déc. 2025", titre: "Stage d’appui technique en ingénierie biomédicale", lieu: "Laboratoire de recherche sur l’Homme EurAsport, Loos",
        details: ["Gestion et sécurisation de dispositifs médicaux et d’équipements scientifiques, dont le système Vyntus d’analyse des échanges gazeux à l’effort.", "Contrôles de sécurité, maintenance de premier niveau, calibrage et suivi des performances.", "Montage et mise en service d’une balance impédancemètre Tanita MC-980MA.", "Formation des utilisateurs et appui technique aux équipes de recherche."],
        competences: ["transmettre", "fiabilite"] },
      { id: "x-chu", col: 5, annee: "Avril à juin 2026", titre: "Stage d’attachée de recherche clinique (ARC)", lieu: "Service cardiovasculaire et nutrition parentérale, Institut Cœur Poumon, CHU de Lille",
        details: ["Suivi et contrôle qualité des données cliniques selon les Bonnes Pratiques Cliniques et les exigences réglementaires.", "Immersion en environnement chirurgical et médical, notamment en chirurgie aortique.", "Coordination avec les équipes médicales et de recherche, suivi des études et communication avec différents interlocuteurs."],
        competences: ["fiabilite", "equipe", "transmettre", "stress"] },
      { id: "x-stage-tc", col: 6, annee: "À partir de mars", titre: "Stage technico-commercial", lieu: "Dispositifs médicaux, 5 mois", avenir: true,
        details: ["C’est le stage que je recherche pour mon Master 1.", "[À COMPLÉTER PAR SANA : entreprises visées, type de dispositifs]"],
        competences: [] }
    ],
    projets: [
      { id: "p-technatilis", annee: "Projet d’un an", titre: "Coordination de la conférence TechNat’ILIS", lieu: "ILIS",
        details: ["Conférence « Technologies avancées et diagnostic prénatal », sur le thème « L’œil du futur au service des grossesses d’aujourd’hui », organisée à l’ILIS (amphi C, un 24 mars de 18 h à 20 h).", "Un projet de gestion et de coordination mené sur un an, par une équipe de neuf étudiants répartis en quatre pôles : administratif, communication, organisation, événementiel. J’étais dans le pôle organisation.", "[À COMPLÉTER PAR SANA : année, nombre de participants, tes missions précises]"],
        competences: ["leadership", "organisation", "stress", "equipe"] },
      { id: "p-octobre-rose", annee: "Chaque année", titre: "Marche Octobre Rose", lieu: "Engagement solidaire",
        details: ["Je participe chaque année à la marche Octobre Rose, en soutien aux personnes atteintes d’un cancer du sein.", "[À COMPLÉTER PAR SANA : depuis quand, avec qui, autres actions solidaires]"],
        competences: ["empathie"] },
      { id: "p-monitrice", annee: "[À COMPLÉTER PAR SANA : année]", titre: "Monitrice éducatrice", lieu: "[À COMPLÉTER PAR SANA : structure]",
        details: ["[À COMPLÉTER PAR SANA : public accompagné, missions, lien avec l’accompagnement à domicile et éducatif]"],
        competences: ["flexibilite"] },
      { id: "p-braderie", annee: "[À COMPLÉTER PAR SANA : année]", titre: "Gestion des flux à la Braderie de Lille", lieu: "Braderie de Lille",
        details: ["[À COMPLÉTER PAR SANA : ton rôle, le cadre (bénévolat, job), ce que voulait dire gérer les flux]"],
        competences: ["flexibilite"] },
      { id: "p-autodidacte", annee: "En continu", titre: "Apprendre par moi-même", lieu: "Projets personnels",
        details: ["J’apprends l’arabe seule et j’ai acquis les bases de la guitare.", "J’ai appris à cuisiner des spécialités algériennes.", "J’ai envie de me lancer dans la couture et de reprendre un sport collectif."],
        competences: ["curiosite", "perseverance"] }
    ],
    coherence: {
      titre: "Cohérence ou « incohérence » ?",
      constat: "À première vue, mon parcours change plusieurs fois de direction : la maïeutique en LAS 1 et LAS 2, l’ingénierie biomédicale en LAS 3, puis le Healthcare Business en Master.",
      fil: "Le fil commun : je ne suis jamais sortie de la santé, et chaque étape m’a rapprochée du **dispositif médical** et des **professionnels qui l’utilisent**.",
      virages: [
        { de: "Maïeutique", vers: "Ingénierie biomédicale", pourquoi: "[À COMPLÉTER PAR SANA : ce qui a motivé ce virage]" },
        { de: "Ingénierie biomédicale", vers: "Healthcare Business", pourquoi: "[À COMPLÉTER PAR SANA : ce qui a motivé ce virage]" }
      ],
      apport: "Cette « incohérence » me donne un **profil hybride** : le terrain (EHPAD, CHU), la technique (biomédical chez EurAsport) et le business (Master Healthcare Business). C’est précisément la combinaison recherchée pour les postes de technico-commercial et d’ingénieur d’application en dispositifs médicaux, qui doivent comprendre à la fois le produit et le quotidien des soignants.",
      piles: [
        { nom: "Terrain", items: ["EHPAD", "CHU de Lille"] },
        { nom: "Technique", items: ["EurAsport", "Licence option biomédicale"] },
        { nom: "Business", items: ["Master Healthcare Business", "Cours de GRC"] }
      ]
    }
  },

  /* ------------------------------------------------------------------ */
  /* Les 3 familles de soft skills (grille du cours) */
  familles: [
    { id: "communication", nom: "Communication", desc: "Communiquer, réseauter, travailler en équipe, négocier, être influent",
      competences: ["transmettre", "equipe", "leadership"],
      autres: [
        { nom: "Réseauter", mention: "Moins développée à ce jour", piste: "À confirmer avec Sana : TechNat’ILIS a peut-être demandé de contacter des intervenants." },
        { nom: "Négocier", mention: "À travailler, compétence centrale du métier visé", piste: "À confirmer avec Sana : aucune situation de négociation dans les documents." }
      ] },
    { id: "personnalite", nom: "Personnalité", desc: "Confiance en soi, persévérance, résilience, organisation, assertivité, empathie, fiabilité",
      competences: ["fiabilite", "empathie", "organisation", "perseverance"],
      autres: [
        { nom: "Confiance en soi", mention: "À travailler", piste: "À confirmer avec Sana." },
        { nom: "Résilience", mention: "Moins développée à ce jour", piste: "À confirmer avec Sana : les réorientations du parcours peuvent en être une preuve." },
        { nom: "Assertivité", mention: "À travailler", piste: "À confirmer avec Sana." }
      ] },
    { id: "agilite", nom: "Agilité", desc: "Prise de recul, gestion du stress, ouverture d’esprit, créativité, flexibilité, prise d’initiative, efficacité",
      competences: ["flexibilite", "stress", "curiosite"],
      autres: [
        { nom: "Efficacité", mention: "Abordée avec la gestion du stress", piste: "" },
        { nom: "Prise d’initiative", mention: "Moins développée à ce jour", piste: "À confirmer avec Sana : chercher un exemple en stage." },
        { nom: "Prise de recul", mention: "En construction, ce portfolio en est un exercice", piste: "" },
        { nom: "Créativité", mention: "Moins développée à ce jour", piste: "À confirmer avec Sana." }
      ] }
  ],

  /* Expériences sources (pour la matrice « une expérience, plusieurs compétences ») */
  sources: {
    eurasport: "Stage EurAsport",
    chu: "Stage ARC, CHU de Lille",
    ehpad: "EHPAD",
    technatilis: "TechNat’ILIS",
    licence: "Licence IMS",
    engagements: "Octobre Rose",
    autodidacte: "Apprentissages en autodidacte",
    jobs: "Monitrice, Braderie"
  },

  /* ------------------------------------------------------------------ */
  /* LES COMPÉTENCES APPROFONDIES (fiches détaillées)                     */
  competences: {

    /* ============ COMMUNICATION ============ */
    transmettre: {
      famille: "communication",
      nom: "Communiquer et transmettre",
      court: "Transmettre",
      sousTitre: "Pédagogie, oral et écrit",
      definition: "Faire passer une information claire, adaptée à mon interlocuteur, à l’oral comme à l’écrit, et vérifier qu’elle a été comprise.",
      attendus: "Un technico-commercial en dispositifs médicaux présente un équipement à des soignants, des ingénieurs biomédicaux et des acheteurs, forme les utilisateurs à sa prise en main et rédige des documents sans erreur. Une explication mal comprise peut conduire à une mauvaise utilisation du dispositif : c’est un risque pour le patient et pour la relation client.",
      depart: "[À COMPLÉTER PAR SANA : comment tu communiquais avant tes stages, à l’aise ou non devant un groupe]",
      situation: [
        "Pendant mon stage d’appui technique en ingénierie biomédicale chez EurAsport (octobre à décembre 2025), j’ai **formé des utilisateurs** aux dispositifs médicaux et aux équipements scientifiques du laboratoire, et j’ai apporté un appui technique aux équipes de recherche.",
        "[À COMPLÉTER PAR SANA : quels équipements, quel public, combien de personnes, comment tu as préparé et vérifié la compréhension]",
        "Au CHU de Lille, j’ai communiqué avec différents interlocuteurs des équipes médicales et de recherche. À l’écrit, j’ai obtenu le **niveau Excellence au Projet Voltaire**."
      ],
      analyse: "[À COMPLÉTER PAR SANA : ce que tu as fait pour te faire comprendre, comment tu as réagi aux questions, ce que ça dit de toi, ce que tu en as appris]",
      niveau: { depart: null, actuel: null, justification: "[À COMPLÉTER PAR SANA : ton niveau de départ et ton niveau actuel, avec ta justification]" },
      evolution: "[À COMPLÉTER PAR SANA : ce qui a changé entre le début de tes stages et aujourd’hui]",
      axes: "[À COMPLÉTER PAR SANA : tes axes d’amélioration]",
      plan: [],
      preuves: ["attestation-eurasport", "certificat-voltaire"],
      preuveTexte: "Certification Projet Voltaire, niveau Excellence. Formation des utilisateurs mentionnée dans mes missions de stage chez EurAsport.",
      sources: ["eurasport", "chu"],
      pistes: {
        niveau: "Intermédiaire semble défendable (formation d’utilisateurs réelle, écrit certifié), à valider par Sana.",
        axes: "Présenter un produit à un public non technique, argumenter et répondre aux objections dans un cadre commercial.",
        plan: ["Préparer un pitch de 3 minutes sur un dispositif médical et le présenter à l’oral du portfolio.", "Demander un retour à un professionnel ou à un enseignant après une présentation."]
      }
    },

    equipe: {
      famille: "communication",
      nom: "Travailler en équipe",
      court: "Équipe",
      sousTitre: "Coopérer entre métiers différents",
      definition: "Contribuer à un objectif commun avec des personnes aux métiers et aux contraintes différents, en tenant mon rôle et en partageant l’information.",
      attendus: "Le technico-commercial travaille en interne avec le service client, le marketing et les ingénieurs d’application. Chez le client, il s’adresse à des équipes pluridisciplinaires : médecins, cadres de santé, biomédical, pharmacie, achats. Trouver sa place dans ces équipes conditionne la qualité du suivi client.",
      depart: "[À COMPLÉTER PAR SANA : ton point de départ]",
      situation: [
        "En EHPAD (2023-2024), j’ai travaillé comme hôtelière polyvalente au sein d’une **équipe pluridisciplinaire**, en respectant les protocoles d’hygiène, de sécurité et de qualité.",
        "Au CHU de Lille (avril à juin 2026), je me suis **coordonnée avec les équipes médicales et de recherche** pour le suivi des études.",
        "[À COMPLÉTER PAR SANA : une situation précise où la coopération a été délicate, et ce que tu as fait]"
      ],
      complement: "Les jeux en équipe (Overwatch 2, Fortnite) me demandent aussi de coopérer et de communiquer en temps réel. Je les cite en complément, pas comme preuve principale.",
      analyse: "[À COMPLÉTER PAR SANA : ton rôle habituel dans une équipe, ce que tu apportes, ce qui te met en difficulté]",
      niveau: { depart: null, actuel: null, justification: "[À COMPLÉTER PAR SANA : niveaux et justification]" },
      evolution: "[À COMPLÉTER PAR SANA : ton évolution]",
      axes: "[À COMPLÉTER PAR SANA : tes axes d’amélioration]",
      plan: [],
      preuves: ["attestation-chu", "technatilis"],
      preuveTexte: "Missions de coordination décrites dans mes stages au CHU de Lille et dans mon job en EHPAD.",
      sources: ["ehpad", "chu", "technatilis"],
      pistes: {
        axes: "Travailler avec des services qui ont des objectifs différents des miens (logique commerciale contre logique de soin).",
        plan: ["Pendant le stage technico-commercial, observer comment le commercial se coordonne avec le service client et les ingénieurs d’application."]
      }
    },

    leadership: {
      famille: "communication",
      nom: "Être influente (leadership)",
      court: "Leadership",
      sousTitre: "Entraîner un groupe",
      definition: "Entraîner un groupe vers un objectif, prendre des décisions et donner envie aux autres de s’engager.",
      attendus: "Faire adopter un nouveau dispositif par un service hospitalier, c’est rarement convaincre une seule personne : il faut fédérer des prescripteurs, des utilisateurs et des décideurs. Le leadership sert aussi à piloter un projet client, de la démonstration à l’installation.",
      depart: "[À COMPLÉTER PAR SANA : depuis quand tu prends naturellement le rôle de lead]",
      situation: [
        "Je me positionne souvent comme **lead dans les projets de groupe**.",
        "Le projet le plus marquant est la **coordination de la conférence TechNat’ILIS**, un projet de gestion et de coordination mené sur un an à l’ILIS, sur les technologies avancées et le diagnostic prénatal.",
        "L’équipe comptait neuf étudiants, répartis en quatre pôles (administratif, communication, organisation, événementiel). J’étais dans le **pôle organisation**.",
        "[À COMPLÉTER PAR SANA : une décision que tu as prise, comment l’équipe a réagi]",
        "Mon test DISC fait ressortir une dominante **D (dominance)** associée à **S (stabilité)**. Je refais le test pour confirmer ce résultat."
      ],
      analyse: "[À COMPLÉTER PAR SANA : ce que tu as fait, pourquoi, comment tu as réagi, ce que ça dit de ton fonctionnement, ce que tu en as appris]",
      niveau: { depart: null, actuel: null, justification: "[À COMPLÉTER PAR SANA : niveaux et justification]" },
      evolution: "[À COMPLÉTER PAR SANA : ton évolution]",
      axes: "[À COMPLÉTER PAR SANA : tes axes d’amélioration]",
      plan: [],
      preuves: ["technatilis-equipe", "test-disc"],
      preuveTexte: "Coordination de TechNat’ILIS mentionnée dans mon CV. Résultat du test DISC.",
      sources: ["technatilis"],
      pistes: {
        analyse: "Un profil D et S peut décider vite tout en restant attentive à la stabilité de l’équipe. Montrer un moment où ces deux côtés se sont vus dans TechNat’ILIS.",
        axes: "Influencer sans autorité hiérarchique : convaincre un client ou un service qui n’a aucune obligation de suivre.",
        plan: ["Comparer le résultat des deux tests DISC et en tirer un point fort et un point de vigilance."]
      }
    },

    /* ============ PERSONNALITÉ ============ */
    fiabilite: {
      famille: "personnalite",
      nom: "Fiabilité, rigueur et confidentialité",
      court: "Fiabilité",
      sousTitre: "Exactitude et discrétion",
      definition: "Faire ce qui est attendu, avec exactitude et dans les délais, et protéger les informations qui me sont confiées.",
      attendus: "Dans les dispositifs médicaux, la confiance du client repose sur la fiabilité : tenir ses engagements, assurer la traçabilité, respecter la réglementation. Un technico-commercial accède à des informations sensibles sur les établissements (pratiques, achats, organisation des blocs) et doit les traiter avec la même discrétion qu’en recherche clinique.",
      depart: "[À COMPLÉTER PAR SANA : ton point de départ]",
      situation: [
        "Au CHU de Lille, j’ai assuré le **suivi et le contrôle qualité de données cliniques** selon les Bonnes Pratiques Cliniques (BPC), pour lesquelles je suis certifiée (**ICH E6(R3)** et **SINCERE**, obtenues en mai 2026 avec 100 % de réussite).",
        "Chez EurAsport, j’ai réalisé des **contrôles de sécurité**, du **calibrage** et de la **maintenance de premier niveau** sur des dispositifs médicaux et des équipements scientifiques, dont le système **Vyntus** d’analyse des échanges gazeux à l’effort. J’ai aussi **monté et mis en service une balance impédancemètre Tanita MC-980MA**.",
        "En EHPAD, j’appliquais des protocoles d’hygiène, de sécurité et de qualité.",
        "[À COMPLÉTER PAR SANA : une règle de confidentialité que tu devais respecter, ou une erreur repérée grâce à ta rigueur, sans aucun nom d’étude]"
      ],
      complement: "Par respect de la confidentialité, aucune donnée, aucun patient et aucune étude ne sont présentés dans ce portfolio.",
      analyse: "[À COMPLÉTER PAR SANA : pourquoi la rigueur compte pour toi, comment tu vérifies ton travail, ce que tu en as appris]",
      niveau: { depart: null, actuel: null, justification: "[À COMPLÉTER PAR SANA : niveaux et justification]" },
      evolution: "[À COMPLÉTER PAR SANA : ton évolution]",
      axes: "[À COMPLÉTER PAR SANA : tes axes d’amélioration]",
      plan: [],
      preuves: ["certificats-bpc", "tanita", "laboratoire"],
      preuveTexte: "Certifications BPC ICH E6(R3) et SINCERE. Projet Voltaire, niveau Excellence, pour la fiabilité de mes écrits.",
      sources: ["chu", "eurasport", "ehpad"],
      pistes: {
        niveau: "C’est la compétence la mieux prouvée par des faits (certifications, contrôle qualité, contrôles de sécurité). Un niveau intermédiaire à confirmé est défendable, à valider par Sana.",
        axes: "Transposer cette rigueur au suivi commercial : CRM à jour, relances tenues, engagements datés.",
        plan: ["Se former à un outil de CRM (par exemple pendant le stage) et tenir un suivi de ses contacts."]
      }
    },

    empathie: {
      famille: "personnalite",
      nom: "Empathie",
      court: "Empathie",
      sousTitre: "Écoute et bienveillance",
      definition: "Comprendre ce que vit et ressent l’autre, et adapter mon attitude en conséquence.",
      attendus: "En relation client, l’empathie permet de comprendre les contraintes réelles d’un soignant (charge de travail, sécurité du patient, habitudes) avant de proposer une solution. C’est la base de l’écoute active et d’une relation de confiance dans la durée.",
      depart: "[À COMPLÉTER PAR SANA : ton point de départ]",
      situation: [
        "En EHPAD, j’ai été confrontée à des **histoires et à des situations complexes**, dans lesquelles j’ai fait preuve d’écoute et de bienveillance.",
        "[À COMPLÉTER PAR SANA : une situation précise, sans nom ni détail identifiant : ce qui s’est passé, ce que tu as fait ou dit, ce que tu as ressenti]",
        "Je participe **chaque année à la marche Octobre Rose**, en soutien aux personnes atteintes d’un cancer du sein."
      ],
      analyse: "[À COMPLÉTER PAR SANA : ce que cette situation t’a appris sur ta façon d’écouter, et la limite entre empathie et implication excessive]",
      niveau: { depart: null, actuel: null, justification: "[À COMPLÉTER PAR SANA : niveaux et justification]" },
      evolution: "[À COMPLÉTER PAR SANA : ton évolution]",
      axes: "[À COMPLÉTER PAR SANA : tes axes d’amélioration]",
      plan: [],
      preuves: ["octobre-rose", "octobre-rose-2"],
      preuveTexte: "Preuve surtout non visuelle : l’empathie se montre par des situations vécues plus que par une image.",
      sources: ["ehpad", "engagements"],
      pistes: {
        axes: "Passer de l’écoute bienveillante à l’écoute active en entretien commercial : reformuler le besoin, questionner, vérifier.",
        plan: ["S’entraîner à la reformulation lors des jeux de rôle du cours de GRC."]
      }
    },

    organisation: {
      famille: "personnalite",
      nom: "Organisation",
      court: "Organisation",
      sousTitre: "Planifier et coordonner",
      definition: "Planifier, prioriser et coordonner les tâches et les personnes pour atteindre un objectif dans les délais.",
      attendus: "Un technico-commercial gère un portefeuille de clients et un secteur géographique : il planifie ses tournées, suit ses relances, prépare ses démonstrations et rend compte de son activité. Sans organisation, le suivi client se dégrade vite.",
      depart: "[À COMPLÉTER PAR SANA : ton point de départ]",
      situation: [
        "J’ai **coordonné la conférence TechNat’ILIS**, un projet mené sur un an à l’ILIS, au sein du **pôle organisation** d’une équipe de neuf étudiants répartis en quatre pôles. La conférence, « Technologies avancées et diagnostic prénatal », s’est tenue en amphithéâtre, avec intervenants et public.",
        "[À COMPLÉTER PAR SANA : les étapes, les outils (rétroplanning, tableau de suivi), une difficulté et le résultat]",
        "Au CHU de Lille, j’ai participé au suivi des études."
      ],
      analyse: "[À COMPLÉTER PAR SANA : ta méthode, ce qui a marché, ce que tu changerais]",
      niveau: { depart: null, actuel: null, justification: "[À COMPLÉTER PAR SANA : niveaux et justification]" },
      evolution: "[À COMPLÉTER PAR SANA : ton évolution]",
      axes: "[À COMPLÉTER PAR SANA : tes axes d’amélioration]",
      plan: [],
      preuves: ["technatilis-equipe", "technatilis"],
      preuveTexte: "Coordination de la conférence TechNat’ILIS, mentionnée dans mon CV.",
      sources: ["technatilis", "chu"],
      pistes: {
        axes: "Organiser un temps commercial : prioriser des clients, planifier des tournées, tenir des objectifs.",
        plan: ["Montrer un vrai document d’organisation de TechNat’ILIS (rétroplanning) en annexe, sans données personnelles."]
      }
    },

    perseverance: {
      famille: "personnalite",
      nom: "Persévérance",
      court: "Persévérance",
      sousTitre: "Tenir dans la durée",
      definition: "Poursuivre un effort dans la durée malgré les difficultés, sans perdre l’objectif de vue.",
      attendus: "Le cycle de vente d’un dispositif médical est long : référencement, essais, appels d’offres. Il faut relancer, revenir, et accepter qu’une décision prenne des mois.",
      depart: "[À COMPLÉTER PAR SANA : ton point de départ]",
      situation: [
        "J’**apprends l’arabe seule** et j’ai acquis **les bases de la guitare** en autodidacte.",
        "[À COMPLÉTER PAR SANA : depuis quand, comment tu t’organises, ce qui t’a fait tenir]",
        "[À COMPLÉTER PAR SANA : une difficulté dans tes études (concours, réorientation) qui t’a appris à persévérer]"
      ],
      analyse: "[À COMPLÉTER PAR SANA : ce qui te fait tenir quand c’est difficile]",
      niveau: { depart: null, actuel: null, justification: "[À COMPLÉTER PAR SANA : niveaux et justification]" },
      evolution: "[À COMPLÉTER PAR SANA : ton évolution]",
      axes: "[À COMPLÉTER PAR SANA : tes axes d’amélioration]",
      plan: [],
      preuves: [],
      preuveTexte: "Preuve non visuelle : la persévérance se montre par la durée de mes apprentissages et par mon parcours.",
      sources: ["autodidacte", "licence"],
      pistes: {
        analyse: "Un exemple tiré des études (passage de LAS en LAS, réorientation) serait plus fort qu’un loisir pour un recruteur.",
        plan: ["Se fixer un objectif mesurable en arabe (niveau visé, date) et le suivre."]
      }
    },

    /* ============ AGILITÉ ============ */
    flexibilite: {
      famille: "agilite",
      nom: "Flexibilité et polyvalence",
      court: "Polyvalence",
      sousTitre: "Changer de registre",
      definition: "M’adapter rapidement à des tâches, des lieux et des publics différents, et passer de l’un à l’autre sans perdre en qualité.",
      attendus: "Une journée de technico-commercial peut enchaîner un rendez-vous avec un acheteur, une démonstration au bloc opératoire et une intervention chez un utilisateur. Le métier demande de changer de registre en permanence.",
      depart: "[À COMPLÉTER PAR SANA : ton point de départ]",
      situation: [
        "Comme **hôtelière polyvalente en EHPAD**, dans deux résidences (Tourcoing et Roubaix), j’ai travaillé sur plusieurs fonctions. [À COMPLÉTER PAR SANA : lesquelles]",
        "J’ai aussi **géré des flux lors de la Braderie de Lille** et travaillé comme **monitrice éducatrice**. [À COMPLÉTER PAR SANA : contexte, année, missions]",
        "Ma **licence Ingénierie et Management de la Santé** était pluridisciplinaire, avec des matières très différentes et des attentes exigeantes."
      ],
      analyse: "[À COMPLÉTER PAR SANA : comment tu t’adaptes à un nouveau lieu ou à une nouvelle tâche, ce qui t’aide, ce qui te coûte]",
      niveau: { depart: null, actuel: null, justification: "[À COMPLÉTER PAR SANA : niveaux et justification]" },
      evolution: "[À COMPLÉTER PAR SANA : ton évolution]",
      axes: "[À COMPLÉTER PAR SANA : tes axes d’amélioration]",
      plan: [],
      preuves: ["ehpad", "maquette-licence", "monitrice"],
      preuveTexte: "Diversité de mes expériences : EHPAD, laboratoire, hôpital, animation, événementiel.",
      sources: ["ehpad", "jobs", "licence", "eurasport", "chu"],
      pistes: {
        axes: "Garder la même qualité de travail quand les tâches s’enchaînent vite.",
        plan: ["Pendant le stage, noter les changements de registre d’une journée type pour mesurer son adaptation."]
      }
    },

    stress: {
      famille: "agilite",
      nom: "Gestion du stress et décision sous pression",
      court: "Sang-froid",
      sousTitre: "Rester pragmatique",
      definition: "Garder mon calme et ma capacité à décider quand le temps, les enjeux ou l’imprévu mettent sous pression, et aller à l’essentiel.",
      attendus: "Au bloc opératoire, pendant une démonstration ou face à une panne, le technico-commercial doit rester calme et trouver vite une solution pragmatique. Les échéances commerciales (objectifs, appels d’offres) ajoutent une pression régulière.",
      depart: "[À COMPLÉTER PAR SANA : ton point de départ]",
      situation: [
        "**TechNat’ILIS** a été un gros projet de gestion et de coordination sur un an. [À COMPLÉTER PAR SANA : un moment de forte pression et la décision que tu as prise]",
        "Pendant mon stage au CHU, j’ai été **immergée en environnement chirurgical et médical**, notamment en chirurgie aortique, où j’ai découvert des dispositifs comme l’endoprothèse aortique."
      ],
      complement: "Les jeux narratifs (Until Dawn, The Last of Us, Uncharted) et les battle royale (Overwatch 2, Fortnite) me mettent souvent en situation de décider vite, et en équipe. C’est un terrain d’entraînement que je cite en complément.",
      analyse: "[À COMPLÉTER PAR SANA : comment tu réagis sous pression, ce qui t’aide à décider, ce que tu en as appris]",
      niveau: { depart: null, actuel: null, justification: "[À COMPLÉTER PAR SANA : niveaux et justification]" },
      evolution: "[À COMPLÉTER PAR SANA : ton évolution]",
      axes: "[À COMPLÉTER PAR SANA : tes axes d’amélioration]",
      plan: [],
      preuves: ["bloc-operatoire", "technatilis"],
      preuveTexte: "Coordination de TechNat’ILIS et immersion au bloc, mentionnées dans mon CV.",
      sources: ["technatilis", "chu"],
      pistes: {
        axes: "Gérer la pression d’un objectif chiffré et d’un refus client.",
        plan: ["Préparer une démonstration avec un scénario de panne pour s’entraîner à réagir."]
      }
    },

    curiosite: {
      famille: "agilite",
      nom: "Ouverture d’esprit et curiosité",
      court: "Curiosité",
      sousTitre: "Apprendre par moi-même",
      definition: "M’intéresser à ce qui est nouveau ou différent, et apprendre par moi-même.",
      attendus: "Les dispositifs médicaux évoluent vite : nouvelles technologies, nouvelle réglementation européenne (règlement 2017/745). Un technico-commercial doit apprendre en continu pour rester crédible face à des experts.",
      depart: "[À COMPLÉTER PAR SANA : ton point de départ]",
      situation: [
        "J’apprends **l’arabe seule**, j’ai acquis **les bases de la guitare**, et j’ai appris à cuisiner des **spécialités algériennes**.",
        "J’ai envie de me lancer dans la couture et de reprendre un sport collectif.",
        "Mon parcours m’a fait passer de la maïeutique à l’ingénierie biomédicale, puis au Healthcare Business."
      ],
      analyse: "[À COMPLÉTER PAR SANA : comment tu apprends seule (méthode, ressources), ce que ça dit de toi]",
      niveau: { depart: null, actuel: null, justification: "[À COMPLÉTER PAR SANA : niveaux et justification]" },
      evolution: "[À COMPLÉTER PAR SANA : ton évolution]",
      axes: "[À COMPLÉTER PAR SANA : tes axes d’amélioration]",
      plan: [],
      preuves: ["endoprothese", "cuisine"],
      preuveTexte: "Mes apprentissages en autodidacte.",
      sources: ["autodidacte", "licence"],
      pistes: {
        axes: "Tourner cette curiosité vers le marché : suivre l’actualité des dispositifs médicaux et des entreprises du secteur.",
        plan: ["Suivre chaque semaine l’actualité du secteur (par exemple le SNITEM, syndicat de l’industrie des technologies médicales)."]
      }
    }
  },

  /* ------------------------------------------------------------------ */
  /* Savoirs, savoir-faire, savoir-être (rubrique demandée)              */
  socle: {
    titre: "Ce que ma formation et mes expériences m’ont apporté",
    connaissances: [
      "Bonnes Pratiques Cliniques, certifiée ICH E6(R3) et SINCERE",
      "Qualité, réglementation et environnement clinique (licence, option biomédicale)",
      "Healthcare Business, dispositifs médicaux et stratégie commerciale (Master)",
      "Anglais B2, espagnol B1"
    ],
    savoirFaire: [
      "Contrôle qualité de données cliniques",
      "Contrôles de sécurité, calibrage et maintenance de premier niveau de dispositifs médicaux",
      "Formation des utilisateurs à des équipements",
      "Coordination d’un projet sur un an (TechNat’ILIS)",
      "Application de protocoles d’hygiène, de sécurité et de qualité",
      "Outils : Pack Office, PIX 687/896"
    ],
    savoirEtre: [
      "**Professionnalisme** : respect des protocoles, des règles de confidentialité et des interlocuteurs, appris en EHPAD, en laboratoire et à l’hôpital",
      "Discrétion sur les données et les situations rencontrées",
      "Soin de l’écrit (Projet Voltaire, niveau Excellence)"
    ]
  },

  /* La relation client en Healthcare Business */
  grc: {
    titre: "La relation client en santé",
    intro: "En Healthcare Business, le client n’est pas un consommateur : c’est un établissement (hôpital, clinique, EHPAD) et plusieurs professionnels qui décident ensemble. La relation est longue, technique et fondée sur la confiance.",
    attentes: [
      { qui: "Soignants", attend: "Un dispositif simple, sûr, et une formation claire." },
      { qui: "Ingénieurs biomédicaux", attend: "Des réponses techniques fiables, la maintenance, la conformité." },
      { qui: "Acheteurs et direction", attend: "Un coût maîtrisé, des engagements tenus." }
    ],
    atouts: [
      { quoi: "Je connais l’environnement du client", preuve: "EHPAD, CHU de Lille, immersion au bloc" },
      { quoi: "Je parle le langage du biomédical", preuve: "Stage EurAsport : contrôles, calibrage, maintenance" },
      { quoi: "Je sais transmettre", preuve: "Formation des utilisateurs chez EurAsport" },
      { quoi: "Je suis rigoureuse et discrète", preuve: "Certifications BPC, contrôle qualité des données" }
    ],
    cours: "[À COMPLÉTER PAR SANA : ce que le cours de GRC t’a appris (une notion, un outil, un cas) et où tu en es à la fin du cours]"
  },

  /* ------------------------------------------------------------------ */
  developpement: {
    forces: {
      intro: "Ce que mon parcours démontre le mieux à ce jour, preuves à l’appui :",
      items: [
        { nom: "Fiabilité et rigueur", detail: "certifications BPC, contrôle qualité de données, contrôles de sécurité", competence: "fiabilite" },
        { nom: "Transmettre", detail: "formation des utilisateurs chez EurAsport, Projet Voltaire Excellence", competence: "transmettre" },
        { nom: "Polyvalence", detail: "EHPAD, laboratoire, hôpital, licence pluridisciplinaire", competence: "flexibilite" },
        { nom: "Organisation et leadership", detail: "coordination de TechNat’ILIS sur un an", competence: "organisation" }
      ]
    },
    axes: {
      intro: "Ce qui me manque encore pour le métier visé :",
      items: ["[À COMPLÉTER PAR SANA : tes 2 ou 3 axes de progrès prioritaires]"],
      piste: "Négocier et réseauter (aucune situation dans le parcours à ce jour), connaître le marché des dispositifs médicaux et ses acteurs."
    },
    projet: {
      court: "Un **stage technico-commercial de 5 mois à partir de mars**, dans les dispositifs médicaux.",
      moyen: "[À COMPLÉTER PAR SANA : le poste visé après le Master et le type d’entreprise]",
      pisteMoyen: "Technico-commerciale ou ingénieure d’application en dispositifs médicaux : deux métiers qui valorisent un profil à la fois terrain, technique et business.",
      pourquoi: "Je suis passionnée par les dispositifs médicaux et l’innovation. Mon parcours m’a donné le terrain hospitalier, la technique biomédicale et, avec le Master, la dimension commerciale."
    },
    plan: {
      intro: "Mes prochaines étapes :",
      items: ["[À COMPLÉTER PAR SANA : actions datées d’ici la fin du M1]"],
      piste: [
        "Décembre 2026 à février 2027 : candidatures pour le stage technico-commercial.",
        "Avant le rendu : interviewer un professionnel du dispositif médical (référence pour les annexes).",
        "Pendant le stage : participer à des rendez-vous clients et à des démonstrations, tenir un journal de bord."
      ]
    },
    bilan: "[À COMPLÉTER PAR SANA : ce que ce portfolio t’a appris sur toi, en 2 ou 3 phrases]"
  },

  /* ------------------------------------------------------------------ */
  /* LES PREUVES
     Déposer l'image dans le dossier preuves/ avec le nom indiqué dans
     "fichier" (extension .jpg, .jpeg, .png ou .webp au choix).
     Si l'image est absente, la preuve n'apparaît pas dans la version
     publique. Aucune modification du code n'est nécessaire. */
  preuves: [
    { id: "technatilis", fichier: "technatilis", groupe: "terrain",
      titre: "Conférence TechNat’ILIS",
      legende: "La conférence TechNat’ILIS, « L’œil du futur au service des grossesses d’aujourd’hui », en amphithéâtre à l’ILIS.",
      demontre: "Un projet d’un an mené jusqu’au bout : un événement réel, avec intervenants et public.",
      competences: ["stress", "equipe", "organisation"] },
    { id: "technatilis-equipe", fichier: "technatilis-equipe", groupe: "terrain",
      titre: "L’équipe TechNat’ILIS",
      legende: "La présentation de l’équipe pendant la conférence : neuf étudiants en quatre pôles. Je suis dans le pôle organisation. Les prénoms des autres membres sont masqués.",
      demontre: "Mon rôle dans une équipe structurée par pôles, sur un projet d’un an.",
      competences: ["organisation", "leadership", "equipe"] },
    { id: "bloc-operatoire", fichier: "bloc-operatoire", groupe: "terrain",
      titre: "Au bloc opératoire",
      legende: "Devant le bloc opératoire, en tenue de bloc et tablier de radioprotection, pendant mon stage au CHU de Lille.",
      demontre: "Mon immersion en environnement chirurgical, notamment en chirurgie aortique.",
      competences: ["stress", "fiabilite"] },
    { id: "tanita", fichier: "tanita", groupe: "terrain",
      titre: "Mise en service d’une balance impédancemètre",
      legende: "La balance impédancemètre Tanita MC-980MA que j’ai montée au laboratoire EurAsport : de la réception des pièces à l’écran d’accueil, le 24 octobre 2025.",
      demontre: "Ma capacité à installer et mettre en service un dispositif de mesure, étape par étape, en suivant la notice du fabricant.",
      competences: ["fiabilite", "transmettre"] },
    { id: "endoprothese", fichier: "endoprothese", groupe: "terrain",
      titre: "Une endoprothèse aortique",
      legende: "Une endoprothèse aortique, dispositif médical utilisé en chirurgie aortique, découverte pendant mon stage au CHU de Lille.",
      demontre: "Mon intérêt concret pour les dispositifs médicaux, au cœur de mon projet professionnel.",
      competences: ["curiosite"] },
    { id: "attestation-eurasport", fichier: "attestation-eurasport", groupe: "attestations",
      titre: "Attestation de stage EurAsport",
      legende: "Attestation de stage, appui technique en ingénierie biomédicale, octobre à décembre 2025.",
      demontre: "La réalité de mes missions techniques, dont la formation des utilisateurs.",
      competences: ["transmettre", "fiabilite"] },
    { id: "attestation-chu", fichier: "attestation-chu", groupe: "attestations",
      titre: "Attestation de stage CHU de Lille",
      legende: "Attestation de stage d’attachée de recherche clinique, Institut Cœur Poumon, avril à juin 2026.",
      demontre: "Mon expérience en milieu hospitalier et en coordination avec les équipes médicales et de recherche.",
      competences: ["equipe", "fiabilite"] },
    { id: "certificats-bpc", fichier: "certificats-bpc", groupe: "attestations",
      titre: "Certificats BPC",
      legende: "Attestations de réussite ICH E6(R3) (Bonnes Pratiques Cliniques) et SINCERE (intégrité scientifique), GIRCI Île-de-France, mai 2026, 100 % de réussite.",
      demontre: "Ma formation aux exigences de qualité et de confidentialité en recherche clinique.",
      competences: ["fiabilite"] },
    { id: "certificat-voltaire", fichier: "certificat-voltaire", groupe: "attestations",
      titre: "Certificat Projet Voltaire",
      legende: "Projet Voltaire, niveau Excellence.",
      demontre: "La qualité de mon expression écrite.",
      competences: ["transmettre", "fiabilite"] },
    { id: "test-disc", fichier: "test-disc", groupe: "attestations",
      titre: "Résultat du test DISC",
      legende: "Résultat de mon test DISC : dominante D et S.",
      demontre: "Une base objective pour analyser mon style de leadership.",
      competences: ["leadership"] },
    { id: "maquette-licence", fichier: "maquette-licence", groupe: "attestations",
      titre: "Maquette de la licence IMS",
      legende: "Maquette de la licence Ingénierie et Management de la Santé.",
      demontre: "La diversité des matières étudiées, du biomédical au management.",
      competences: ["flexibilite"] },
    { id: "laboratoire", fichier: "laboratoire", groupe: "terrain",
      titre: "Au laboratoire",
      legende: "Le plateau d’exploration à l’effort du laboratoire EurAsport : le système Vyntus (analyse des échanges gazeux à l’effort), l’ergocycle et le tapis de course.",
      demontre: "Mon environnement de travail technique et le type d’équipements contrôlés.",
      competences: ["fiabilite", "transmettre"] },
    { id: "ehpad", fichier: "ehpad", groupe: "terrain",
      titre: "En EHPAD",
      legende: "Mon poste d’hôtelière polyvalente en EHPAD (sans résident visible).",
      demontre: "Un emploi exercé sur deux résidences, au sein d’une équipe pluridisciplinaire.",
      competences: ["flexibilite", "equipe"] },
    { id: "monitrice", fichier: "monitrice", groupe: "terrain",
      titre: "Monitrice éducatrice",
      legende: "[À COMPLÉTER PAR SANA : légende]",
      demontre: "Ma capacité à encadrer un public dans un tout autre contexte que la santé.",
      competences: ["flexibilite"] },
    { id: "octobre-rose", fichier: "octobre-rose", groupe: "engagements",
      titre: "Marche Octobre Rose",
      legende: "Lors d’Octobre Rose, auquel je participe chaque année. Les visages des autres personnes sont floutés.",
      demontre: "Un engagement régulier envers les personnes touchées par le cancer du sein.",
      competences: ["empathie"] },
    { id: "octobre-rose-2", fichier: "octobre-rose-2", groupe: "engagements",
      titre: "Octobre Rose, une autre année",
      legende: "Octobre Rose, une autre année, devant le message de prévention « Ne retardez plus votre mammographie ». Les visages des enfants et d’une autre personne sont floutés.",
      demontre: "Un engagement régulier envers les personnes touchées par le cancer du sein.",
      competences: ["empathie"] },
    { id: "cuisine", fichier: "cuisine", groupe: "engagements",
      titre: "Cuisine algérienne",
      legende: "Trois de mes réalisations : un plat mijoté, un couscous et des gâteaux algériens.",
      demontre: "Ma façon d’apprendre par moi-même, par curiosité.",
      competences: ["curiosite"] }
  ],

  groupesPreuves: {
    attestations: "Attestations et certificats",
    terrain: "Terrain et projets",
    engagements: "Engagements et vie personnelle"
  },

  /* Références : recherches documentaires et interviews */
  references: {
    faites: [
      "Supports du cours de Gestion de la Relation Client, M1 Healthcare Business, ILIS : les trois fonctions du portfolio et la grille des trois familles de soft skills (IAE Lille).",
      "Test DISC. [À COMPLÉTER PAR SANA : outil ou site utilisé, date]",
      "[À COMPLÉTER PAR SANA : interview d’un professionnel (technico-commercial, ingénieur biomédical, ingénieur d’application) : qui, quand, ce que tu en retiens]"
    ],
    pistes: [
      "Fiches métiers « technico-commercial » de l’Onisep et de l’APEC.",
      "SNITEM (Syndicat national de l’industrie des technologies médicales) : panorama du secteur.",
      "Règlement (UE) 2017/745 relatif aux dispositifs médicaux.",
      "Interview d’un technico-commercial ou d’un ingénieur d’application rencontré pendant les stages."
    ]
  }
};
