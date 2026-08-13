import type { Dict } from "../types";

const dict: Dict = {
  nav: {
    eras: "Épocas",
    howToPlay: "Cómo jugar",
    bigRaces: "Grandes Carreras",
    playNow: "JUGAR AHORA",
    back: "← Volver",
  },
  common: {
    male: "Caballo",
    female: "Yegua",
    status: { available: "Disponible" },
  },
  eras: {
    TTG: {
      desc: "El trío que definió los años 70 del turf japonés: Tosho Boy, Ten Point y Green Grass, cuyas iniciales aún hoy dan nombre a esta rivalidad histórica.",
    },
    "Oguri Boom": {
      desc: "Oguri Cap surgió del interior (Kasamatsu, NAR) y explotó al llegar a la JRA en 1988, creando el 'Oguri Boom' que popularizó el turf japonés. Se batió con Tamamo Cross, Super Creek e Inari One antes de cerrar su carrera con un Arima Kinen épico en 1990.",
    },
    "BNW Generation": {
      desc: "Biwa Hayahide, Narita Taishin y Winning Ticket — el trío que se repartió la Triple Corona de 1993 y protagonizó una de las rivalidades más recordadas del turf japonés.",
    },
    "Golden Generation": {
      desc: "La generación nacida en 1995 que dominó los clásicos de 1998 y aún hoy es considerada la más fuerte en la historia de la JRA.",
    },
  },
  legends: {
    "Special Week": {
      nickname: "Comandante Supremo de Japón",
      achievement: "Ganador del Derby Japonés 1998 y de la Japan Cup 1999",
    },
    "El Condor Pasa": {
      nickname: "El Cóndor Invicto",
      achievement: "Invicto en Japón antes de partir rumbo a Europa",
    },
    "Tosho Boy": {
      nickname: "La Navaja del Turf",
      achievement: "Ganador del Satsuki Sho y del Arima Kinen 1976",
    },
    "Ten Point": {
      nickname: "El Rey de la Recta Final",
      achievement: "Horse of the Year y ganador del Arima Kinen 1977",
    },
    "Biwa Hayahide": {
      nickname: "El Emperador de los 3000 Metros",
      achievement: "Ganador del Kikuka Sho 1993 y del Tenno Sho (Primavera) 1994",
    },
    "Oguri Cap": {
      nickname: "El Fenómeno de Kasamatsu",
      achievement: "Cerró su carrera ganando el Arima Kinen 1990 con Yutaka Take",
    },
  },
  home: {
    hero: {
      title1: "Crea tu caballo.",
      titleGreen: "Gana",
      title3: "la carrera.",
      subtitle:
        "Juego de carreras 100% offline, directo en el navegador. Elige el sexo, el nombre, el estilo de carrera y la época de tu caballo, y disputa los Grandes Premios de la JRA contra las leyendas de esa generación.",
      playCta: "▶ Jugar ahora",
      howCta: "Cómo funciona",
      badge: "100% offline · Sin instalación · Sin registro",
    },
    preview: {
      title: "Creación de caballo",
      previewTag: "● vista previa",
      sex: "Sexo",
      name: "Nombre",
      namePlaceholder: "NOMBRE DEL CABALLO",
      style: "Estilo de carrera",
      era: "Época",
      eraHint: "Toca para cambiar de época",
    },
    erasSection: {
      eyebrow: "Creación de caballo",
      title: "Elige tu época",
      description:
        "Cada época reúne a los grandes nombres de esa generación, que sirven de inspiración y de rivales para el caballo que crees.",
      moreSoon: "Se añadirán más épocas en actualizaciones futuras.",
    },
    hall: {
      eyebrow: "Salón de la Fama",
      title: "Leyendas de todas las eras",
    },
    howSection: {
      eyebrow: "Guía rápida",
      title: "Cómo jugar",
      step1Title: "Crea tu caballo",
      step1Desc:
        "Elige si será caballo o yegua, dale un nombre, define el estilo de carrera y la época en que empieza su historia.",
      step2Title: "Sal a la pista",
      step2Desc:
        "Disputa las carreras oficiales de la JRA y mide fuerzas con las leyendas de la época que elegiste.",
    },
    racesSection: {
      eyebrow: "Calendario oficial",
      title: "Grandes Carreras",
    },
    finalCta: {
      title: "La partida es ahora",
      desc: "Elige el sexo, el nombre, el estilo y la época de tu caballo, y sal a la pista en menos de dos minutos. 100% offline, directo en el navegador.",
      cta: "▶ Jugar ahora",
    },
    footer: {
      copyright: "© 2026 Umayon Brasil. Proyecto de fans, sin afiliación con la JRA.",
    },
  },
  create: {
    step: "Paso 1 de 1",
    title: "Crea tu caballo",
    subtitle:
      "Elige el sexo, dale un nombre, define el estilo de carrera y la época en que empieza su historia. Los rivales de tu época aparecen al lado.",
    sex: "Sexo",
    name: "Nombre",
    namePlaceholder: "NOMBRE DEL CABALLO",
    nameHint: "Hasta 18 caracteres",
    style: "Estilo de carrera",
    era: "Época",
    submit: "▶ Crear caballo",
    submitHint: "Dale un nombre a tu caballo para continuar.",
    ready: "¡{name}, a correr! Yendo a la primera carrera...",
    summary: "Resumen",
    yourHorse: "TU CABALLO",
    rivalsOfEra: "Rivales de esta época",
    rivalsHint: "Cambia automáticamente con la época elegida — todos corren junto a ti.",
    appearance: {
      coat: "Pelaje",
      mane: "Crin",
      marking: "Marca Blanca",
      coats: { baio: "Bayo", alazao: "Alazán", castanho: "Castaño", preto: "Negro", tordilho: "Tordo", palomino: "Palomino" },
      manes: { preta: "Negra", castanha: "Castaña", branca: "Blanca", dourada: "Dorada" },
      markings: { nenhuma: "Ninguna", estrela: "Estrella", frontalete: "Frontal" },
    },
  },
  race: {
    loading: "Cargando...",
    raceProgress: "Carrera {i} / {n} · {era}",
    abandonCareer: "Abandonar carrera",
    devSkip: "DEV · saltar a carrera",
    intro:
      "Esta es una carrera real. Todos los competidores de abajo correrán a tu lado — antes de la partida, la ruleta solo decide cuál de estos nombres será tu principal rival destacado en la pista hoy.",
    drawRival: "▶ Sortear rival",
    rouletteDrawing: "Sorteando el rival destacado",
    rouletteRevealed: "Rival destacado revelado",
    yourRivalBefore: "Tu rival destacado en esta carrera es ",
    yourRivalAfter: ". Los demás competidores del hipódromo real también correrán.",
    goRace: "▶ ¡CORRER!",
    live: "EN VIVO",
    you: "TÚ",
    calendarSidebar: "Calendario de la carrera",
    now: "Ahora",
    result: {
      firstEyebrow: "VICTORIA HISTÓRICA",
      firstBefore: "Cruzó la meta primero en el ",
      firstAfter: ".",
      secondEyebrow: "POR POCO",
      secondMessage: "2º puesto 🥈 — {name}",
      thirdEyebrow: "PODIO",
      thirdMessage: "3er puesto 🥉 — {name}",
      otherEyebrow: "FIN DE CARRERA",
      otherMessage: "{name} termina en {pos}º puesto",
    },
    nextRace: "▶ Próxima carrera",
    seeCareer: "▶ Ver estadísticas de la carrera",
  },
  career: {
    eyebrow: "Fin de la carrera",
    races: "Carreras",
    wins: "Victorias",
    seconds: "Segundos puestos",
    thirds: "Terceros puestos",
    titlesTitle: "Títulos conquistados",
    noTitles: "Ningún título esta vez — los rivales de esta época no perdonan.",
    headToHead: "Enfrentamientos directos",
    headToHeadHint: "Ordenado por quien fue más veces tu rival destacado.",
    rivalTimes: "rival {n}x",
    recordLetters: { win: "V", draw: "E", loss: "D" },
    racesLabel: "carreras",
    raceLabel: "carrera",
    photo: "Foto de la carrera",
    photoLoading: "Generando foto…",
    downloadPhoto: "Descargar foto (JPG)",
    createAnother: "▶ Crear otro caballo",
    backHome: "Volver al inicio",
  },
  photo: {
    certificate: "CERTIFICADO DE CARRERA",
    titles: "TÍTULOS CONQUISTADOS",
    races: "CARRERAS",
    wins: "VICTORIAS",
    seconds: "SEGUNDOS PUESTOS",
    thirds: "TERCEROS PUESTOS",
    noTitles: "Ningún título esta vez — los rivales de esta época no perdonan.",
    footerLeft: "UmaProject · Proyecto de fans",
    footerRight: "© 2026 Umayon Brasil",
  },
  abandonModal: {
    warning: "Atención",
    title: "¿Abandonar carrera?",
    bodyBefore: "Todo el progreso de ",
    bodyAfter: " se perderá. Volverás a la pantalla de creación para empezar una nueva carrera.",
    confirm: "Abandonar",
    cancel: "Cancelar",
  },
  language: { label: "Idioma" },
};

export default dict;
