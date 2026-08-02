"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Anton, Inter, JetBrains_Mono } from "next/font/google";

/**
 * UmaProject — Simulador de corridas
 *
 * Fidelidade histórica: cada corrida abaixo é uma prova real disputada
 * pelos cavalos da época (TTG, 1976-1978 / Golden Generation, 1997-1999 /
 * BNW Generation, 1992-1994), com o hipódromo COMPLETO de rivais reais e
 * o vencedor real de cada prova. TODOS os concorrentes do hipódromo real
 * correm juntos — cada cavalo do `field` tem sua própria barra de
 * progresso e pode ultrapassar ou ser ultrapassado durante a corrida.
 *
 * SISTEMA DE ESTILOS (o coração da simulação):
 * Cada cavalo (jogador e IA) tem um estilo de corrida — Front Runner,
 * Pace Chaser, Late Surger ou End Closer — e isso influencia DUAS coisas
 * de verdade, não só estética:
 *
 *  1) O FORMATO da curva de progresso ao longo do tempo (buildPaceCurve):
 *     Front Runner sai na frente e tenta segurar; Pace Chaser cola logo
 *     atrás do líder o tempo todo; Late Surger guarda energia e dispara
 *     na segunda metade; End Closer guarda ainda mais e dispara só no
 *     trecho final, com o maior pico de velocidade de todos.
 *     Essa curva é normalizada (a distância total percorrida é sempre 1
 *     no t=1), então o estilo muda O CAMINHO até a chegada, não altera
 *     artificialmente quem vence — é isso que gera ultrapassagens
 *     realistas no meio/fim da corrida.
 *
 *  2) O PESO na sorte ponderada (Plackett-Luce) que decide a colocação
 *     final: Front Runner ganha bônus se for o único ponta do páreo (não
 *     precisa gastar energia disputando a ponta) e apanha se tiver mais
 *     pontas concorrendo; Pace Chaser tem um bônus estável e confiável;
 *     Late Surger ganha mais em hipódromos com mais concorrentes (mais
 *     gente pra ultrapassar); End Closer ganha bônus forte em provas longas
 *     (2400m+) e é penalizado em provas curtas (1800m ou menos), porque
 *     não tem pista suficiente pra converter a arrancada em vitória.
 *
 * A roleta continua existindo apenas para eleger o "rival em destaque"
 * (o nome que ganha cor de ouro e um pouco mais de força na simulação),
 * com peso maior para quem realmente venceu aquela corrida na vida real
 * — mas o resultado final de TODOS os concorrentes é decidido pelo
 * sistema de pesos acima, então upsets do hipódromo real continuam podendo
 * acontecer, como na vida real.
 *
 * OBS: o estilo de corrida de cada cavalo continua existindo e pesando
 * na simulação (curva de ritmo + bônus/penalidade de peso), só não é
 * mais exibido no frontend — nem em tags, nem em texto.
 *
 * DIFICULDADE: a curva de força do jogador (winChance) foi calibrada pra
 * favorecer um pouco mais o jogador em relação aos rivais de IA — sem
 * virar um passeio: corridas de Maiden/G2 já começam mais tranquilas, mas
 * os G1 tardios de cada carreira continuam sendo o verdadeiro desafio.
 *
 * Fontes: Wikipedia (Tosho Boy, Ten Point, Green Grass, Special Week,
 * Seiun Sky, Grass Wonder, Stay Gold, El Condor Pasa, Biwa Hayahide,
 * Narita Taishin, Winning Ticket, Tokai Teio) e registros da JRA para os
 * resultados e estilos de corrida reais usados aqui.
 */

const display = Anton({ subsets: ["latin"], weight: ["400"], variable: "--font-display" });
const body = Inter({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-body" });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "500", "700"], variable: "--font-mono" });

// --- ESTILOS DE CORRIDA -----------------------------------------------

type StyleKey = "front" | "pace" | "late" | "end";

/** Aceita qualquer string de estilo (inclusive vinda do /create, em
 * inglês ou português) e normaliza pra uma das 4 chaves internas. */
function normalizeStyle(raw: string | undefined | null): StyleKey {
  const s = (raw ?? "").toLowerCase();
  if (s.includes("front") || s.includes("nige") || s.includes("ponta") || s.includes("fugit")) return "front";
  if (s.includes("late") || s.includes("sashi") || s.includes("sustent") || s.includes("surg")) return "late";
  if (s.includes("end") || s.includes("closer") || s.includes("oikomi") || s.includes("fecha")) return "end";
  return "pace";
}

/** Keyframes de multiplicador de velocidade (t de 0 a 1) por estilo.
 * >1 = correndo acima do ritmo médio nesse trecho, <1 = guardando energia. */
const PACE_KEYFRAMES: Record<StyleKey, [number, number][]> = {
  front: [
    [0, 1.4],
    [0.3, 1.12],
    [0.6, 0.92],
    [1, 0.82],
  ],
  pace: [
    [0, 1.08],
    [0.3, 1.07],
    [0.6, 1.02],
    [1, 1.05],
  ],
  late: [
    [0, 0.76],
    [0.35, 0.86],
    [0.55, 1.28],
    [0.8, 1.32],
    [1, 1.02],
  ],
  end: [
    [0, 0.58],
    [0.5, 0.66],
    [0.65, 1.32],
    [0.85, 1.7],
    [1, 1.18],
  ],
};

const CURVE_SAMPLES = 101;

function sampleKeyframes(kf: [number, number][], t: number): number {
  if (t <= kf[0][0]) return kf[0][1];
  for (let i = 1; i < kf.length; i++) {
    const [t0, v0] = kf[i - 1];
    const [t1, v1] = kf[i];
    if (t <= t1) {
      const f = (t - t0) / (t1 - t0 || 1);
      return v0 + (v1 - v0) * f;
    }
  }
  return kf[kf.length - 1][1];
}

/** Gera a curva de progresso normalizada (0→1) de um cavalo, integrando o
 * multiplicador de velocidade do seu estilo com uma pitada de variação
 * individual (jitter), pra dois cavalos do mesmo estilo não correrem
 * exatamente idênticos. */
function buildPaceCurve(style: StyleKey, jitter: number): number[] {
  const kf = PACE_KEYFRAMES[style];
  const raw: number[] = [0];
  let acc = 0;
  const dt = 1 / (CURVE_SAMPLES - 1);
  for (let i = 1; i < CURVE_SAMPLES; i++) {
    const t = i * dt;
    const wobble = 1 + jitter * Math.sin(t * Math.PI * (1.6 + jitter));
    const speed = Math.max(0.15, sampleKeyframes(kf, t) * wobble);
    acc += speed * dt;
    raw.push(acc);
  }
  const total = raw[raw.length - 1] || 1;
  return raw.map((v) => v / total);
}

function progressFromCurve(curve: number[], t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  const idx = clamped * (CURVE_SAMPLES - 1);
  const lo = Math.floor(idx);
  const hi = Math.min(CURVE_SAMPLES - 1, lo + 1);
  const frac = idx - lo;
  return curve[lo] + (curve[hi] - curve[lo]) * frac;
}

/** Extrai a distância em metros a partir do texto de local da prova (place), ex: "Kyoto · 3.000m". */
function extractMeters(place: string): number {
  const m = place.match(/([\d.]+)\s*m\b/i);
  if (!m) return 2000;
  return parseInt(m[1].replace(/\./g, ""), 10) || 2000;
}

/** Bônus/penalidade de peso conforme o estilo interage com o hipódromo da
 * prova (quantos pontas tem, tamanho do hipódromo, distância da corrida). */
function styleWeightBonus(style: StyleKey, styleCounts: Record<StyleKey, number>, fieldSize: number, meters: number): number {
  switch (style) {
    case "front":
      // ponta se dá bem sem disputa de ponta; sofre se tiver mais pontas
      // (bônus reduzido: antes um único ponta ficava quase imbatível em
      // páreos pequenos, tipo a Maiden do Tsurumaru vs T.M. Tiger)
      return styleCounts.front <= 1 ? 0.22 : -0.12 * (styleCounts.front - 1);
    case "pace":
      // estilo consistente, bônus estável
      return 0.15;
    case "late":
      // hipódromos com mais concorrentes = mais gente pra ultrapassar no final
      return 0.06 + Math.min(0.03 * fieldSize, 0.24);
    case "end":
      // fechador precisa de pista longa pra converter a arrancada
      if (meters >= 2400) return 0.42;
      if (meters <= 1800) return -0.22;
      return 0.1;
  }
}

// --- TIPOS --------------------------------------------------------------

type FieldHorse = { name: string; style: StyleKey };

type Race = {
  name: string;
  year: number;
  place: string;
  tag: string;
  /** hipódromo real desta prova — os disputantes de verdade (nomes + estilo de corrida real) */
  field: FieldHorse[];
  /** quem realmente venceu esta corrida na vida real */
  winner: string;
};

type Standing = { name: string; position: number; isPlayer: boolean; style: StyleKey };

type RaceResult = {
  race: string;
  year: number;
  tag: string;
  rival: string;
  position: number;
  fieldSize: number;
  standings: Standing[];
};

type Horse = {
  sex: "Cavalo" | "Égua";
  name: string;
  style: string;
  eraIndex: number;
  eraName: string;
};

type EntrantAnim = {
  id: string;
  name: string;
  isPlayer: boolean;
  isRival: boolean;
  style: StyleKey;
  finalRank: number;
  finalProgress: number;
  curve: number[];
};

// Calendário fiel à vida real. TTG (1976-1978): Tosho Boy, Ten Point e
// Green Grass. Golden Generation (1997-1999): Special Week e cia.
// BNW Generation (1992-1994): Biwa Hayahide, Narita Taishin e Winning
// Ticket, o trio que dividiu a Tríplice Coroa de 1993 entre si.
// Estilos de corrida aproximados a partir do histórico real de cada
// cavalo (ex: Tosho Boy e Seiun Sky corriam na ponta; Special Week e
// Grass Wonder eram famosos pela arrancada final; Narita Taishin era
// conhecido pelas atropeladas vindas de trás).
const calendars: Race[][] = [
  // TTG
  [
    {
      name: "Satsuki Sho",
      year: 1976,
      place: "Nakayama · 2.000m",
      tag: "G1",
      field: [
        { name: "Tosho Boy", style: "front" },
        { name: "Bold Symboli", style: "pace" },
        { name: "Ten Point", style: "late" },
        { name: "Tokan Takeshiba", style: "late" },
      ],
      winner: "Tosho Boy",
    },
    {
      name: "Kikuka Sho",
      year: 1976,
      place: "Kyoto · 3.000m",
      tag: "G1",
      field: [
        { name: "Tosho Boy", style: "front" },
        { name: "Ten Point", style: "late" },
        { name: "Tokan Takeshiba", style: "late" },
        { name: "Green Grass", style: "end" },
      ],
      winner: "Green Grass",
    },
    {
      name: "Arima Kinen",
      year: 1976,
      place: "Nakayama · 2.500m",
      tag: "G1",
      field: [
        { name: "Tosho Boy", style: "front" },
        { name: "Erimo George", style: "pace" },
        { name: "Ten Point", style: "late" },
        { name: "Eye Full", style: "late" },
      ],
      winner: "Tosho Boy",
    },
    {
      name: "Tenno Sho (Primavera)",
      year: 1977,
      place: "Kyoto · 3.200m",
      tag: "G1",
      field: [
        { name: "Crown Pilard", style: "pace" },
        { name: "Erimo George", style: "pace" },
        { name: "Ten Point", style: "late" },
        { name: "Green Grass", style: "end" },
      ],
      winner: "Ten Point",
    },
    {
      name: "Takarazuka Kinen",
      year: 1977,
      place: "Hanshin · 2.200m",
      tag: "G1",
      field: [
        { name: "Tosho Boy", style: "front" },
        { name: "Ten Point", style: "late" },
        { name: "Green Grass", style: "end" },
      ],
      winner: "Tosho Boy",
    },
    {
      name: "Arima Kinen",
      year: 1977,
      place: "Nakayama · 2.500m",
      tag: "G1",
      field: [
        { name: "Tosho Boy", style: "front" },
        { name: "Ten Point", style: "late" },
        { name: "Green Grass", style: "end" },
      ],
      winner: "Ten Point",
    },
    {
      name: "Tenno Sho (Primavera)",
      year: 1978,
      place: "Kyoto · 3.200m",
      tag: "G1",
      field: [
        { name: "Tofuku Sedan", style: "pace" },
        { name: "Kashuu Chikara", style: "pace" },
        { name: "Green Grass", style: "end" },
      ],
      winner: "Green Grass",
    },
  ],
  // Golden Generation
  [
    {
      name: "Three-Year-Old Maiden",
      year: 1998,
      place: "Tóquio · 1.800m",
      tag: "Maiden",
      field: [
        { name: "Tsurumaru Tsuyoshi", style: "front" },
        { name: "T.M. Tiger", style: "pace" },
      ],
      winner: "Tsurumaru Tsuyoshi",
    },
    {
      name: "Yayoi Sho",
      year: 1998,
      place: "Nakayama · 2.000m",
      tag: "G2",
      field: [
        { name: "Special Week", style: "late" },
        { name: "Seiun Sky", style: "front" },
        { name: "King Halo", style: "pace" },
        { name: "Divine Light", style: "end" },
      ],
      winner: "Special Week",
    },
    {
      name: "Satsuki Sho",
      year: 1998,
      place: "Nakayama · 2.000m",
      tag: "G1",
      field: [
        { name: "Seiun Sky", style: "front" },
        { name: "King Halo", style: "pace" },
        { name: "Emocion", style: "pace" },
        { name: "Special Week", style: "late" },
      ],
      winner: "Seiun Sky",
    },
    {
      name: "Tokyo Yushun (Derby)",
      year: 1998,
      place: "Tóquio · 2.400m",
      tag: "G1",
      field: [
        { name: "Special Week", style: "late" },
        { name: "Seiun Sky", style: "front" },
        { name: "King Halo", style: "pace" },
        { name: "Bold Emperor", style: "end" },
      ],
      winner: "Special Week",
    },
    {
      name: "Kikuka Sho",
      year: 1998,
      place: "Kyoto · 3.000m",
      tag: "G1",
      field: [
        { name: "Seiun Sky", style: "front" },
        { name: "King Halo", style: "pace" },
        { name: "Emocion", style: "pace" },
        { name: "Special Week", style: "late" },
      ],
      winner: "Seiun Sky",
    },
    {
      name: "Japan Cup",
      year: 1998,
      place: "Tóquio · 2.400m",
      tag: "G1",
      field: [
        { name: "El Condor Pasa", style: "front" },
        { name: "Air Groove", style: "pace" },
        { name: "Special Week", style: "late" },
        { name: "Chief Bearhart", style: "end" },
        { name: "Stay Gold", style: "end" }
      ],
      winner: "El Condor Pasa",
    },
    {
      name: "Tenno Sho (Primavera)",
      year: 1999,
      place: "Kyoto · 3.200m",
      tag: "G1",
      field: [
        { name: "Seiun Sky", style: "front" },
        { name: "Mejiro Bright", style: "pace" },
        { name: "Special Week", style: "late" },
        { name: "Matikanefukukitaru", style: "late" },
      ],
      winner: "Special Week",
    },
    {
      name: "Takarazuka Kinen",
      year: 1999,
      place: "Hanshin · 2.200m",
      tag: "G1",
      field: [
        { name: "Grass Wonder", style: "late" },
        { name: "Special Week", style: "late" },
        { name: "Stay Gold", style: "end" },
        { name: "King Halo", style: "pace" },
      ],
      winner: "Grass Wonder",
    },
    {
      name: "Japan Cup",
      year: 1999,
      place: "Tóquio · 2.400m",
      tag: "G1",
      field: [
        { name: "Montjeu", style: "pace" },
        { name: "Tiger Hill", style: "pace" },
        { name: "Indigenous", style: "pace" },
        { name: "Special Week", style: "late" },
      ],
      winner: "Special Week",
    },
  ],
  // BNW Generation
  [
    {
      name: "Asahi Hai Sansai Stakes",
      year: 1992,
      place: "Nakayama · 1.600m",
      tag: "G1",
      field: [
        { name: "Biwa Hayahide", style: "late" },
        { name: "L-Way Win", style: "front" },
      ],
      winner: "L-Way Win",
    },
    {
      name: "Yayoi Sho",
      year: 1993,
      place: "Nakayama · 2.000m",
      tag: "G2",
      field: [
        { name: "Winning Ticket", style: "pace" },
        { name: "Biwa Hayahide", style: "late" },
        { name: "Narita Taishin", style: "end" },
      ],
      winner: "Winning Ticket",
    },
    {
      name: "Satsuki Sho",
      year: 1993,
      place: "Nakayama · 2.000m",
      tag: "G1",
      field: [
        { name: "Narita Taishin", style: "end" },
        { name: "Biwa Hayahide", style: "late" },
        { name: "Winning Ticket", style: "pace" },
      ],
      winner: "Narita Taishin",
    },
    {
      name: "Tokyo Yushun (Derby)",
      year: 1993,
      place: "Tóquio · 2.400m",
      tag: "G1",
      field: [
        { name: "Winning Ticket", style: "pace" },
        { name: "Biwa Hayahide", style: "late" },
        { name: "Narita Taishin", style: "end" },
      ],
      winner: "Winning Ticket",
    },
    {
      name: "Kikuka Sho",
      year: 1993,
      place: "Kyoto · 3.000m",
      tag: "G1",
      field: [
        { name: "Biwa Hayahide", style: "late" },
        { name: "Narita Taishin", style: "end" },
        { name: "Winning Ticket", style: "pace" },
      ],
      winner: "Biwa Hayahide",
    },
    {
      name: "Arima Kinen",
      year: 1993,
      place: "Nakayama · 2.500m",
      tag: "G1",
      field: [
        { name: "Tokai Teio", style: "front" },
        { name: "Biwa Hayahide", style: "late" },
        { name: "Narita Taishin", style: "end" },
        { name: "Winning Ticket", style: "pace" },
      ],
      winner: "Tokai Teio",
    },
    {
      name: "Tenno Sho (Primavera)",
      year: 1994,
      place: "Kyoto · 3.200m",
      tag: "G1",
      field: [
        { name: "Biwa Hayahide", style: "late" },
        { name: "Narita Taishin", style: "end" },
      ],
      winner: "Biwa Hayahide",
    },
    {
      name: "Takarazuka Kinen",
      year: 1994,
      place: "Hanshin · 2.200m",
      tag: "G1",
      field: [
        { name: "Biwa Hayahide", style: "late" },
        { name: "Narita Taishin", style: "end" },
        { name: "Winning Ticket", style: "pace" },
      ],
      winner: "Biwa Hayahide",
    },
  ],
];

type Phase = "loading" | "intro" | "roulette" | "racing" | "result" | "career";

const RACE_DURATION_MS = 5200;
const ROW_H = 64;

/** Amostragem ponderada sem reposição (Plackett-Luce) para decidir a
 * ordem de chegada de todos os concorrentes a partir de um "peso" de força. */
function plackettLuceOrder<T extends { weight: number }>(items: T[]): T[] {
  const pool = [...items];
  const order: T[] = [];
  while (pool.length) {
    const total = pool.reduce((s, x) => s + x.weight, 0);
    let r = Math.random() * total;
    let idx = pool.length - 1;
    for (let i = 0; i < pool.length; i++) {
      r -= pool[i].weight;
      if (r <= 0) {
        idx = i;
        break;
      }
    }
    order.push(pool[idx]);
    pool.splice(idx, 1);
  }
  return order;
}

export default function Corridas() {
  const router = useRouter();
  const [horse, setHorse] = useState<Horse | null>(null);
  const [phase, setPhase] = useState<Phase>("loading");
  const [raceIndex, setRaceIndex] = useState(0);

  const [rouletteName, setRouletteName] = useState("");
  const [rouletteSettled, setRouletteSettled] = useState(false);
  const [rival, setRival] = useState<string | null>(null);

  const [progressMap, setProgressMap] = useState<Record<string, number>>({});
  const entrantsRef = useRef<EntrantAnim[]>([]);

  const [history, setHistory] = useState<RaceResult[]>([]);

  const spinTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rafRef = useRef<number | null>(null);
  const resultTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  // carrega o cavalo criado em /create
  useEffect(() => {
    const raw = window.localStorage.getItem("umaproject:horse");
    if (!raw) {
      router.replace("/create");
      return;
    }
    try {
      const parsed = JSON.parse(raw) as Horse;
      setHorse(parsed);
      setPhase("intro");
    } catch {
      router.replace("/create");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    return () => {
      if (spinTimeout.current) clearTimeout(spinTimeout.current);
      if (resultTimeout.current) clearTimeout(resultTimeout.current);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  // Avisa o navegador (e extensões como o Dark Reader) que esta página já
  // é nativamente escura, pra elas não tentarem "escurecer" de novo por
  // cima e estragarem as cores/glows do design.
  useEffect(() => {
    const prev = document.documentElement.style.colorScheme;
    document.documentElement.style.colorScheme = "dark";
    return () => {
      document.documentElement.style.colorScheme = prev;
    };
  }, []);

  if (!horse || phase === "loading") {
    return (
      <div className={`${display.variable} ${body.variable} ${mono.variable} font-body min-h-screen bg-[var(--bg,#0A0C10)] text-[var(--text,#F3F6FA)] flex items-center justify-center`}>
        <p className="font-mono text-sm text-[var(--muted,#8890A0)]">Carregando...</p>
      </div>
    );
  }

  const calendar = calendars[horse.eraIndex] ?? calendars[1];
  const race = calendar[raceIndex];
  const isLastRace = raceIndex === calendar.length - 1;
  const playerStyle = normalizeStyle(horse.style);

  // ordem "ao vivo" do hipódromo, calculada a partir do progresso atual —
  // é isso que dá o efeito de ultrapassagem: quem está na frente sobe
  // pra primeira linha, quem é ultrapassado desce.
  const liveOrder = entrantsRef.current.length
    ? [...entrantsRef.current].sort((a, b) => (progressMap[b.id] ?? 0) - (progressMap[a.id] ?? 0))
    : [];
  const playerLiveRank = liveOrder.findIndex((e) => e.isPlayer) + 1;

  function startRoulette() {
    setRouletteSettled(false);
    setRival(null);
    const field = race.field;
    const others = field.filter((f) => f.name !== race.winner);
    // 65% de chance do rival em destaque ser quem venceu de verdade;
    // 35% de chance de um azarão do hipódromo real ganhar o destaque.
    const isUpset = others.length > 0 && Math.random() > 0.65;
    const finalRival = isUpset ? others[Math.floor(Math.random() * others.length)].name : race.winner;

    let step = 0;
    const totalSteps = 16;

    function tick() {
      setRouletteName(field[step % field.length].name);
      step++;
      if (step < totalSteps) {
        const delay = 55 + step * 16;
        spinTimeout.current = setTimeout(tick, delay);
      } else {
        setRouletteName(finalRival);
        setRival(finalRival);
        setRouletteSettled(true);
      }
    }

    setPhase("roulette");
    tick();
  }

  function startRace() {
    if (!rival) return;
    if (!horse) return;
    const rivalName = rival;
    // Curva de força do jogador ao longo da carreira: começa mais forte
    // (pra Maiden não parecer impossível) e sobe mais devagar depois,
    // deixando as provas G1 mais avançadas como o verdadeiro desafio.
    // Base e teto foram levemente elevados pra deixar o jogo mais
    // acessível sem virar um passeio: o jogador larga mais competitivo
    // desde a primeira corrida, mas as provas finais de cada carreira
    // ainda pedem um pouco de sorte.
    const winChance = Math.min(0.42 + raceIndex * 0.045, 0.7);

    const meters = extractMeters(race.place);
    const fieldSize = race.field.length + 1;

    // conta quantos cavalos de cada estilo estão correndo (jogador incluso)
    // pra calcular o bônus de ponta disputada / não disputada
    const styleCounts: Record<StyleKey, number> = { front: 0, pace: 0, late: 0, end: 0 };
    styleCounts[playerStyle]++;
    for (const f of race.field) styleCounts[f.style]++;

    // monta o hipódromo completo: jogador + TODOS os concorrentes reais
    const participants = [
      {
        id: "__PLAYER__",
        name: horse.name,
        isPlayer: true,
        isRival: false,
        style: playerStyle,
        weight: Math.max(0.2, 1.2 + winChance * 3.6 + styleWeightBonus(playerStyle, styleCounts, fieldSize, meters)),
      },
      ...race.field.map((f) => ({
        id: f.name,
        name: f.name,
        isPlayer: false,
        isRival: f.name === rivalName,
        style: f.style,
        weight: Math.max(
          0.2,
          // o rival em destaque fica mais forte conforme a carreira avança
          // (provas G1 tardias são o desafio de verdade), mas nas provas
          // iniciais — como a Maiden — não esmaga o jogador nem os outros
          // concorrentes do hipódromo real
          (f.name === rivalName ? 1.4 + Math.min(raceIndex * 0.07, 0.5) : 0.72 + Math.random() * 0.4) +
            styleWeightBonus(f.style, styleCounts, fieldSize, meters)
        ),
      })),
    ];

    const ranked = plackettLuceOrder(participants).map((p, i) => ({ ...p, finalRank: i + 1 }));

    entrantsRef.current = ranked.map((p) => {
      const jitter = (Math.random() - 0.5) * 0.22;
      return {
        id: p.id,
        name: p.name,
        isPlayer: p.isPlayer,
        isRival: p.isRival,
        style: p.style,
        finalRank: p.finalRank,
        finalProgress: 1 - (p.finalRank - 1) * 0.02,
        curve: buildPaceCurve(p.style, jitter),
      };
    });

    setPhase("racing");
    setProgressMap({});

    const start = performance.now();
    const runTick = (now: number) => {
      const t = Math.min((now - start) / RACE_DURATION_MS, 1);
      const next: Record<string, number> = {};
      for (const e of entrantsRef.current) {
        // a curva de cada cavalo já reflete o estilo (ponta acelerando
        // cedo, fechador guardando pra depois): isso é o que gera as
        // ultrapassagens no meio/fim da corrida, não ruído aleatório
        next[e.id] = Math.max(0, Math.min(1, e.finalProgress * progressFromCurve(e.curve, t)));
      }
      setProgressMap(next);

      if (t < 1) {
        rafRef.current = requestAnimationFrame(runTick);
      } else {
        const playerEntry = ranked.find((p) => p.isPlayer)!;
        const standings: Standing[] = [...ranked]
          .sort((a, b) => a.finalRank - b.finalRank)
          .map((p) => ({ name: p.name, position: p.finalRank, isPlayer: p.isPlayer, style: p.style }));

        resultTimeout.current = setTimeout(() => {
          setHistory((h) => [
            ...h,
            {
              race: race.name,
              year: race.year,
              tag: race.tag,
              rival: rivalName,
              position: playerEntry.finalRank,
              fieldSize: ranked.length,
              standings,
            },
          ]);
          setPhase("result");
        }, 500);
      }
    };
    rafRef.current = requestAnimationFrame(runTick);
  }

  function nextRace() {
    if (isLastRace) {
      setPhase("career");
      return;
    }
    setRaceIndex((i) => i + 1);
    setRouletteSettled(false);
    setRival(null);
    setProgressMap({});
    entrantsRef.current = [];
    setPhase("intro");
  }

  function resetCareer() {
    window.localStorage.removeItem("umaproject:horse");
    router.push("/create");
  }

  // --- estatísticas da carreira ---
  const wins = history.filter((h) => h.position === 1).length;
  const seconds = history.filter((h) => h.position === 2).length;
  const thirds = history.filter((h) => h.position === 3).length;
  const titles = history.filter((h) => h.position === 1);

  // quantas vezes cada cavalo foi marcado como o rival em destaque
  // (sorteado na roleta) — não é o mesmo que "quantas vezes competiu"
  const rivalCounts = new Map<string, number>();
  for (const h of history) {
    rivalCounts.set(h.rival, (rivalCounts.get(h.rival) ?? 0) + 1);
  }

  const headToHead = new Map<string, { faced: number; wins: number }>();

  for (const h of history) {
    const cur = headToHead.get(h.rival) ?? { faced: 0, wins: 0 };

    cur.faced += 1;

    // Vitória no confronto direto = terminar na frente do rival
    const rivalStanding = h.standings.find((s) => s.name === h.rival);

    if (rivalStanding && h.position < rivalStanding.position) {
      cur.wins += 1;
    }

    headToHead.set(h.rival, cur);
  }

  const headToHeadSorted = Array.from(headToHead.entries()).sort((a, b) => b[1].faced - a[1].faced);

  function CalendarSidebar() {
    return (
      <aside className="rounded-xl border border-white/10 bg-[var(--bg-alt)] p-5 h-fit lg:sticky lg:top-6">
        <p className="text-[11px] uppercase tracking-widest text-[var(--muted)] mb-4">
          Calendário da carreira
        </p>
        <div className="space-y-2">
          {calendar.map((r, i) => {
            const isPast = i < history.length;
            const isCurrent = !isPast && i === raceIndex && phase !== "career";
            const result = isPast ? history[i] : undefined;
            return (
              <div
                key={`${r.name}-${r.year}`}
                className={`flex items-center justify-between rounded border px-3 py-2 text-sm transition-colors ${
                  isCurrent
                    ? "border-[var(--green)]/60 bg-[var(--green)]/10"
                    : isPast
                    ? "border-white/10 bg-black/10"
                    : "border-white/5 opacity-50"
                }`}
              >
                <div className="min-w-0">
                  <p
                    className={`font-semibold truncate ${
                      isCurrent ? "text-[var(--green)]" : "text-[var(--text)]"
                    }`}
                  >
                    {r.name}
                  </p>
                  <p className="font-mono text-[10px] text-[var(--muted)]">
                    {r.tag} · {r.year}
                  </p>
                </div>
                {result && (
                  <span
                    className={`shrink-0 ml-2 font-mono text-xs font-bold ${
                      result.position === 1 ? "text-[var(--gold)]" : "text-[var(--muted)]"
                    }`}
                  >
                    {result.position}º
                  </span>
                )}
                {isCurrent && (
                  <span className="shrink-0 ml-2 font-mono text-xs text-[var(--green)]">Agora</span>
                )}
                {!isPast && !isCurrent && (
                  <span className="shrink-0 ml-2 text-xs text-[var(--muted)]">🔒</span>
                )}
              </div>
            );
          })}
        </div>
      </aside>
    );
  }

  function Leaderboard() {
    return (
      <div className="relative" style={{ height: liveOrder.length * ROW_H }}>
        {liveOrder.map((e, idx) => {
          const progress = progressMap[e.id] ?? 0;
          return (
            <div
              key={e.id}
              className={`absolute left-0 right-0 rounded-lg border px-3 sm:px-4 py-2 sm:py-2.5 transition-[top] duration-300 ease-out ${
                e.isPlayer
                  ? "border-[var(--green)]/60 bg-[var(--green)]/10"
                  : e.isRival
                  ? "border-[var(--gold)]/50 bg-[var(--gold)]/5"
                  : "border-white/10 bg-black/10"
              }`}
              style={{ top: `${idx * ROW_H}px`, height: ROW_H - 8 }}
            >
              <div className="flex items-center gap-2 text-xs sm:text-sm mb-1.5 min-w-0">
                <span className="font-mono text-[10px] sm:text-xs text-[var(--muted)] w-5 sm:w-6 shrink-0">
                  {idx + 1}º
                </span>
                <span
                  className={`font-semibold uppercase truncate min-w-0 ${
                    e.isPlayer
                      ? "text-[var(--green)]"
                      : e.isRival
                      ? "text-[var(--gold)]"
                      : "text-[var(--text)]"
                  }`}
                >
                  {e.name}
                </span>
                {phase === "result" && e.isPlayer && (
                  <span className="font-mono text-[9px] sm:text-[10px] text-[var(--muted)] shrink-0 ml-auto">
                    VOCÊ
                  </span>
                )}
              </div>
              <div className="h-2.5 rounded-full bg-black/30 overflow-hidden ml-8">
                <div
                  className={`h-full rounded-full transition-[width] duration-100 ease-linear ${
                    e.isPlayer ? "bg-[var(--green)]" : e.isRival ? "bg-[var(--gold)]" : "bg-white/30"
                  }`}
                  style={{ width: `${Math.max(4, progress * 100)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div
      className={`${display.variable} ${body.variable} ${mono.variable} font-body min-h-screen bg-[var(--bg)] text-[var(--text)]`}
      style={
        {
          colorScheme: "dark",
          "--bg": "#0A0C10",
          "--bg-alt": "#12161D",
          "--green": "#16C172",
          "--gold": "#FFC542",
          "--crimson": "#FF4D5E",
          "--blue": "#3FA9F5",
          "--text": "#F3F6FA",
          "--muted": "#8890A0",
        } as React.CSSProperties
      }
    >
      {/* NAV */}
      <header className="w-full border-b border-white/5">
        <nav className="mx-auto max-w-5xl flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 sm:px-6 py-3 sm:py-4">
          <Link href="/" className="flex items-center gap-2">
            <span className="h-8 w-8 rounded bg-[var(--green)] flex items-center justify-center shadow-[0_0_14px_rgba(22,193,114,0.6)] shrink-0">
              <span className="font-display text-[var(--bg)] text-sm">馬</span>
            </span>
            <span className="font-display text-lg sm:text-xl tracking-wide">
              UMA<span className="text-[var(--green)]">PROJECT</span>
            </span>
          </Link>
          {phase !== "career" && (
            <span className="font-mono text-[10px] sm:text-xs uppercase tracking-widest text-[var(--muted)]">
              Corrida {raceIndex + 1} / {calendar.length} · {horse.eraName}
            </span>
          )}
        </nav>
      </header>

      <main className="mx-auto max-w-5xl px-4 sm:px-6 py-8 sm:py-14">
        {phase !== "career" && (
          <div className="grid lg:grid-cols-[1fr_300px] gap-8 items-start">
            <div>
              <span className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--gold)]">
                {race.tag} · {race.year}
              </span>
              <h1 className="font-display text-3xl sm:text-4xl md:text-5xl tracking-wide uppercase mt-2">
                {race.name}
              </h1>
              <p className="mt-2 text-[var(--muted)]">{race.place}</p>

              {/* INTRO */}
              {phase === "intro" && (
                <div className="mt-8 rounded-xl border border-white/10 bg-[var(--bg-alt)] p-5 sm:p-8">
                  <p className="text-[var(--muted)] leading-relaxed">
                    Esta é uma prova real. Todos os concorrentes abaixo vão correr ao seu lado —
                    antes da largada, a roleta só decide qual desses nomes será seu principal
                    rival em destaque na pista hoje.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {race.field.map((f) => (
                      <span
                        key={f.name}
                        className="rounded-full border border-white/10 bg-black/20 px-3 py-1.5 text-sm text-[var(--text)] uppercase"
                      >
                        {f.name}
                      </span>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={startRoulette}
                    className="mt-6 rounded bg-[var(--green)] text-[var(--bg)] px-6 py-3 font-display text-lg tracking-wide uppercase cursor-pointer shadow-[0_0_24px_rgba(22,193,114,0.4)] hover:brightness-110 transition"
                  >
                    ▶ Sortear rival
                  </button>
                </div>
              )}

              {/* ROLETA */}
              {phase === "roulette" && (
                <div className="mt-8 rounded-xl border border-[var(--gold)]/30 bg-[var(--bg-alt)] p-5 sm:p-8 text-center">
                  <p className="text-[11px] uppercase tracking-widest text-[var(--muted)] mb-4">
                    Sorteando o rival em destaque
                  </p>
                  <div
                    className={`mx-auto max-w-xs rounded-lg border px-4 py-6 font-display text-2xl tracking-wide uppercase transition-colors ${
                      rouletteSettled
                        ? "border-[var(--gold)] bg-[var(--gold)]/10 text-[var(--gold)]"
                        : "border-white/10 text-[var(--text)]"
                    }`}
                  >
                    {rouletteName}
                  </div>

                  {rouletteSettled && (
                    <>
                      <p className="mt-4 text-sm text-[var(--muted)]">
                        Seu rival em destaque nesta corrida é{" "}
                        <span className="text-[var(--gold)] font-semibold uppercase">{rival}</span>. Os
                        demais concorrentes do hipódromo real também vão correr.
                      </p>
                      <button
                        type="button"
                        onClick={startRace}
                        className="mt-6 rounded bg-[var(--green)] text-[var(--bg)] px-6 py-3 font-display text-lg tracking-wide uppercase cursor-pointer shadow-[0_0_24px_rgba(22,193,114,0.4)] hover:brightness-110 transition"
                      >
                        ▶ Correr!
                      </button>
                    </>
                  )}
                </div>
              )}

              {/* CORRIDA / RESULTADO */}
              {(phase === "racing" || phase === "result") && (
                <div className="mt-8 rounded-xl border border-white/10 bg-[var(--bg-alt)] p-5 sm:p-8">
                  <Leaderboard />

                  {phase === "result" && (
                    <div className="mt-8 border-t border-white/10 pt-6">
                      <p className="font-display text-2xl tracking-wide uppercase">
                        {playerLiveRank === 1 ? (
                          <span className="text-[var(--green)]">Vitória de {horse.name}! 🏆</span>
                        ) : (
                          <span className="text-[var(--text)]">
                            {horse.name} termina em {playerLiveRank}º lugar
                          </span>
                        )}
                      </p>
                      <button
                        type="button"
                        onClick={nextRace}
                        className="mt-6 rounded bg-[var(--green)] text-[var(--bg)] px-6 py-3 font-display text-lg tracking-wide uppercase cursor-pointer shadow-[0_0_24px_rgba(22,193,114,0.4)] hover:brightness-110 transition"
                      >
                        {isLastRace ? "▶ Ver estatísticas da carreira" : "▶ Próxima corrida"}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            <CalendarSidebar />
          </div>
        )}

        {/* CARREIRA */}
        {phase === "career" && (
          <div className="grid lg:grid-cols-[1fr_300px] gap-8 items-start">
            <div>
              <span className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--green)]">
                Fim de carreira
              </span>
              <h1 className="font-display text-3xl sm:text-4xl md:text-5xl tracking-wide uppercase mt-2">
                {horse.name}
              </h1>
              <p className="mt-2 text-[var(--muted)]">
                {horse.sex} · {horse.eraName}
              </p>

              <div className="mt-8 grid grid-cols-2 sm:grid-cols-5 gap-3">
                <div className="rounded-xl border border-white/10 bg-[var(--bg-alt)] p-4 text-center">
                  <p className="font-display text-3xl text-[var(--green)]">{history.length}</p>
                  <p className="text-[10px] uppercase tracking-widest text-[var(--muted)] mt-1">Corridas</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-[var(--bg-alt)] p-4 text-center">
                  <p className="font-display text-3xl text-[var(--gold)]">{wins}</p>
                  <p className="text-[10px] uppercase tracking-widest text-[var(--muted)] mt-1">Vitórias</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-[var(--bg-alt)] p-4 text-center">
                  <p className="font-display text-3xl text-[var(--text)]">{seconds}</p>
                  <p className="text-[10px] uppercase tracking-widest text-[var(--muted)] mt-1">Vices (2º)</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-[var(--bg-alt)] p-4 text-center">
                  <p className="font-display text-3xl text-[var(--text)]">{thirds}</p>
                  <p className="text-[10px] uppercase tracking-widest text-[var(--muted)] mt-1">3º lugares</p>
                </div>
              </div>

              <div className="mt-8 rounded-xl border border-[var(--gold)]/30 bg-[var(--bg-alt)] p-6">
                <p className="text-[11px] uppercase tracking-widest text-[var(--muted)] mb-4">
                  Títulos conquistados
                </p>
                {titles.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {titles.map((t, i) => (
                      <span
                        key={i}
                        className="rounded-full border border-[var(--gold)]/40 bg-black/20 px-3 py-1.5 text-sm text-[var(--gold)]"
                      >
                        {t.race} {t.year} · {t.tag}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-[var(--muted)]">
                    Nenhum título desta vez — os rivais desta época não perdoam.
                  </p>
                )}
              </div>

              <div className="mt-6 rounded-xl border border-white/10 bg-[var(--bg-alt)] p-6">
                <p className="text-[11px] uppercase tracking-widest text-[var(--muted)] mb-1">
                  Confrontos diretos
                </p>
                <p className="text-xs text-[var(--muted)] mb-4">
                  Ordenado por quem mais vezes foi seu rival em destaque.
                </p>
                <div className="space-y-3">
                  {headToHeadSorted.map(([name, rec]) => {
                    const timesRival = rivalCounts.get(name) ?? 0;
                    return (
                      <div
                        key={name}
                        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-sm border-b border-white/5 pb-3 last:border-0 last:pb-0"
                      >
                        <div className="flex items-center gap-2 min-w-0 flex-wrap">
                          <span className="text-[var(--text)] uppercase truncate">{name}</span>
                          {timesRival > 0 && (
                            <span className="shrink-0 rounded-full border border-[var(--gold)]/40 px-2 py-0.5 font-mono text-[10px] text-[var(--gold)]">
                              rival {timesRival}x
                            </span>
                          )}
                        </div>
                        <span className="font-mono text-[var(--muted)] shrink-0">
                          {rec.wins}V - {rec.faced - rec.wins}D ({rec.faced} corrida{rec.faced > 1 ? "s" : ""})
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-4">
                <button
                  type="button"
                  onClick={resetCareer}
                  className="rounded bg-[var(--green)] text-[var(--bg)] px-6 py-3 font-display text-lg tracking-wide uppercase cursor-pointer shadow-[0_0_24px_rgba(22,193,114,0.4)] hover:brightness-110 transition"
                >
                  ▶ Criar outro cavalo
                </button>
                <Link
                  href="/"
                  className="rounded border-2 border-white/15 px-6 py-3 font-display text-lg tracking-wide uppercase hover:border-white/40 transition"
                >
                  Voltar à home
                </Link>
              </div>
            </div>

            <CalendarSidebar />
          </div>
        )}
      </main>
    </div>
  );
}