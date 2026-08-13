import type { Dict } from "../types";

const dict: Dict = {
  nav: {
    eras: "Épocas",
    howToPlay: "Como jogar",
    bigRaces: "Grandes Provas",
    playNow: "JOGAR AGORA",
    back: "← Voltar",
  },
  common: {
    male: "Cavalo",
    female: "Égua",
    status: { available: "Disponível" },
  },
  eras: {
    TTG: {
      desc: "O trio que definiu os anos 70 do turfe japonês: Tosho Boy, Ten Point e Green Grass, cujas iniciais formam o termo até hoje usado para descrever essa rivalidade histórica.",
    },
    "Oguri Boom": {
      desc: "Oguri Cap surgiu no interior (Kasamatsu, NAR) e explodiu ao chegar à JRA em 1988, criando o 'Oguri Boom' que popularizou o turfe japonês. Duelou com Tamamo Cross, Super Creek e Inari One antes de encerrar a carreira num Arima Kinen épico em 1990.",
    },
    "BNW Generation": {
      desc: "Biwa Hayahide, Narita Taishin e Winning Ticket — o trio que dividiu a Tríplice Coroa de 1993 entre si e protagonizou uma das rivalidades mais lembradas do turfe japonês.",
    },
    "Golden Generation": {
      desc: "A geração nascida em 1995 que dominou os classicos de 1998 e é considerada, até hoje, a mais forte da história da JRA.",
    },
  },
  legends: {
    "Special Week": {
      nickname: "Comandante Supremo do Japão",
      achievement: "Vencedor do Derby Japonês, 1998 e da Japan Cup, 1999",
    },
    "El Condor Pasa": {
      nickname: "O Cóndor Invicto",
      achievement: "Invicto no Japão antes de embarcar rumo à Europa",
    },
    "Tosho Boy": {
      nickname: "A Navalha do Turfe",
      achievement: "Vencedor do Satsuki Sho e Arima Kinen, 1976",
    },
    "Ten Point": {
      nickname: "O Rei da Reta Final",
      achievement: "Horse of the Year e vencedor do Arima Kinen, 1977",
    },
    "Biwa Hayahide": {
      nickname: "O Imperador dos 3000 Metros",
      achievement: "Vencedor do Kikuka Sho, 1993 e do Tenno Sho (Primavera), 1994",
    },
    "Oguri Cap": {
      nickname: "O Fenômeno de Kasamatsu",
      achievement: "Encerrou a carreira vencendo o Arima Kinen de 1990 com Yutaka Take",
    },
  },
  home: {
    hero: {
      title1: "Crie seu cavalo.",
      titleGreen: "Vença",
      title3: "a corrida.",
      subtitle:
        "Jogo de corrida 100% offline, direto no navegador. Escolha o sexo, o nome, o estilo de corrida e a época do seu cavalo, e dispute os Grandes Prêmios da JRA contra as lendas daquela geração.",
      playCta: "▶ Jogar agora",
      howCta: "Como funciona",
      badge: "100% offline · Sem instalação · Sem cadastro",
    },
    preview: {
      title: "Criação de cavalo",
      previewTag: "● prévia",
      sex: "Sexo",
      name: "Nome",
      namePlaceholder: "NOME DO CAVALO",
      style: "Estilo de corrida",
      era: "Época",
      eraHint: "Toque para trocar de época",
    },
    erasSection: {
      eyebrow: "Criação de cavalo",
      title: "Escolha sua época",
      description:
        "Cada época reúne os grandes nomes daquela geração, que servem de referência e rivalidade para o cavalo que você criar.",
      moreSoon: "Mais épocas serão adicionadas em atualizações futuras.",
    },
    hall: {
      eyebrow: "Hall da fama",
      title: "Lendas de todas as eras",
    },
    howSection: {
      eyebrow: "Guia rápido",
      title: "Como jogar",
      step1Title: "Crie seu cavalo",
      step1Desc:
        "Escolha se será cavalo ou égua, dê um nome, defina o estilo de corrida e a época em que a história dele começa.",
      step2Title: "Entre na pista",
      step2Desc:
        "Dispute as corridas oficiais da JRA e meça forças com as lendas da época que você escolheu.",
    },
    racesSection: {
      eyebrow: "Calendário oficial",
      title: "Grandes Provas",
    },
    finalCta: {
      title: "A largada é agora",
      desc: "Escolha o sexo, o nome, o estilo e a época do seu cavalo, e entre na pista em menos de dois minutos. 100% offline, direto no navegador.",
      cta: "▶ Jogar agora",
    },
    footer: {
      copyright: "© 2026 Umayon Brasil. Projeto de fã, sem afiliação com a JRA.",
    },
  },
  create: {
    step: "Passo 1 de 1",
    title: "Crie seu cavalo",
    subtitle:
      "Escolha o sexo, dê um nome, defina o estilo de corrida e a época em que a história dele começa. Os rivais da sua época aparecem ao lado.",
    sex: "Sexo",
    name: "Nome",
    namePlaceholder: "NOME DO CAVALO",
    nameHint: "Até 18 caracteres",
    style: "Estilo de corrida",
    era: "Época",
    submit: "▶ Criar cavalo",
    submitHint: "Dê um nome ao seu cavalo para continuar.",
    ready: "{name} está pronto! Indo para a primeira corrida...",
    summary: "Resumo",
    yourHorse: "SEU CAVALO",
    rivalsOfEra: "Rivais desta época",
    rivalsHint: "Muda automaticamente com a época escolhida — todos eles correm juntos com você.",
    appearance: {
      coat: "Pelagem",
      mane: "Crina",
      marking: "Marca Branca",
      coats: { baio: "Baio", alazao: "Alazão", castanho: "Castanho", preto: "Preto", tordilho: "Tordilho", palomino: "Palomino" },
      manes: { preta: "Preta", castanha: "Castanha", branca: "Branca", dourada: "Dourada" },
      markings: { nenhuma: "Nenhuma", estrela: "Estrela", frontalete: "Frontalete" },
    },
  },
  race: {
    loading: "Carregando...",
    raceProgress: "Corrida {i} / {n} · {era}",
    abandonCareer: "Abandonar carreira",
    devSkip: "DEV · pular p/ carreira",
    intro:
      "Esta é uma prova real. Todos os concorrentes abaixo vão correr ao seu lado — antes da largada, a roleta só decide qual desses nomes será seu principal rival em destaque na pista hoje.",
    drawRival: "▶ Sortear rival",
    rouletteDrawing: "Sorteando o rival em destaque",
    rouletteRevealed: "Rival em destaque revelado",
    yourRivalBefore: "Seu rival em destaque nesta corrida é ",
    yourRivalAfter: ". Os demais concorrentes do hipódromo real também vão correr.",
    goRace: "▶ CORRER!",
    live: "AO VIVO",
    you: "VOCÊ",
    calendarSidebar: "Calendário da carreira",
    now: "Agora",
    result: {
      firstEyebrow: "VITÓRIA HISTÓRICA",
      firstBefore: "Cruzou a linha em primeiro no ",
      firstAfter: ".",
      secondEyebrow: "QUASE LÁ",
      secondMessage: "2º lugar 🥈 — {name}",
      thirdEyebrow: "PÓDIO",
      thirdMessage: "3º lugar 🥉 — {name}",
      otherEyebrow: "FIM DE CORRIDA",
      otherMessage: "{name} termina em {pos}º lugar",
    },
    nextRace: "▶ Próxima corrida",
    seeCareer: "▶ Ver estatísticas da carreira",
  },
  career: {
    eyebrow: "Fim de carreira",
    races: "Corridas",
    wins: "Vitórias",
    seconds: "Vices (2º)",
    thirds: "3º lugares",
    titlesTitle: "Títulos conquistados",
    noTitles: "Nenhum título desta vez — os rivais desta época não perdoam.",
    headToHead: "Confrontos diretos",
    headToHeadHint: "Ordenado por quem mais vezes foi seu rival em destaque.",
    rivalTimes: "rival {n}x",
    recordLetters: { win: "V", draw: "E", loss: "D" },
    racesLabel: "corridas",
    raceLabel: "corrida",
    photo: "Foto da carreira",
    photoLoading: "Gerando foto…",
    downloadPhoto: "Baixar foto (JPG)",
    createAnother: "▶ Criar outro cavalo",
    backHome: "Voltar à home",
  },
  photo: {
    certificate: "CERTIFICADO DE CARREIRA",
    titles: "TÍTULOS CONQUISTADOS",
    races: "CORRIDAS",
    wins: "VITÓRIAS",
    seconds: "2º LUGARES",
    thirds: "3º LUGARES",
    noTitles: "Nenhum título desta vez — os rivais desta época não perdoam.",
    footerLeft: "UmaProject · Projeto de fã",
    footerRight: "© 2026 Umayon Brasil",
  },
  abandonModal: {
    warning: "Atenção",
    title: "Abandonar carreira?",
    bodyBefore: "Todo o progresso de ",
    bodyAfter: " será perdido. Você voltará à tela de criação para começar uma nova carreira.",
    confirm: "Abandonar",
    cancel: "Cancelar",
  },
  language: { label: "Idioma" },
};

export default dict;
