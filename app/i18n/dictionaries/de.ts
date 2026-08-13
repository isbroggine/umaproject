import type { Dict } from "../types";

const dict: Dict = {
  nav: {
    eras: "Epochen",
    howToPlay: "Spielanleitung",
    bigRaces: "Große Rennen",
    playNow: "JETZT SPIELEN",
    back: "← Zurück",
  },
  common: {
    male: "Hengst",
    female: "Stute",
    status: { available: "Verfügbar" },
  },
  eras: {
    TTG: {
      desc: "Das Trio, das die 70er Jahre des japanischen Turfs prägte: Tosho Boy, Ten Point und Green Grass, deren Initialen bis heute diese historische Rivalität benennen.",
    },
    "Oguri Boom": {
      desc: "Oguri Cap kam aus der Provinz (Kasamatsu, NAR) und explodierte 1988 beim Wechsel zur JRA. Er löste den 'Oguri-Boom' aus, der den japanischen Turf populär machte. Er lieferte sich Duelle mit Tamamo Cross, Super Creek und Inari One, bevor er 1990 seine Karriere mit einem epischen Arima Kinen beendete.",
    },
    "BNW Generation": {
      desc: "Biwa Hayahide, Narita Taishin und Winning Ticket — das Trio, das sich 1993 die Triple Crown teilte und eine der denkwürdigsten Rivalitäten des japanischen Turfs bestritt.",
    },
    "Golden Generation": {
      desc: "Die 1995 geborene Generation, die die Klassiker von 1998 dominierte und bis heute als die stärkste in der Geschichte der JRA gilt.",
    },
  },
  legends: {
    "Special Week": {
      nickname: "Oberbefehlshaber Japans",
      achievement: "Sieger des Japanischen Derbys 1998 und des Japan Cups 1999",
    },
    "El Condor Pasa": {
      nickname: "Der Unbesiegte Kondor",
      achievement: "In Japan unbesiegt, bevor er nach Europa aufbrach",
    },
    "Tosho Boy": {
      nickname: "Die Klinge des Turfs",
      achievement: "Sieger des Satsuki Sho und des Arima Kinen 1976",
    },
    "Ten Point": {
      nickname: "König der Zielgeraden",
      achievement: "Pferd des Jahres und Sieger des Arima Kinen 1977",
    },
    "Biwa Hayahide": {
      nickname: "Der Kaiser der 3000 Meter",
      achievement: "Sieger des Kikuka Sho 1993 und des Tenno Sho (Frühling) 1994",
    },
    "Oguri Cap": {
      nickname: "Das Phänomen von Kasamatsu",
      achievement: "Beendete seine Karriere mit dem Sieg im Arima Kinen 1990 mit Yutaka Take",
    },
  },
  home: {
    hero: {
      title1: "Erschaffe dein Pferd.",
      titleGreen: "Gewinne",
      title3: "das Rennen.",
      subtitle:
        "100% Offline-Rennspiel, direkt im Browser. Wähle das Geschlecht, den Namen, den Laufstil und die Epoche deines Pferdes und tritt in den JRA-Grand-Prix-Rennen gegen die Legenden dieser Generation an.",
      playCta: "▶ Jetzt spielen",
      howCta: "So funktioniert's",
      badge: "100% offline · Keine Installation · Keine Anmeldung",
    },
    preview: {
      title: "Pferdeerstellung",
      previewTag: "● Vorschau",
      sex: "Geschlecht",
      name: "Name",
      namePlaceholder: "NAME DES PFERDES",
      style: "Laufstil",
      era: "Epoche",
      eraHint: "Tippen, um die Epoche zu wechseln",
    },
    erasSection: {
      eyebrow: "Pferdeerstellung",
      title: "Wähle deine Epoche",
      description:
        "Jede Epoche versammelt die großen Namen dieser Generation, die als Referenz und Rivalen für das Pferd dienen, das du erschaffst.",
      moreSoon: "Weitere Epochen werden in zukünftigen Updates hinzugefügt.",
    },
    hall: {
      eyebrow: "Ruhmeshalle",
      title: "Legenden aller Epochen",
    },
    howSection: {
      eyebrow: "Schnellstart",
      title: "Spielanleitung",
      step1Title: "Erschaffe dein Pferd",
      step1Desc:
        "Wähle Hengst oder Stute, gib ihm einen Namen, lege den Laufstil und die Epoche fest, in der seine Geschichte beginnt.",
      step2Title: "Auf die Bahn",
      step2Desc:
        "Bestreite die offiziellen JRA-Rennen und miss dich mit den Legenden der von dir gewählten Epoche.",
    },
    racesSection: {
      eyebrow: "Offizieller Kalender",
      title: "Große Rennen",
    },
    finalCta: {
      title: "Der Start ist jetzt",
      desc: "Wähle das Geschlecht, den Namen, den Stil und die Epoche deines Pferdes und geh in weniger als zwei Minuten an den Start. 100% offline, direkt im Browser.",
      cta: "▶ Jetzt spielen",
    },
    footer: {
      copyright: "© 2026 Umayon Brasil. Fan-Projekt, ohne Zugehörigkeit zur JRA.",
    },
  },
  create: {
    step: "Schritt 1 von 1",
    title: "Erschaffe dein Pferd",
    subtitle:
      "Wähle das Geschlecht, gib einen Namen ein, lege den Laufstil und die Epoche fest, in der seine Geschichte beginnt. Die Rivalen deiner Epoche erscheinen daneben.",
    sex: "Geschlecht",
    name: "Name",
    namePlaceholder: "NAME DES PFERDES",
    nameHint: "Bis zu 18 Zeichen",
    style: "Laufstil",
    era: "Epoche",
    submit: "▶ Pferd erschaffen",
    submitHint: "Gib deinem Pferd einen Namen, um fortzufahren.",
    ready: "{name} ist bereit! Auf zum ersten Rennen...",
    summary: "Zusammenfassung",
    yourHorse: "DEIN PFERD",
    rivalsOfEra: "Rivalen dieser Epoche",
    rivalsHint: "Wechselt automatisch mit der gewählten Epoche — sie alle laufen an deiner Seite.",
    appearance: {
      coat: "Fellfarbe",
      mane: "Mähne",
      marking: "Abzeichen",
      coats: { baio: "Fuchs", alazao: "Kastanie", castanho: "Dunkelbraun", preto: "Schwarz", tordilho: "Schimmel", palomino: "Palomino" },
      manes: { preta: "Schwarz", castanha: "Kastanie", branca: "Weiß", dourada: "Golden" },
      markings: { nenhuma: "Keine", estrela: "Stern", frontalete: "Blesse" },
    },
  },
  race: {
    loading: "Wird geladen...",
    raceProgress: "Rennen {i} / {n} · {era}",
    abandonCareer: "Karriere aufgeben",
    devSkip: "DEV · zur Karriere springen",
    intro:
      "Dies ist ein echtes Rennen. Alle Konkurrenten unten laufen an deiner Seite — vor dem Start entscheidet das Rad nur, welcher dieser Namen heute dein hervorgehobener Hauptrivale auf der Bahn sein wird.",
    drawRival: "▶ Rivalen auslosen",
    rouletteDrawing: "Auslosung des Hauptrivalen",
    rouletteRevealed: "Hauptrivale enthüllt",
    yourRivalBefore: "Dein Hauptrivale in diesem Rennen ist ",
    yourRivalAfter: ". Die anderen Konkurrenten aus dem echten Feld laufen ebenfalls mit.",
    goRace: "▶ LAUFEN!",
    live: "LIVE",
    you: "DU",
    calendarSidebar: "Karrierekalender",
    now: "Jetzt",
    result: {
      firstEyebrow: "HISTORISCHER SIEG",
      firstBefore: "Als Erster durchs Ziel im ",
      firstAfter: ".",
      secondEyebrow: "KNAPP DANEBEN",
      secondMessage: "2. Platz 🥈 — {name}",
      thirdEyebrow: "PODEST",
      thirdMessage: "3. Platz 🥉 — {name}",
      otherEyebrow: "RENNENDE",
      otherMessage: "{name} beendet auf Platz {pos}.",
    },
    nextRace: "▶ Nächstes Rennen",
    seeCareer: "▶ Karrierestatistiken ansehen",
  },
  career: {
    eyebrow: "Karriereende",
    races: "Rennen",
    wins: "Siege",
    seconds: "2. Plätze",
    thirds: "3. Plätze",
    titlesTitle: "Gewonnene Titel",
    noTitles: "Diesmal kein Titel — die Rivalen dieser Epoche kennen keine Gnade.",
    headToHead: "Direkte Duelle",
    headToHeadHint: "Sortiert nach den häufigsten Hauptrivalen.",
    rivalTimes: "Rivale {n}x",
    recordLetters: { win: "S", draw: "U", loss: "N" },
    racesLabel: "Rennen",
    raceLabel: "Rennen",
    photo: "Karrierefoto",
    photoLoading: "Foto wird erstellt…",
    downloadPhoto: "Foto herunterladen (JPG)",
    createAnother: "▶ Weiteres Pferd erschaffen",
    backHome: "Zurück zur Startseite",
  },
  photo: {
    certificate: "KARRIERE-ZERTIFIKAT",
    titles: "GEWONNENE TITEL",
    races: "RENNEN",
    wins: "SIEGE",
    seconds: "2. PLÄTZE",
    thirds: "3. PLÄTZE",
    noTitles: "Diesmal kein Titel — die Rivalen dieser Epoche kennen keine Gnade.",
    footerLeft: "UmaProject · Fan-Projekt",
    footerRight: "© 2026 Umayon Brasil",
  },
  abandonModal: {
    warning: "Achtung",
    title: "Karriere aufgeben?",
    bodyBefore: "Der gesamte Fortschritt von ",
    bodyAfter: " geht verloren. Du kehrst zum Erstellungsbildschirm zurück, um eine neue Karriere zu beginnen.",
    confirm: "Aufgeben",
    cancel: "Abbrechen",
  },
  language: { label: "Sprache" },
};

export default dict;
