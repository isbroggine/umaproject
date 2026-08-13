export const LOCALES = ["pt-BR", "en", "es", "fr", "de", "it"] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "pt-BR";

export type EraKey = "TTG" | "Golden Generation" | "BNW Generation" | "Oguri Boom";
export type LegendKey =
  | "Special Week"
  | "El Condor Pasa"
  | "Tosho Boy"
  | "Ten Point"
  | "Biwa Hayahide"
  | "Oguri Cap";

export type Dict = {
  nav: {
    eras: string;
    howToPlay: string;
    bigRaces: string;
    playNow: string;
    back: string;
  };
  common: {
    male: string;
    female: string;
    status: {
      available: string;
    };
  };
  eras: Record<EraKey, { desc: string }>;
  legends: Record<LegendKey, { nickname: string; achievement: string }>;
  home: {
    hero: {
      title1: string;
      titleGreen: string;
      title3: string;
      subtitle: string;
      playCta: string;
      howCta: string;
      badge: string;
    };
    preview: {
      title: string;
      previewTag: string;
      sex: string;
      name: string;
      namePlaceholder: string;
      style: string;
      era: string;
      eraHint: string;
    };
    erasSection: {
      eyebrow: string;
      title: string;
      description: string;
      moreSoon: string;
    };
    hall: {
      eyebrow: string;
      title: string;
    };
    howSection: {
      eyebrow: string;
      title: string;
      step1Title: string;
      step1Desc: string;
      step2Title: string;
      step2Desc: string;
    };
    racesSection: {
      eyebrow: string;
      title: string;
    };
    finalCta: {
      title: string;
      desc: string;
      cta: string;
    };
    footer: {
      copyright: string;
    };
  };
  create: {
    step: string;
    title: string;
    subtitle: string;
    sex: string;
    name: string;
    namePlaceholder: string;
    nameHint: string;
    style: string;
    era: string;
    submit: string;
    submitHint: string;
    ready: string;
    summary: string;
    yourHorse: string;
    rivalsOfEra: string;
    rivalsHint: string;
    appearance: {
      coat: string;
      mane: string;
      marking: string;
      coats: { baio: string; alazao: string; castanho: string; preto: string; tordilho: string; palomino: string };
      manes: { preta: string; castanha: string; branca: string; dourada: string };
      markings: { nenhuma: string; estrela: string; frontalete: string };
    };
  };
  race: {
    loading: string;
    raceProgress: string;
    abandonCareer: string;
    devSkip: string;
    intro: string;
    drawRival: string;
    rouletteDrawing: string;
    rouletteRevealed: string;
    yourRivalBefore: string;
    yourRivalAfter: string;
    goRace: string;
    live: string;
    you: string;
    calendarSidebar: string;
    now: string;
    result: {
      firstEyebrow: string;
      firstBefore: string;
      firstAfter: string;
      secondEyebrow: string;
      secondMessage: string;
      thirdEyebrow: string;
      thirdMessage: string;
      otherEyebrow: string;
      otherMessage: string;
    };
    nextRace: string;
    seeCareer: string;
  };
  career: {
    eyebrow: string;
    races: string;
    wins: string;
    seconds: string;
    thirds: string;
    titlesTitle: string;
    noTitles: string;
    headToHead: string;
    headToHeadHint: string;
    rivalTimes: string;
    recordLetters: { win: string; draw: string; loss: string };
    racesLabel: string;
    raceLabel: string;
    photo: string;
    photoLoading: string;
    downloadPhoto: string;
    createAnother: string;
    backHome: string;
  };
  photo: {
    certificate: string;
    titles: string;
    races: string;
    wins: string;
    seconds: string;
    thirds: string;
    noTitles: string;
    footerLeft: string;
    footerRight: string;
  };
  abandonModal: {
    warning: string;
    title: string;
    bodyBefore: string;
    bodyAfter: string;
    confirm: string;
    cancel: string;
  };
  language: {
    label: string;
  };
};
