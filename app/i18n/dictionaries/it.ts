import type { Dict } from "../types";

const dict: Dict = {
  nav: {
    eras: "Epoche",
    howToPlay: "Come giocare",
    bigRaces: "Grandi Corse",
    playNow: "GIOCA ORA",
    back: "← Indietro",
  },
  common: {
    male: "Cavallo",
    female: "Cavalla",
    status: { available: "Disponibile" },
  },
  eras: {
    TTG: {
      desc: "Il trio che ha definito gli anni '70 del turf giapponese: Tosho Boy, Ten Point e Green Grass, le cui iniziali danno ancora oggi il nome a questa rivalità storica.",
    },
    "Oguri Boom": {
      desc: "Oguri Cap è emerso dalla provincia (Kasamatsu, NAR) ed è esploso al suo arrivo alla JRA nel 1988, dando vita all'«Oguri Boom» che ha reso popolare il turf giapponese. Ha duellato con Tamamo Cross, Super Creek e Inari One prima di chiudere la carriera con un epico Arima Kinen nel 1990.",
    },
    "BNW Generation": {
      desc: "Biwa Hayahide, Narita Taishin e Winning Ticket — il trio che si è spartito la Triple Crown del 1993 e ha animato una delle rivalità più ricordate del turf giapponese.",
    },
    "Golden Generation": {
      desc: "La generazione nata nel 1995 che ha dominato i classici del 1998 ed è ancora oggi considerata la più forte della storia della JRA.",
    },
  },
  legends: {
    "Special Week": {
      nickname: "Comandante Supremo del Giappone",
      achievement: "Vincitore del Derby Giapponese 1998 e della Japan Cup 1999",
    },
    "El Condor Pasa": {
      nickname: "Il Condor Imbattuto",
      achievement: "Imbattuto in Giappone prima di partire per l'Europa",
    },
    "Tosho Boy": {
      nickname: "La Lama del Turf",
      achievement: "Vincitore del Satsuki Sho e dell'Arima Kinen 1976",
    },
    "Ten Point": {
      nickname: "Il Re del Rettilineo Finale",
      achievement: "Cavallo dell'Anno e vincitore dell'Arima Kinen 1977",
    },
    "Biwa Hayahide": {
      nickname: "L'Imperatore dei 3000 Metri",
      achievement: "Vincitore del Kikuka Sho 1993 e del Tenno Sho (Primavera) 1994",
    },
    "Oguri Cap": {
      nickname: "Il Fenomeno di Kasamatsu",
      achievement: "Ha chiuso la carriera vincendo l'Arima Kinen 1990 con Yutaka Take",
    },
  },
  home: {
    hero: {
      title1: "Crea il tuo cavallo.",
      titleGreen: "Vinci",
      title3: "la corsa.",
      subtitle:
        "Gioco di corse 100% offline, direttamente nel browser. Scegli sesso, nome, stile di corsa ed epoca del tuo cavallo e disputa i Gran Premi della JRA contro le leggende di quella generazione.",
      playCta: "▶ Gioca ora",
      howCta: "Come funziona",
      badge: "100% offline · Nessuna installazione · Nessuna registrazione",
    },
    preview: {
      title: "Creazione del cavallo",
      previewTag: "● anteprima",
      sex: "Sesso",
      name: "Nome",
      namePlaceholder: "NOME DEL CAVALLO",
      style: "Stile di corsa",
      era: "Epoca",
      eraHint: "Tocca per cambiare epoca",
    },
    erasSection: {
      eyebrow: "Creazione del cavallo",
      title: "Scegli la tua epoca",
      description:
        "Ogni epoca raccoglie i grandi nomi di quella generazione, che fanno da riferimento e rivali per il cavallo che crei.",
      moreSoon: "Altre epoche saranno aggiunte nei prossimi aggiornamenti.",
    },
    hall: {
      eyebrow: "Hall of Fame",
      title: "Leggende di tutte le epoche",
    },
    howSection: {
      eyebrow: "Guida rapida",
      title: "Come giocare",
      step1Title: "Crea il tuo cavallo",
      step1Desc:
        "Scegli se sarà cavallo o cavalla, dai un nome, definisci lo stile di corsa e l'epoca in cui inizia la sua storia.",
      step2Title: "In pista",
      step2Desc:
        "Disputa le corse ufficiali della JRA e misura le forze con le leggende dell'epoca che hai scelto.",
    },
    racesSection: {
      eyebrow: "Calendario ufficiale",
      title: "Grandi Corse",
    },
    finalCta: {
      title: "La partenza è adesso",
      desc: "Scegli sesso, nome, stile ed epoca del tuo cavallo ed entra in pista in meno di due minuti. 100% offline, direttamente nel browser.",
      cta: "▶ Gioca ora",
    },
    footer: {
      copyright: "© 2026 Umayon Brasil. Progetto amatoriale, senza affiliazione con la JRA.",
    },
  },
  create: {
    step: "Passo 1 di 1",
    title: "Crea il tuo cavallo",
    subtitle:
      "Scegli il sesso, dai un nome, definisci lo stile di corsa e l'epoca in cui inizia la sua storia. I rivali della tua epoca appaiono di fianco.",
    sex: "Sesso",
    name: "Nome",
    namePlaceholder: "NOME DEL CAVALLO",
    nameHint: "Fino a 18 caratteri",
    style: "Stile di corsa",
    era: "Epoca",
    submit: "▶ Crea cavallo",
    submitHint: "Dai un nome al tuo cavallo per continuare.",
    ready: "{name}, in pista! Verso la prima corsa...",
    summary: "Riepilogo",
    yourHorse: "IL TUO CAVALLO",
    rivalsOfEra: "Rivali di questa epoca",
    rivalsHint: "Cambia automaticamente con l'epoca scelta — corrono tutti insieme a te.",
    appearance: {
      coat: "Mantello",
      mane: "Criniera",
      marking: "Segno Bianco",
      coats: { baio: "Baio", alazao: "Sauro", castanho: "Morello", preto: "Nero", tordilho: "Grigio", palomino: "Palomino" },
      manes: { preta: "Nera", castanha: "Castana", branca: "Bianca", dourada: "Dorata" },
      markings: { nenhuma: "Nessuna", estrela: "Stella", frontalete: "Lista" },
    },
  },
  race: {
    loading: "Caricamento...",
    raceProgress: "Corsa {i} / {n} · {era}",
    abandonCareer: "Abbandona carriera",
    devSkip: "DEV · vai alla carriera",
    intro:
      "Questa è una corsa reale. Tutti i concorrenti qui sotto correranno al tuo fianco — prima del via, la roulette decide solo quale di questi nomi sarà oggi il tuo principale rivale in pista.",
    drawRival: "▶ Sorteggia rivale",
    rouletteDrawing: "Sorteggio del rivale principale",
    rouletteRevealed: "Rivale principale svelato",
    yourRivalBefore: "Il tuo rivale principale in questa corsa è ",
    yourRivalAfter: ". Anche gli altri concorrenti del campo reale correranno.",
    goRace: "▶ CORRI!",
    live: "IN DIRETTA",
    you: "TU",
    calendarSidebar: "Calendario della carriera",
    now: "Ora",
    result: {
      firstEyebrow: "VITTORIA STORICA",
      firstBefore: "Ha tagliato il traguardo per primo nel ",
      firstAfter: ".",
      secondEyebrow: "PER UN SOFFIO",
      secondMessage: "2° posto 🥈 — {name}",
      thirdEyebrow: "PODIO",
      thirdMessage: "3° posto 🥉 — {name}",
      otherEyebrow: "FINE CORSA",
      otherMessage: "{name} chiude al {pos}° posto",
    },
    nextRace: "▶ Prossima corsa",
    seeCareer: "▶ Vedi statistiche di carriera",
  },
  career: {
    eyebrow: "Fine carriera",
    races: "Corse",
    wins: "Vittorie",
    seconds: "Secondi posti",
    thirds: "Terzi posti",
    titlesTitle: "Titoli conquistati",
    noTitles: "Nessun titolo stavolta — i rivali di questa epoca non perdonano.",
    headToHead: "Scontri diretti",
    headToHeadHint: "Ordinato per chi è stato più volte il tuo rivale principale.",
    rivalTimes: "rivale {n}x",
    recordLetters: { win: "V", draw: "P", loss: "S" },
    racesLabel: "corse",
    raceLabel: "corsa",
    photo: "Foto della carriera",
    photoLoading: "Generazione foto…",
    downloadPhoto: "Scarica foto (JPG)",
    createAnother: "▶ Crea un altro cavallo",
    backHome: "Torna alla home",
  },
  photo: {
    certificate: "CERTIFICATO DI CARRIERA",
    titles: "TITOLI CONQUISTATI",
    races: "CORSE",
    wins: "VITTORIE",
    seconds: "SECONDI POSTI",
    thirds: "TERZI POSTI",
    noTitles: "Nessun titolo stavolta — i rivali di questa epoca non perdonano.",
    footerLeft: "UmaProject · Progetto amatoriale",
    footerRight: "© 2026 Umayon Brasil",
  },
  abandonModal: {
    warning: "Attenzione",
    title: "Abbandonare la carriera?",
    bodyBefore: "Tutti i progressi di ",
    bodyAfter: " andranno persi. Tornerai alla schermata di creazione per iniziare una nuova carriera.",
    confirm: "Abbandona",
    cancel: "Annulla",
  },
  language: { label: "Lingua" },
};

export default dict;
