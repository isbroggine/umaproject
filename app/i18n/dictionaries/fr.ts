import type { Dict } from "../types";

const dict: Dict = {
  nav: {
    eras: "Époques",
    howToPlay: "Comment jouer",
    bigRaces: "Grandes Courses",
    playNow: "JOUER",
    back: "← Retour",
  },
  common: {
    male: "Cheval",
    female: "Jument",
    status: { available: "Disponible" },
  },
  eras: {
    TTG: {
      desc: "Le trio qui a défini les années 70 du turf japonais : Tosho Boy, Ten Point et Green Grass, dont les initiales désignent encore aujourd'hui cette rivalité historique.",
    },
    "Oguri Boom": {
      desc: "Oguri Cap est né dans l'arrière-pays (Kasamatsu, NAR) et a explosé en rejoignant la JRA en 1988, créant l'« Oguri Boom » qui a popularisé le turf japonais. Il a affronté Tamamo Cross, Super Creek et Inari One avant de clore sa carrière lors d'un Arima Kinen épique en 1990.",
    },
    "BNW Generation": {
      desc: "Biwa Hayahide, Narita Taishin et Winning Ticket — le trio qui s'est partagé la Triple Couronne de 1993 et a marqué l'une des rivalités les plus mémorables du turf japonais.",
    },
    "Golden Generation": {
      desc: "La génération née en 1995 qui a dominé les classiques de 1998 et reste considérée comme la plus forte de l'histoire de la JRA.",
    },
  },
  legends: {
    "Special Week": {
      nickname: "Commandant Suprême du Japon",
      achievement: "Vainqueur du Derby Japonais 1998 et de la Japan Cup 1999",
    },
    "El Condor Pasa": {
      nickname: "Le Condor Invaincu",
      achievement: "Invaincu au Japon avant de partir en Europe",
    },
    "Tosho Boy": {
      nickname: "La Lame du Turf",
      achievement: "Vainqueur du Satsuki Sho et de l'Arima Kinen 1976",
    },
    "Ten Point": {
      nickname: "Le Roi de la Ligne Droite",
      achievement: "Cheval de l'année et vainqueur de l'Arima Kinen 1977",
    },
    "Biwa Hayahide": {
      nickname: "L'Empereur des 3000 Mètres",
      achievement: "Vainqueur du Kikuka Sho 1993 et du Tenno Sho (Printemps) 1994",
    },
    "Oguri Cap": {
      nickname: "Le Phénomène de Kasamatsu",
      achievement: "A clos sa carrière en remportant l'Arima Kinen 1990 avec Yutaka Take",
    },
  },
  home: {
    hero: {
      title1: "Créez votre cheval.",
      titleGreen: "Gagnez",
      title3: "la course.",
      subtitle:
        "Jeu de courses 100% hors ligne, directement dans le navigateur. Choisissez le sexe, le nom, le style de course et l'époque de votre cheval, et disputez les Grands Prix de la JRA contre les légendes de cette génération.",
      playCta: "▶ Jouer",
      howCta: "Comment ça marche",
      badge: "100% hors ligne · Sans installation · Sans inscription",
    },
    preview: {
      title: "Création du cheval",
      previewTag: "● aperçu",
      sex: "Sexe",
      name: "Nom",
      namePlaceholder: "NOM DU CHEVAL",
      style: "Style de course",
      era: "Époque",
      eraHint: "Touchez pour changer d'époque",
    },
    erasSection: {
      eyebrow: "Création du cheval",
      title: "Choisissez votre époque",
      description:
        "Chaque époque rassemble les grands noms de cette génération, qui servent de référence et de rivaux pour le cheval que vous créez.",
      moreSoon: "D'autres époques seront ajoutées dans de futures mises à jour.",
    },
    hall: {
      eyebrow: "Panthéon",
      title: "Légendes de toutes les époques",
    },
    howSection: {
      eyebrow: "Guide rapide",
      title: "Comment jouer",
      step1Title: "Créez votre cheval",
      step1Desc:
        "Choisissez cheval ou jument, donnez-lui un nom, définissez son style de course et l'époque où commence son histoire.",
      step2Title: "Sur la piste",
      step2Desc:
        "Disputez les courses officielles de la JRA et mesurez-vous aux légendes de l'époque que vous avez choisie.",
    },
    racesSection: {
      eyebrow: "Calendrier officiel",
      title: "Grandes Courses",
    },
    finalCta: {
      title: "Le départ, c'est maintenant",
      desc: "Choisissez le sexe, le nom, le style et l'époque de votre cheval, et entrez en piste en moins de deux minutes. 100% hors ligne, directement dans le navigateur.",
      cta: "▶ Jouer",
    },
    footer: {
      copyright: "© 2026 Umayon Brasil. Projet de fans, sans affiliation avec la JRA.",
    },
  },
  create: {
    step: "Étape 1 sur 1",
    title: "Créez votre cheval",
    subtitle:
      "Choisissez le sexe, donnez un nom, définissez le style de course et l'époque où commence son histoire. Les rivaux de votre époque apparaissent à côté.",
    sex: "Sexe",
    name: "Nom",
    namePlaceholder: "NOM DU CHEVAL",
    nameHint: "Jusqu'à 18 caractères",
    style: "Style de course",
    era: "Époque",
    submit: "▶ Créer le cheval",
    submitHint: "Donnez un nom à votre cheval pour continuer.",
    ready: "{name}, en piste ! Direction la première course...",
    summary: "Résumé",
    yourHorse: "VOTRE CHEVAL",
    rivalsOfEra: "Rivaux de cette époque",
    rivalsHint: "Change automatiquement avec l'époque choisie — tous courent à vos côtés.",
    appearance: {
      coat: "Robe",
      mane: "Crinière",
      marking: "Marque Blanche",
      coats: { baio: "Bai", alazao: "Alezan", castanho: "Brun foncé", preto: "Noir", tordilho: "Gris", palomino: "Palomino" },
      manes: { preta: "Noire", castanha: "Châtain", branca: "Blanche", dourada: "Dorée" },
      markings: { nenhuma: "Aucune", estrela: "Étoile", frontalete: "Filet" },
    },
  },
  race: {
    loading: "Chargement...",
    raceProgress: "Course {i} / {n} · {era}",
    abandonCareer: "Abandonner la carrière",
    devSkip: "DEV · passer à la carrière",
    intro:
      "C'est une vraie course. Tous les concurrents ci-dessous courront à vos côtés — avant le départ, la roulette décide seulement lequel de ces noms sera votre rival principal en piste aujourd'hui.",
    drawRival: "▶ Tirer un rival",
    rouletteDrawing: "Tirage du rival principal",
    rouletteRevealed: "Rival principal révélé",
    yourRivalBefore: "Votre rival principal dans cette course est ",
    yourRivalAfter: ". Les autres concurrents du champ réel courront aussi.",
    goRace: "▶ COURIR !",
    live: "EN DIRECT",
    you: "VOUS",
    calendarSidebar: "Calendrier de carrière",
    now: "Maintenant",
    result: {
      firstEyebrow: "VICTOIRE HISTORIQUE",
      firstBefore: "A franchi la ligne en tête dans ",
      firstAfter: ".",
      secondEyebrow: "TOUT PRÈS",
      secondMessage: "2e place 🥈 — {name}",
      thirdEyebrow: "PODIUM",
      thirdMessage: "3e place 🥉 — {name}",
      otherEyebrow: "FIN DE COURSE",
      otherMessage: "{name} termine en {pos}e place",
    },
    nextRace: "▶ Course suivante",
    seeCareer: "▶ Voir les stats de la carrière",
  },
  career: {
    eyebrow: "Fin de carrière",
    races: "Courses",
    wins: "Victoires",
    seconds: "2es places",
    thirds: "3es places",
    titlesTitle: "Titres remportés",
    noTitles: "Aucun titre cette fois — les rivaux de cette époque ne pardonnent pas.",
    headToHead: "Confrontations directes",
    headToHeadHint: "Classé par fréquence en tant que rival principal.",
    rivalTimes: "rival {n}x",
    recordLetters: { win: "V", draw: "N", loss: "D" },
    racesLabel: "courses",
    raceLabel: "course",
    photo: "Photo de carrière",
    photoLoading: "Génération de la photo…",
    downloadPhoto: "Télécharger la photo (JPG)",
    createAnother: "▶ Créer un autre cheval",
    backHome: "Retour à l'accueil",
  },
  photo: {
    certificate: "CERTIFICAT DE CARRIÈRE",
    titles: "TITRES REMPORTÉS",
    races: "COURSES",
    wins: "VICTOIRES",
    seconds: "2ES PLACES",
    thirds: "3ES PLACES",
    noTitles: "Aucun titre cette fois — les rivaux de cette époque ne pardonnent pas.",
    footerLeft: "UmaProject · Projet de fans",
    footerRight: "© 2026 Umayon Brasil",
  },
  abandonModal: {
    warning: "Attention",
    title: "Abandonner la carrière ?",
    bodyBefore: "Toute la progression de ",
    bodyAfter: " sera perdue. Vous reviendrez à l'écran de création pour recommencer une nouvelle carrière.",
    confirm: "Abandonner",
    cancel: "Annuler",
  },
  language: { label: "Langue" },
};

export default dict;
