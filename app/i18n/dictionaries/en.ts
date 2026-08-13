import type { Dict } from "../types";

const dict: Dict = {
  nav: {
    eras: "Eras",
    howToPlay: "How to play",
    bigRaces: "Big Races",
    playNow: "PLAY NOW",
    back: "← Back",
  },
  common: {
    male: "Colt",
    female: "Filly",
    status: { available: "Available" },
  },
  eras: {
    TTG: {
      desc: "The trio that defined Japanese horse racing in the 70s: Tosho Boy, Ten Point and Green Grass, whose initials still name this historic rivalry today.",
    },
    "Oguri Boom": {
      desc: "Oguri Cap came from the countryside (Kasamatsu, NAR) and exploded upon joining the JRA in 1988, creating the 'Oguri Boom' that popularized Japanese horse racing. He dueled with Tamamo Cross, Super Creek and Inari One before closing his career with an epic Arima Kinen in 1990.",
    },
    "BNW Generation": {
      desc: "Biwa Hayahide, Narita Taishin and Winning Ticket — the trio that split the 1993 Triple Crown among themselves and starred in one of the most remembered rivalries in Japanese horse racing.",
    },
    "Golden Generation": {
      desc: "The generation born in 1995 that dominated the 1998 classics and is still considered the strongest in JRA history.",
    },
  },
  legends: {
    "Special Week": {
      nickname: "Supreme Commander of Japan",
      achievement: "Winner of the 1998 Japanese Derby and the 1999 Japan Cup",
    },
    "El Condor Pasa": {
      nickname: "The Undefeated Condor",
      achievement: "Undefeated in Japan before heading to Europe",
    },
    "Tosho Boy": {
      nickname: "The Turf Blade",
      achievement: "Winner of the Satsuki Sho and the 1976 Arima Kinen",
    },
    "Ten Point": {
      nickname: "The King of the Home Stretch",
      achievement: "Horse of the Year and winner of the 1977 Arima Kinen",
    },
    "Biwa Hayahide": {
      nickname: "The Emperor of 3000 Metres",
      achievement: "Winner of the 1993 Kikuka Sho and the 1994 Tenno Sho (Spring)",
    },
    "Oguri Cap": {
      nickname: "The Kasamatsu Phenomenon",
      achievement: "Closed his career by winning the 1990 Arima Kinen with Yutaka Take",
    },
  },
  home: {
    hero: {
      title1: "Create your horse.",
      titleGreen: "Win",
      title3: "the race.",
      subtitle:
        "100% offline racing game, right in the browser. Choose the sex, name, running style and era of your horse, and compete in the JRA Grand Prix races against the legends of that generation.",
      playCta: "▶ Play now",
      howCta: "How it works",
      badge: "100% offline · No install · No sign-up",
    },
    preview: {
      title: "Horse creation",
      previewTag: "● preview",
      sex: "Sex",
      name: "Name",
      namePlaceholder: "HORSE NAME",
      style: "Running style",
      era: "Era",
      eraHint: "Tap to change era",
    },
    erasSection: {
      eyebrow: "Horse creation",
      title: "Pick your era",
      description:
        "Each era gathers the great names of that generation, who serve as inspiration and rivals for the horse you create.",
      moreSoon: "More eras will be added in future updates.",
    },
    hall: {
      eyebrow: "Hall of Fame",
      title: "Legends from every era",
    },
    howSection: {
      eyebrow: "Quick guide",
      title: "How to play",
      step1Title: "Create your horse",
      step1Desc:
        "Choose colt or filly, pick a name, set the running style and the era where the story begins.",
      step2Title: "Hit the track",
      step2Desc:
        "Race the official JRA cards and go toe to toe with the legends of the era you chose.",
    },
    racesSection: {
      eyebrow: "Official calendar",
      title: "Big Races",
    },
    finalCta: {
      title: "The gate opens now",
      desc: "Choose the sex, name, style and era of your horse, and hit the track in less than two minutes. 100% offline, right in the browser.",
      cta: "▶ Play now",
    },
    footer: {
      copyright: "© 2026 Umayon Brasil. Fan project, not affiliated with the JRA.",
    },
  },
  create: {
    step: "Step 1 of 1",
    title: "Create your horse",
    subtitle:
      "Choose the sex, pick a name, set the running style and the era where the story begins. The rivals of your era show up on the side.",
    sex: "Sex",
    name: "Name",
    namePlaceholder: "HORSE NAME",
    nameHint: "Up to 18 characters",
    style: "Running style",
    era: "Era",
    submit: "▶ Create horse",
    submitHint: "Give your horse a name to continue.",
    ready: "{name} is ready! Heading to the first race...",
    summary: "Summary",
    yourHorse: "YOUR HORSE",
    rivalsOfEra: "Rivals of this era",
    rivalsHint: "Changes automatically with the chosen era — they all race alongside you.",
    appearance: {
      coat: "Coat",
      mane: "Mane",
      marking: "White Marking",
      coats: { baio: "Bay", alazao: "Chestnut", castanho: "Dark Bay", preto: "Black", tordilho: "Grey", palomino: "Palomino" },
      manes: { preta: "Black", castanha: "Dark Brown", branca: "White", dourada: "Golden" },
      markings: { nenhuma: "None", estrela: "Star", frontalete: "Blaze" },
    },
  },
  race: {
    loading: "Loading...",
    raceProgress: "Race {i} / {n} · {era}",
    abandonCareer: "Abandon career",
    devSkip: "DEV · skip to career",
    intro:
      "This is a real race. All competitors below will run alongside you — before the gate opens, the roulette only decides which of these names will be your featured rival on the track today.",
    drawRival: "▶ Draw rival",
    rouletteDrawing: "Drawing the featured rival",
    rouletteRevealed: "Featured rival revealed",
    yourRivalBefore: "Your featured rival in this race is ",
    yourRivalAfter: ". The other competitors from the real field will also race.",
    goRace: "▶ RACE!",
    live: "LIVE",
    you: "YOU",
    calendarSidebar: "Career calendar",
    now: "Now",
    result: {
      firstEyebrow: "HISTORIC VICTORY",
      firstBefore: "Crossed the wire first in the ",
      firstAfter: ".",
      secondEyebrow: "SO CLOSE",
      secondMessage: "2nd place 🥈 — {name}",
      thirdEyebrow: "PODIUM",
      thirdMessage: "3rd place 🥉 — {name}",
      otherEyebrow: "END OF RACE",
      otherMessage: "{name} — position {pos}",
    },
    nextRace: "▶ Next race",
    seeCareer: "▶ See career stats",
  },
  career: {
    eyebrow: "End of career",
    races: "Races",
    wins: "Wins",
    seconds: "2nd places",
    thirds: "3rd places",
    titlesTitle: "Titles won",
    noTitles: "No titles this time — the rivals of this era show no mercy.",
    headToHead: "Head-to-head",
    headToHeadHint: "Sorted by who was most often your featured rival.",
    rivalTimes: "rival {n}x",
    recordLetters: { win: "W", draw: "D", loss: "L" },
    racesLabel: "races",
    raceLabel: "race",
    photo: "Career photo",
    photoLoading: "Generating photo…",
    downloadPhoto: "Download photo (JPG)",
    createAnother: "▶ Create another horse",
    backHome: "Back to home",
  },
  photo: {
    certificate: "CAREER CERTIFICATE",
    titles: "TITLES WON",
    races: "RACES",
    wins: "WINS",
    seconds: "2ND PLACES",
    thirds: "3RD PLACES",
    noTitles: "No titles this time — the rivals of this era show no mercy.",
    footerLeft: "UmaProject · Fan project",
    footerRight: "© 2026 Umayon Brasil",
  },
  abandonModal: {
    warning: "Warning",
    title: "Abandon career?",
    bodyBefore: "All of ",
    bodyAfter: "'s progress will be lost. You will return to the creation screen to start a new career.",
    confirm: "Abandon",
    cancel: "Cancel",
  },
  language: { label: "Language" },
};

export default dict;
