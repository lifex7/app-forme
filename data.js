// Contenu de l'appli : programme muscu, recettes, prix des courses.
// Les prix sont des estimations de supermarché discount (France, fin 2026).

const WARMUP = {
  title: 'Échauffement',
  min: 10,
  steps: [
    '8 minutes de vélo, elliptique ou rameur, à un rythme où tu peux encore parler.',
    '10 rotations des bras vers l\'avant, 10 vers l\'arrière.',
    'Sur le premier exercice, fais une série très légère de 12 répétitions avant les vraies séries.'
  ]
};

const COOLDOWN = {
  title: 'Retour au calme',
  min: 5,
  steps: [
    'Étirement des cuisses : debout, attrape ton pied derrière toi, 30 secondes par jambe.',
    'Étirement des pectoraux : main contre un mur, bras tendu, tourne le buste à l\'opposé, 30 secondes par côté.',
    'Bois un grand verre d\'eau.'
  ]
};

// step = combien ajouter (kg) quand tu as réussi toutes les répétitions
const EXERCISES = {
  presse: {
    name: 'Presse à cuisses', muscles: 'Cuisses, fessiers', sets: 3, reps: '10 à 12', rest: 120, step: 5,
    setup: 'Machine inclinée avec un grand plateau pour les pieds. Règle le dossier pour que tes genoux arrivent à hauteur de poitrine en bas.',
    how: ['Pieds à plat au milieu du plateau, écartés largeur d\'épaules.', 'Déverrouille les sécurités, descends lentement en 2 secondes.', 'Pousse avec les talons jusqu\'à presque tendre les jambes.', 'Remets les sécurités à la fin de la série.'],
    avoid: 'Ne verrouille jamais complètement les genoux en haut, et garde le bas du dos collé au dossier.',
    start: 'Pour commencer : 40 kg ajoutés sur la machine.'
  },
  chest: {
    name: 'Développé couché à la machine', muscles: 'Pectoraux, triceps', sets: 3, reps: '8 à 12', rest: 90, step: 2.5,
    setup: 'Machine assise avec deux poignées devant toi (chest press). Règle le siège pour que les poignées soient à hauteur du milieu de ta poitrine.',
    how: ['Dos bien collé au dossier, pieds au sol.', 'Pousse les poignées devant toi en soufflant.', 'Reviens lentement en 2 secondes, sans que les poids se touchent.'],
    avoid: 'Ne décolle pas le dos du dossier et ne lève pas les épaules vers les oreilles.',
    start: 'Pour commencer : 20 kg.'
  },
  tirage: {
    name: 'Tirage vertical à la poulie', muscles: 'Dos, biceps', sets: 3, reps: '10 à 12', rest: 90, step: 2.5,
    setup: 'Poste avec une grande barre suspendue et un siège. Règle le boudin pour bloquer tes cuisses.',
    how: ['Prends la barre mains plus larges que les épaules, paumes vers l\'avant.', 'Tire la barre jusqu\'en haut de la poitrine en serrant les omoplates.', 'Remonte lentement, bras presque tendus.'],
    avoid: 'Ne te penche pas en arrière pour tricher, et ne tire jamais la barre derrière la nuque.',
    start: 'Pour commencer : 25 kg.'
  },
  legcurl: {
    name: 'Leg curl (arrière des cuisses)', muscles: 'Ischio-jambiers', sets: 3, reps: '10 à 12', rest: 90, step: 2.5,
    setup: 'Machine assise ou allongée avec un boudin derrière les chevilles. Aligne tes genoux avec l\'axe de rotation (souvent un point rouge).',
    how: ['Boudin juste au-dessus des talons.', 'Plie les jambes le plus loin possible.', 'Reviens lentement en 2 secondes.'],
    avoid: 'Pas d\'à-coups : si tu dois donner un élan, c\'est trop lourd.',
    start: 'Pour commencer : 20 kg.'
  },
  elev: {
    name: 'Élévations latérales aux haltères', muscles: 'Épaules', sets: 3, reps: '12 à 15', rest: 60, step: 1,
    setup: 'Prends deux haltères légers dans le rack.',
    how: ['Debout, haltères le long du corps, coudes très légèrement pliés.', 'Monte les bras sur les côtés jusqu\'à hauteur d\'épaules.', 'Redescends lentement.'],
    avoid: 'Ne monte pas plus haut que les épaules et ne balance pas le buste.',
    start: 'Pour commencer : 2 fois 4 kg.'
  },
  planche: {
    name: 'Gainage (planche)', muscles: 'Abdos, dos', sets: 3, reps: '30 à 45 s', rest: 60, step: 0, timeBased: true,
    setup: 'Sur un tapis au sol.',
    how: ['Appuie-toi sur les avant-bras et la pointe des pieds.', 'Corps bien droit de la tête aux talons, fesses serrées.', 'Respire normalement et tiens.'],
    avoid: 'Ne laisse pas les fesses monter ou le ventre tomber.',
    start: 'Note la durée tenue en secondes au lieu d\'un poids.'
  },
  goblet: {
    name: 'Squat goblet (haltère contre la poitrine)', muscles: 'Cuisses, fessiers, abdos', sets: 3, reps: '10 à 12', rest: 120, step: 2,
    setup: 'Prends un haltère et tiens-le verticalement contre ta poitrine, à deux mains.',
    how: ['Pieds un peu plus larges que les épaules, pointes légèrement vers l\'extérieur.', 'Descends comme pour t\'asseoir sur une chaise, dos droit.', 'Descends jusqu\'à ce que les cuisses soient parallèles au sol, puis remonte en poussant dans les talons.'],
    avoid: 'Les genoux suivent la direction des pieds, ils ne rentrent pas vers l\'intérieur.',
    start: 'Pour commencer : un haltère de 10 kg.'
  },
  shoulder: {
    name: 'Développé épaules à la machine', muscles: 'Épaules, triceps', sets: 3, reps: '8 à 12', rest: 90, step: 2.5,
    setup: 'Machine assise avec des poignées au-dessus des épaules (shoulder press). Règle le siège pour que les poignées soient à hauteur d\'oreilles.',
    how: ['Dos collé au dossier.', 'Pousse les poignées vers le haut en soufflant.', 'Redescends lentement jusqu\'à hauteur d\'oreilles.'],
    avoid: 'Ne cambre pas le bas du dos.',
    start: 'Pour commencer : 15 kg.'
  },
  rowing: {
    name: 'Rowing assis à la poulie basse', muscles: 'Dos, biceps', sets: 3, reps: '10 à 12', rest: 90, step: 2.5,
    setup: 'Poste assis avec un câble bas et une poignée en triangle. Pieds sur les cales.',
    how: ['Genoux légèrement pliés, dos droit.', 'Tire la poignée vers ton nombril en serrant les omoplates.', 'Laisse revenir lentement, bras tendus, sans arrondir le dos.'],
    avoid: 'Ne te balance pas d\'avant en arrière pour tirer.',
    start: 'Pour commencer : 25 kg.'
  },
  legext: {
    name: 'Leg extension (avant des cuisses)', muscles: 'Quadriceps', sets: 3, reps: '12 à 15', rest: 60, step: 2.5,
    setup: 'Machine assise avec un boudin devant les chevilles. Genoux alignés avec l\'axe de rotation.',
    how: ['Tiens les poignées sur les côtés.', 'Tends les jambes jusqu\'en haut, garde 1 seconde.', 'Redescends lentement.'],
    avoid: 'Pas d\'élan, contrôle la descente.',
    start: 'Pour commencer : 20 kg.'
  },
  curl: {
    name: 'Curl biceps aux haltères', muscles: 'Biceps', sets: 3, reps: '10 à 12', rest: 60, step: 1,
    setup: 'Prends deux haltères.',
    how: ['Debout, bras le long du corps, paumes vers l\'avant.', 'Plie les coudes pour monter les haltères vers les épaules.', 'Redescends lentement, bras presque tendus.'],
    avoid: 'Les coudes restent collés au corps, pas de balancement du dos.',
    start: 'Pour commencer : 2 fois 8 kg.'
  },
  triceps: {
    name: 'Extension triceps à la poulie haute', muscles: 'Triceps', sets: 3, reps: '10 à 12', rest: 60, step: 2.5,
    setup: 'Poulie haute avec une corde ou une barre courte.',
    how: ['Debout face à la poulie, coudes collés au corps.', 'Pousse vers le bas jusqu\'à tendre les bras.', 'Remonte jusqu\'à ce que les avant-bras soient à l\'horizontale.'],
    avoid: 'Seuls les avant-bras bougent, pas les épaules.',
    start: 'Pour commencer : 15 kg.'
  }
};

const SESSIONS = {
  A: { name: 'Séance A', focus: 'Corps complet, poussée', list: ['presse', 'chest', 'tirage', 'legcurl', 'elev', 'planche'] },
  B: { name: 'Séance B', focus: 'Corps complet, tirage', list: ['goblet', 'shoulder', 'rowing', 'legext', 'curl', 'triceps'] }
};

// Articles de courses : u = unité de calcul, pack = taille d'un paquet (même unité), p = prix du paquet (€)
const ITEMS = {
  pates: { n: 'Pâtes', u: 'g', pack: 500, p: 0.95, r: 'Épicerie' },
  riz: { n: 'Riz', u: 'g', pack: 1000, p: 1.70, r: 'Épicerie' },
  semoule: { n: 'Semoule', u: 'g', pack: 1000, p: 1.40, r: 'Épicerie' },
  avoine: { n: 'Flocons d\'avoine', u: 'g', pack: 500, p: 1.20, r: 'Épicerie' },
  muesli: { n: 'Muesli sans sucre ajouté', u: 'g', pack: 750, p: 2.20, r: 'Épicerie' },
  thon: { n: 'Thon au naturel (boîte)', u: 'boîte', pack: 1, p: 1.60, r: 'Conserves' },
  sauce: { n: 'Sauce tomate', u: 'g', pack: 500, p: 1.10, r: 'Conserves' },
  poischiches: { n: 'Pois chiches (boîte 400 g)', u: 'boîte', pack: 1, p: 0.85, r: 'Conserves' },
  lentilles: { n: 'Lentilles cuisinées (boîte 400 g)', u: 'boîte', pack: 1, p: 1.20, r: 'Conserves' },
  haricotsrouges: { n: 'Haricots rouges (boîte 400 g)', u: 'boîte', pack: 1, p: 0.90, r: 'Conserves' },
  mais: { n: 'Maïs (boîte)', u: 'boîte', pack: 1, p: 0.75, r: 'Conserves' },
  champi: { n: 'Champignons émincés (boîte)', u: 'boîte', pack: 1, p: 0.95, r: 'Conserves' },
  oeufs: { n: 'Œufs', u: 'œuf', pack: 12, p: 3.10, r: 'Frais' },
  rape: { n: 'Fromage râpé', u: 'g', pack: 200, p: 1.90, r: 'Frais' },
  fblanc: { n: 'Fromage blanc', u: 'g', pack: 1000, p: 2.10, r: 'Frais' },
  yaourt: { n: 'Yaourts nature (x8)', u: 'pot', pack: 8, p: 1.60, r: 'Frais' },
  lait: { n: 'Lait demi-écrémé (1 L)', u: 'ml', pack: 1000, p: 1.05, r: 'Frais' },
  jambon: { n: 'Jambon (4 tranches)', u: 'tranche', pack: 4, p: 1.90, r: 'Frais' },
  creme: { n: 'Crème légère (20 cl)', u: 'ml', pack: 200, p: 0.90, r: 'Frais' },
  tortillas: { n: 'Tortillas (x8)', u: 'pièce', pack: 8, p: 1.70, r: 'Épicerie' },
  pain: { n: 'Pain de mie complet', u: 'tranche', pack: 20, p: 1.50, r: 'Épicerie' },
  poulet: { n: 'Émincés de poulet (400 g)', u: 'g', pack: 400, p: 4.60, r: 'Viande' },
  steak: { n: 'Steaks hachés 5 % (x4)', u: 'pièce', pack: 4, p: 4.20, r: 'Viande' },
  haricotsverts: { n: 'Haricots verts surgelés (1 kg)', u: 'g', pack: 1000, p: 2.10, r: 'Surgelés' },
  poelee: { n: 'Poêlée de légumes surgelés (1 kg)', u: 'g', pack: 1000, p: 2.40, r: 'Surgelés' },
  tomate: { n: 'Tomates', u: 'pièce', pack: 1, p: 0.40, r: 'Fruits et légumes' },
  concombre: { n: 'Concombre', u: 'pièce', pack: 1, p: 0.80, r: 'Fruits et légumes' },
  salade: { n: 'Salade en sachet', u: 'sachet', pack: 1, p: 1.20, r: 'Fruits et légumes' },
  pdt: { n: 'Pommes de terre (2,5 kg)', u: 'pièce', pack: 12, p: 2.80, r: 'Fruits et légumes' },
  banane: { n: 'Bananes', u: 'pièce', pack: 1, p: 0.25, r: 'Fruits et légumes' },
  pomme: { n: 'Pommes', u: 'pièce', pack: 1, p: 0.35, r: 'Fruits et légumes' }
};

// Tous les repas se font avec une casserole, une poêle ou le micro-ondes. 1 portion.
const RECIPES = [
  { id: 'ovs', n: 'Porridge banane', t: 'pdj', min: 3, ing: [['avoine', 50], ['lait', 200], ['banane', 1]],
    steps: ['Mets les flocons et le lait dans un bol.', 'Micro-ondes 2 minutes.', 'Coupe la banane en rondelles par-dessus.'] },
  { id: 'fbm', n: 'Fromage blanc muesli', t: 'pdj', min: 2, ing: [['fblanc', 200], ['muesli', 40], ['pomme', 1]],
    steps: ['Mets le fromage blanc dans un bol.', 'Ajoute le muesli.', 'Coupe la pomme en morceaux par-dessus.'] },
  { id: 'tart', n: 'Tartines œuf', t: 'pdj', min: 6, ing: [['pain', 2], ['oeufs', 2], ['banane', 1]],
    steps: ['Fais griller le pain (grille-pain ou poêle sèche).', 'Casse les œufs dans la poêle chaude avec un filet d\'huile, 3 minutes.', 'Pose les œufs sur le pain, sel, poivre. Une banane à côté.'] },
  { id: 'ptt', n: 'Pâtes thon tomate', t: 'repas', min: 12, ing: [['pates', 100], ['thon', 1], ['sauce', 150]],
    steps: ['Fais bouillir de l\'eau salée, ajoute les pâtes. Temps indiqué sur le paquet.', 'Égoutte les pâtes et remets-les dans la casserole.', 'Ajoute le thon égoutté et la sauce tomate, mélange 2 minutes sur feu doux.'] },
  { id: 'rph', n: 'Riz poulet haricots verts', t: 'repas', min: 15, ing: [['riz', 80], ['poulet', 150], ['haricotsverts', 150]],
    steps: ['Fais cuire le riz dans l\'eau bouillante salée (temps du paquet).', 'Pendant ce temps, fais revenir le poulet dans la poêle avec un filet d\'huile, 8 minutes.', 'Ajoute les haricots verts surgelés dans la poêle, 5 minutes. Sers avec le riz.'] },
  { id: 'ome', n: 'Omelette fromage et salade', t: 'repas', min: 8, ing: [['oeufs', 3], ['rape', 30], ['salade', 0.5], ['pain', 2]],
    steps: ['Bats les œufs à la fourchette dans un bol, sel, poivre.', 'Verse dans la poêle chaude avec un filet d\'huile, ajoute le fromage.', 'Quand le dessus n\'est plus liquide (3-4 minutes), plie en deux. Salade et pain à côté.'] },
  { id: 'wrp', n: 'Wraps au thon', t: 'repas', min: 5, ing: [['tortillas', 2], ['thon', 1], ['tomate', 1], ['salade', 0.3], ['fblanc', 40]],
    steps: ['Mélange le thon égoutté avec le fromage blanc.', 'Coupe la tomate en dés.', 'Étale sur les tortillas, ajoute la salade, roule.'] },
  { id: 'sem', n: 'Taboulé pois chiches', t: 'repas', min: 8, ing: [['semoule', 80], ['poischiches', 0.5], ['tomate', 1], ['concombre', 0.5]],
    steps: ['Verse 100 ml d\'eau bouillante (bouilloire ou micro-ondes) sur la semoule, couvre 5 minutes.', 'Égrène à la fourchette.', 'Ajoute les pois chiches rincés, la tomate et le concombre en dés, un filet d\'huile, sel, poivre.'] },
  { id: 'len', n: 'Lentilles et œufs au plat', t: 'repas', min: 7, ing: [['lentilles', 1], ['oeufs', 2], ['pain', 1]],
    steps: ['Réchauffe les lentilles 3 minutes au micro-ondes dans un bol.', 'Fais cuire les œufs au plat dans la poêle, 3 minutes.', 'Pose les œufs sur les lentilles.'] },
  { id: 'pdt', n: 'Pommes de terre au thon', t: 'repas', min: 10, ing: [['pdt', 2], ['thon', 1], ['fblanc', 80], ['salade', 0.3]],
    steps: ['Lave les pommes de terre, pique-les plusieurs fois avec une fourchette.', 'Micro-ondes 8 minutes (retourne-les à mi-cuisson).', 'Coupe-les en deux, ajoute le thon mélangé au fromage blanc, sel, poivre.'] },
  { id: 'stk', n: 'Steak haché et légumes poêlés', t: 'repas', min: 12, ing: [['steak', 1], ['poelee', 250], ['pain', 1]],
    steps: ['Fais chauffer la poêlée de légumes surgelés 8 minutes avec un filet d\'huile.', 'Pousse les légumes sur le côté, ajoute le steak : 3 minutes de chaque côté.', 'Sel, poivre, c\'est prêt.'] },
  { id: 'srz', n: 'Salade de riz', t: 'repas', min: 12, ing: [['riz', 70], ['thon', 1], ['mais', 0.5], ['tomate', 1]],
    steps: ['Fais cuire le riz, égoutte et passe-le sous l\'eau froide.', 'Ajoute le thon, le maïs égoutté et la tomate en dés.', 'Un filet d\'huile, sel, poivre. Se garde 2 jours au frigo.'] },
  { id: 'pjc', n: 'Pâtes jambon champignons', t: 'repas', min: 12, ing: [['pates', 100], ['jambon', 2], ['champi', 0.5], ['creme', 50]],
    steps: ['Fais cuire les pâtes, égoutte.', 'Dans la même casserole, mets le jambon coupé en morceaux, les champignons égouttés et la crème.', 'Remets les pâtes, mélange 2 minutes sur feu doux.'] },
  { id: 'chi', n: 'Chili express', t: 'repas', min: 15, ing: [['riz', 70], ['steak', 1], ['haricotsrouges', 0.5], ['mais', 0.5], ['sauce', 100]],
    steps: ['Fais cuire le riz.', 'Dans la poêle, écrase le steak haché à la cuillère et fais-le cuire 5 minutes.', 'Ajoute haricots rouges rincés, maïs et sauce tomate, 5 minutes. Sers sur le riz.'] },
  { id: 'obp', n: 'Œufs brouillés et poêlée', t: 'repas', min: 10, ing: [['oeufs', 3], ['poelee', 250], ['pain', 1]],
    steps: ['Fais chauffer la poêlée de légumes 7 minutes.', 'Ajoute les œufs battus directement dans la poêle.', 'Remue doucement 2 minutes jusqu\'à ce qu\'ils soient pris.'] }
];

// En-cas pour remplacer le grignotage, avec ce qu'il faut acheter pour en avoir 1 par jour pendant 7 jours
const SNACKS = [
  { n: 'Un fruit (pomme, banane)', ing: [['pomme', 4], ['banane', 3]] },
  { n: 'Un yaourt nature', ing: [['yaourt', 7]] },
  { n: 'Un œuf dur (10 min dans l\'eau bouillante)', ing: [['oeufs', 7]] }
];

const BUDGET_MONTH = 200;
