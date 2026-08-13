"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Anton, Inter, JetBrains_Mono } from "next/font/google";
import { useI18n } from "../i18n/context";
import { LanguageSwitcher } from "../i18n/LanguageSwitcher";

/**
 * UmaProject — Simulador de corridas
 *
 * Fidelidade histórica: cada corrida abaixo é uma prova real disputada
 * pelos cavalos da época (TTG, 1976-1978 / Golden Generation, 1997-1999 /
 * BNW Generation, 1992-1994 / Oguri Boom, 1987-1990), com o hipódromo
 * COMPLETO de rivais reais e o vencedor real de cada prova. TODOS os concorrentes do hipódromo real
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
 * >1 = correndo acima do ritmo médio nesse trecho, <1 = guardando energia.
 *
 * Curvas modeladas a partir do turfe real:
 *  - Nige (front): explode na largada pra tomar a ponta e "morre" na
 *    reta final quando os fechadores chegam por cima.
 *  - Senko (pace): cola atrás do líder, guarda um pouco, kick sustentado
 *    a partir dos últimos 400m. É o estilo mais versátil.
 *  - Sashi (late): meio de pelotão, começa a se mover na terceira curva
 *    (t ≈ 0.7) e varre por fora — precisa de gente pra ultrapassar.
 *  - Oikomi (end): observa lá atrás, solta o maior sprint de todos só
 *    nos últimos 300m. Alto risco, alta recompensa em provas longas.
 *
 * O objetivo é gerar caos genuíno na reta final: mesmo a diferença
 * grande de posição no meio da corrida pode ser desfeita nos últimos
 * 10-15% do tempo, quando fechadores atropelam e pontas desabam. */
const PACE_KEYFRAMES: Record<StyleKey, [number, number][]> = {
  front: [
    [0, 1.60],
    [0.20, 1.28],
    [0.50, 1.05],
    [0.75, 0.90],
    [0.88, 0.72],
    [0.95, 0.62],
    [1, 0.55],
  ],
  pace: [
    [0, 1.22],
    [0.30, 1.14],
    [0.55, 1.00],
    [0.75, 1.02],
    [0.88, 1.20],
    [1, 1.12],
  ],
  late: [
    [0, 0.70],
    [0.35, 0.80],
    [0.55, 0.98],
    [0.72, 1.35],
    [0.88, 1.55],
    [0.95, 1.40],
    [1, 1.15],
  ],
  end: [
    [0, 0.50],
    [0.50, 0.60],
    [0.70, 0.95],
    [0.85, 1.75],
    [0.94, 1.95],
    [1, 1.40],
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
 * prova (quantos pontas tem, tamanho do hipódromo, distância da corrida).
 * Aplica a estratégia real do turfe: cada estilo tem seu terreno favorito
 * e sofre em condições contrárias — o oikomi voa nos 3.000m do Kikuka mas
 * apanha na Milha do Asahi Hai; o nige que corre sozinho na frente é
 * quase imbatível em provas médias, mas some no Kikuka. */
function styleWeightBonus(style: StyleKey, styleCounts: Record<StyleKey, number>, fieldSize: number, meters: number): number {
  switch (style) {
    case "front": {
      // Sozinho na ponta = comando. Ponta disputada = morte.
      const contested = styleCounts.front - 1;
      const base = contested === 0 ? 0.32 : -0.16 * contested;
      // Ponta segura em curtas/médias; sofre nos 3000m+ (Kikuka Sho, etc.)
      const dist = meters <= 1800 ? 0.10 : meters >= 3000 ? -0.20 : 0;
      return base + dist;
    }
    case "pace": {
      // Estilo versátil — bônus estável, ligeiro extra nas clássicas.
      return 0.22 + (meters >= 2200 && meters <= 2600 ? 0.06 : 0);
    }
    case "late": {
      // Recompensado por congestionamento (mais gente pra passar) e por
      // distâncias médio-longas (curva ampla pra varrer por fora).
      const fieldBonus = Math.min(0.028 * fieldSize, 0.28);
      const distBonus = meters >= 2000 && meters <= 3000 ? 0.10 : -0.06;
      return 0.06 + fieldBonus + distBonus;
    }
    case "end": {
      // O maior sprint do turfe, mas precisa de pista longa pra desabrochar.
      if (meters >= 2800) return 0.50;
      if (meters >= 2400) return 0.36;
      if (meters >= 2000) return 0.16;
      if (meters >= 1800) return -0.06;
      return -0.32;
    }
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
  /** cavalo preferido no sorteio do rival (padrão: winner). Use quando um não-vencedor
   *  protagonizou o momento mais emblemático da prova (ex: Tamamo Cross no Arima 1988). */
  spotlightRival?: string;
  /** cavalos que recebem peso elevado mesmo quando NÃO são o rival sorteado, para que
   *  continuem sentindo-se ameaçadores ao longo da corrida. */
  starHorses?: string[];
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
  sex: "male" | "female";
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
  // TTG (1976-1978)
  [
    {
      // 1976 Satsuki Sho was held at Tokyo due to a stable workers' strike
      name: "Satsuki Sho",
      year: 1976,
      place: "Tóquio · 2.000m",
      tag: "G1",
      field: [
        { name: "Tosho Boy", style: "front" },
        { name: "Ten Point", style: "late" },
        { name: "Bold Symboli", style: "pace" },
        { name: "Tokan Takeshiba", style: "pace" },
        { name: "Koyochikara", style: "pace" },
        { name: "Tanino Leo", style: "pace" },
        { name: "Climb Kaiser", style: "front" },
        { name: "Keishu Ford", style: "pace" },
      ],
      winner: "Tosho Boy",
    },
    {
      name: "Kikuka Sho",
      year: 1976,
      place: "Kyoto · 3.000m",
      tag: "G1",
      field: [
        { name: "Green Grass", style: "end" },
        { name: "Ten Point", style: "late" },
        { name: "Tosho Boy", style: "front" },
        { name: "Koyochikara", style: "pace" },
        { name: "Tanino Leo", style: "pace" },
        { name: "Climb Kaiser", style: "front" },
        { name: "Sundaimon", style: "pace" },
        { name: "Fujino Taikai", style: "pace" },
        { name: "Passing Ventura", style: "pace" },
        { name: "Keishu Ford", style: "pace" },
        { name: "Riba Foot", style: "pace" },
        { name: "Hamano Cloud", style: "pace" },
        { name: "Nippo King", style: "pace" },
        { name: "Toukan Takeshiba", style: "pace" },
        { name: "Bamboo Homare", style: "pace" },
        { name: "Miyajima Rengo", style: "pace" },
        { name: "Hokuto Boy", style: "pace" },
        { name: "King Ranark", style: "pace" },
        { name: "Fair Sport", style: "pace" },
        { name: "Tanino Ruler", style: "pace" },
        { name: "Center Good", style: "pace" },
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
        { name: "Ten Point", style: "late" },
        { name: "Aifull", style: "late" },
        { name: "Yamabuki O", style: "pace" },
        { name: "Teitaniya", style: "pace" },
        { name: "Erimo George", style: "pace" },
        { name: "Kikuno O", style: "pace" },
        { name: "Fujino Persia", style: "pace" },
        { name: "Harbor Young", style: "pace" },
        { name: "Kokusai Prince", style: "pace" },
        { name: "Taihou Hero", style: "pace" },
        { name: "Hakuba Taro", style: "pace" },
        { name: "Spirit Swaps", style: "pace" },
        { name: "Great Seikan", style: "front" },
      ],
      winner: "Tosho Boy",
    },
    {
      // Tosho Boy did not run in the 1977 Tenno Sho Spring
      name: "Tenno Sho (Primavera)",
      year: 1977,
      place: "Kyoto · 3.200m",
      tag: "G1",
      field: [
        { name: "Ten Point", style: "late" },
        { name: "Crown Pilar", style: "pace" },
        { name: "Hokuto Boy", style: "pace" },
        { name: "Green Grass", style: "end" },
        { name: "Climb Kaiser", style: "front" },
        { name: "Tofuku Sedan", style: "pace" },
        { name: "Super Field", style: "pace" },
        { name: "Ishino Arashi", style: "pace" },
        { name: "Taiho Hero", style: "pace" },
        { name: "Hoshi Barges", style: "pace" },
        { name: "Kokusai Prince", style: "pace" },
        { name: "Keishu Ford", style: "pace" },
        { name: "Nara Zanzan", style: "pace" },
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
        { name: "Aifull", style: "late" },
        { name: "Hokuto Boy", style: "pace" },
        { name: "Climb Kaiser", style: "front" },
      ],
      winner: "Tosho Boy",
    },
    {
      name: "Arima Kinen",
      year: 1977,
      place: "Nakayama · 2.500m",
      tag: "G1",
      field: [
        { name: "Ten Point", style: "late" },
        { name: "Tosho Boy", style: "front" },
        { name: "Green Grass", style: "end" },
        { name: "Presto Uko", style: "pace" },
        { name: "Tofuku Sedan", style: "pace" },
        { name: "Shin Storm", style: "pace" },
        { name: "Spirit Swaps", style: "pace" },
        { name: "Meguro Mogami", style: "pace" },
      ],
      winner: "Ten Point",
    },
    {
      // Ten Point injured Jan 22, 1978 and never ran again
      name: "Tenno Sho (Primavera)",
      year: 1978,
      place: "Kyoto · 3.200m",
      tag: "G1",
      field: [
        { name: "Green Grass", style: "end" },
        { name: "Tofuku Sedan", style: "pace" },
        { name: "Kashuu Chikara", style: "pace" },
        { name: "Zinc Eight", style: "pace" },
        { name: "Kamino Kachidoki", style: "pace" },
        { name: "Hashikotobuki", style: "pace" },
        { name: "King Ranark", style: "pace" },
        { name: "Victoria Shichii", style: "pace" },
        { name: "Long Ichii", style: "pace" },
        { name: "Marble Pentus", style: "pace" },
        { name: "Hakkou O", style: "pace" },
        { name: "Toucan Takeshiba", style: "pace" },
        { name: "Hishino Plume", style: "pace" },
        { name: "Three Culvert", style: "pace" },
        { name: "Bell", style: "pace" },
        { name: "Presto Uko", style: "pace" },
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
        { name: "Snow Bomber", style: "pace" },
        { name: "Divine Light", style: "end" },
        { name: "Fuji Lucky Boy", style: "pace" },
        { name: "My Hometown", style: "pace" },
        { name: "Tosho Connan", style: "front" },
        { name: "Loulan Timely", style: "late" },
        { name: "Key Gold", style: "pace" },
        { name: "Dancing Cheers", style: "late" },
        { name: "Biwa Takehide", style: "pace" },
        { name: "Hagino Yume Dream", style: "pace" },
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
        { name: "Special Week", style: "late" },
        { name: "Emocion", style: "pace" },
        { name: "Divine Light", style: "end" },
        { name: "Bold Emperor", style: "end" },
        { name: "Courir Cyclone", style: "pace" },
        { name: "Tayasu Again", style: "pace" },
        { name: "Winning Luck", style: "pace" },
        { name: "Sac Bizen", style: "pace" },
        { name: "Fuji Lucky Boy", style: "pace" },
        { name: "My Hometown", style: "pace" },
        { name: "Build up River", style: "pace" },
        { name: "Shine Point", style: "late" },
        { name: "Space Traveler", style: "late" },
        { name: "Koei Tenkaichi", style: "front" },
        { name: "Tokai Punch", style: "front" },
        { name: "K.S.Good One", style: "pace" },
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
        { name: "Bold Emperor", style: "end" },
        { name: "Daiwa Superior", style: "late" },
        { name: "Seiun Sky", style: "front" },
        { name: "Mitsuru Ryuho", style: "pace" },
        { name: "Mejiro Lambert", style: "pace" },
        { name: "Divine Light", style: "end" },
        { name: "Tayasu Again", style: "pace" },
        { name: "Emocion", style: "pace" },
        { name: "Erimo Soldier", style: "pace" },
        { name: "Taiki Bridle", style: "late" },
        { name: "Shine Point", style: "late" },
        { name: "Center Fresh", style: "pace" },
        { name: "King Halo", style: "pace" },
        { name: "Courir Cyclone", style: "pace" },
        { name: "Espacio", style: "pace" },
        { name: "Miyashiro Bourbon", style: "pace" },
        { name: "Build up River", style: "pace" },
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
        { name: "Special Week", style: "late" },
        { name: "Emocion", style: "pace" },
        { name: "Mejiro Lambert", style: "pace" },
        { name: "King Halo", style: "pace" },
        { name: "Daiwa Superior", style: "late" },
        { name: "Bold Emperor", style: "end" },
        { name: "Kanetoshi Governor", style: "pace" },
        { name: "Leo Ryuho", style: "pace" },
        { name: "Green Presence", style: "pace" },
        { name: "Symboli Crown", style: "front" },
        { name: "Mitsuru Ryuho", style: "pace" },
        { name: "Tayasu Meadow", style: "late" },
        { name: "Sun Place", style: "pace" },
        { name: "Shinko Singular", style: "pace" },
        { name: "Teioja", style: "pace" },
        { name: "Epsom Dandy", style: "late" },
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
        { name: "Maxzene", style: "pace" },
        { name: "Yusei Top Run", style: "pace" },
        { name: "Faithful Son", style: "pace" },
        { name: "Silk Justice", style: "pace" },
        { name: "Going Suzuka", style: "front" },
        { name: "Stay Gold", style: "end" },
        { name: "Caitano", style: "pace" },
        { name: "Ungaro", style: "pace" },
        { name: "Tokio Excellent", style: "pace" },
        { name: "Silent Hunter", style: "pace" },
        { name: "Luso", style: "pace" },
      ],
      winner: "El Condor Pasa",
    },
    {
      name: "Tenno Sho (Primavera)",
      year: 1999,
      place: "Kyoto · 3.200m",
      tag: "G1",
      field: [
        { name: "Special Week", style: "late" },
        { name: "Mejiro Bright", style: "pace" },
        { name: "Seiun Sky", style: "front" },
        { name: "Silk Justice", style: "pace" },
        { name: "Stay Gold", style: "end" },
        { name: "Rosen Kavalier", style: "pace" },
        { name: "Matikanefukukitaru", style: "late" },
        { name: "Mejiro Lambert", style: "pace" },
        { name: "Apotheose", style: "pace" },
        { name: "Sunday Sarah", style: "pace" },
        { name: "Yusei Top Run", style: "pace" },
        { name: "Tamamo Inazuma", style: "pace" },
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
        { name: "Rosen Kavalier", style: "pace" },
        { name: "Matikanefukukitaru", style: "late" },
        { name: "Osumi Bright", style: "pace" },
        { name: "Suehiro Commander", style: "front" },
        { name: "King Halo", style: "pace" },
        { name: "Nishino Daio", style: "pace" },
        { name: "Hikoki Gumo", style: "pace" },
        { name: "Inter Flag", style: "pace" },
        { name: "Star Reception", style: "pace" },
      ],
      winner: "Grass Wonder",
    },
    {
      name: "Japan Cup",
      year: 1999,
      place: "Tóquio · 2.400m",
      tag: "G1",
      field: [
        { name: "Special Week", style: "late" },
        { name: "Indigenous", style: "pace" },
        { name: "High-Rise", style: "pace" },
        { name: "Montjeu", style: "late" },
        { name: "Rascal Suzuka", style: "front" },
        { name: "Stay Gold", style: "end" },
        { name: "Suehiro Commander", style: "front" },
        { name: "Borgia", style: "pace" },
        { name: "Fruits of Love", style: "pace" },
        { name: "Tiger Hill", style: "pace" },
        { name: "Embrasser Moi", style: "pace" },
        { name: "Umeno Fiber", style: "pace" },
        { name: "Osumi Bright", style: "pace" },
        { name: "Stinger", style: "late" },
      ],
      winner: "Special Week",
    },
  ],
  // BNW Generation (1992-1994)
  [
    {
      name: "Asahi Hai Sansai Stakes",
      year: 1992,
      place: "Nakayama · 1.600m",
      tag: "G1",
      field: [
        { name: "L-Way Win", style: "front" },
        { name: "Biwa Hayahide", style: "late" },
        { name: "Hokuto Fill", style: "pace" },
        { name: "Inter My Way", style: "pace" },
        { name: "Nihon Pillow Score", style: "pace" },
        { name: "Amber Lion", style: "pace" },
        { name: "Kane Asaji", style: "pace" },
        { name: "T.M. Hurricane", style: "front" },
        { name: "Surely Win", style: "pace" },
        { name: "Red Sun Green", style: "pace" },
        { name: "Meiner Rockabilly", style: "pace" },
        { name: "Field Jaguar", style: "pace" },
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
        { name: "Narita Taishin", style: "end" },
        { name: "Stage Champ", style: "pace" },
        { name: "Tsuji Utopian", style: "pace" },
        { name: "Sanei Kid", style: "pace" },
        { name: "Amber Lion", style: "pace" },
        { name: "Sakura Point O", style: "pace" },
        { name: "Inter My Way", style: "pace" },
        { name: "Mejiro Chagall", style: "pace" },
        { name: "Dojima Muteki", style: "front" },
        { name: "Bingo Able", style: "pace" },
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
        { name: "Cyclennon Sheriff", style: "pace" },
        { name: "Winning Ticket", style: "pace" },
        { name: "Amber Lion", style: "pace" },
        { name: "Rugger Champion", style: "pace" },
        { name: "Stage Champ", style: "pace" },
        { name: "Galeon", style: "pace" },
        { name: "My Shinzan", style: "pace" },
        { name: "Tsuji Utopian", style: "pace" },
        { name: "Cheers Endeavor", style: "pace" },
        { name: "Sanei Kid", style: "pace" },
        { name: "Meiner Remark", style: "pace" },
        { name: "Multimax", style: "pace" },
        { name: "Dojima Muteki", style: "front" },
        { name: "Pegasus", style: "pace" },
        { name: "Inter My Way", style: "pace" },
        { name: "Osumi Point", style: "pace" },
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
        { name: "Galeon", style: "pace" },
        { name: "My Shinzan", style: "pace" },
        { name: "T.M. Hurricane", style: "front" },
        { name: "Tsuji Utopian", style: "pace" },
        { name: "Amber Lion", style: "pace" },
        { name: "Stage Champ", style: "pace" },
        { name: "Sanei Kid", style: "pace" },
        { name: "Sakura Chitose O", style: "end" },
        { name: "Osumi Point", style: "pace" },
        { name: "Pegasus", style: "pace" },
        { name: "Cyclennon Sheriff", style: "pace" },
        { name: "Silk Moonlight", style: "pace" },
        { name: "Rally Cap", style: "pace" },
        { name: "Dojima Muteki", style: "front" },
        { name: "Multimax", style: "pace" },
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
        { name: "Stage Champ", style: "pace" },
        { name: "Winning Ticket", style: "pace" },
        { name: "King Pharaoh", style: "front" },
        { name: "Tamamo Highway", style: "pace" },
        { name: "Surely Win", style: "pace" },
        { name: "Royce and Royce", style: "pace" },
        { name: "Rugger Champion", style: "pace" },
        { name: "Yuki Daio", style: "pace" },
        { name: "Royal Fellow", style: "pace" },
        { name: "Reward Plunder", style: "late" },
        { name: "Maillot Jaune", style: "pace" },
        { name: "Meiner Remark", style: "pace" },
        { name: "Sun Bridge City", style: "pace" },
        { name: "Tsuji Utopian", style: "pace" },
        { name: "Top Lomond", style: "pace" },
        { name: "Narita Taishin", style: "end" },
        { name: "Nehai Caesar", style: "pace" },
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
        { name: "Nice Nature", style: "end" },
        { name: "Matikanetannhauser", style: "late" },
        { name: "Legacy World", style: "pace" },
        { name: "Mejiro Palmer", style: "end" },
        { name: "Sekitei Ryu O", style: "pace" },
        { name: "Rice Shower", style: "end" },
        { name: "Vega", style: "pace" },
        { name: "Wish Dream", style: "pace" },
        { name: "Winning Ticket", style: "pace" },
        { name: "El Casa River", style: "pace" },
        { name: "L-Way Win", style: "front" },
        { name: "White Stone", style: "pace" },
      ],
      winner: "Tokai Teio",
    },
    {
      name: "Tenno Sho (Primavera)",
      year: 1994,
      place: "Hanshin · 3.200m",
      tag: "G1",
      field: [
        { name: "Biwa Hayahide", style: "late" },
        { name: "Narita Taishin", style: "end" },
        { name: "Monsieur Siecle", style: "pace" },
        { name: "Nice Nature", style: "end" },
        { name: "Matikanetannhauser", style: "late" },
        { name: "Stage Champ", style: "pace" },
        { name: "Roubles Act", style: "pace" },
        { name: "Hokusetsu Ginga", style: "front" },
        { name: "Sengoku Silver", style: "pace" },
        { name: "Shigeno Rumbo", style: "pace" },
        { name: "Under King", style: "pace" },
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
        { name: "Ayrton Symboli", style: "pace" },
        { name: "Dancing Surpass", style: "pace" },
        { name: "Nice Nature", style: "end" },
        { name: "Nehai Caesar", style: "pace" },
        { name: "Sakura Chitose O", style: "end" },
        { name: "Arashi", style: "front" },
        { name: "Stage Champ", style: "pace" },
        { name: "Matikanetannhauser", style: "late" },
        { name: "Inter My Way", style: "pace" },
        { name: "Golden Hour", style: "pace" },
        { name: "Iide Liner", style: "pace" },
        { name: "Vega", style: "pace" },
        { name: "Roubles Act", style: "pace" },
      ],
      winner: "Biwa Hayahide",
    },
  ],
  // Oguri Boom (1987-1990)
  // Oguri Cap surgiu no NAR (Kasamatsu, 1987) e explodiu ao chegar à JRA
  // em 1988. Duelou com Tamamo Cross no fim de 1988, enfrentou Super
  // Creek e Inari One em 1989, e encerrou a carreira em um dos momentos
  // mais emocionantes do turfe japonês: o Arima Kinen de 1990, sob a
  // monta de Yutaka Take. É considerado o cavalo que criou o "Oguri Boom"
  // que popularizou o turfe no Japão no fim dos anos 80.
  [
    {
      // Junior Champion (Kasamatsu, ago/1987) — vitória dominante de
      // Oguri Cap ainda no circuito regional (NAR), antes da transferência
      // pra JRA. Hipódromo composto por rivais reais do circuito NAR.
      name: "Junior Champion",
      year: 1987,
      place: "Kasamatsu · 1.400m",
      tag: "NAR",
      field: [
        { name: "Oguri Cap", style: "late" },
        { name: "March Tosho", style: "pace" },
        { name: "Furlyle", style: "front" },
        { name: "Long Hishomasa", style: "pace" },
        { name: "Fresh Voice", style: "pace" },
        { name: "Ryu no Nagareboshi", style: "pace" },
        { name: "Kachigumi Sho", style: "pace" },
        { name: "Anego Blue", style: "pace" },
      ],
      winner: "Oguri Cap",
    },
    {
      // Pegasus Stakes (jan/1988) — estreia de Oguri Cap na JRA após ser
      // transferido de Kasamatsu. Vitória por larga margem impressionou
      // o Japão e iniciou o mito.
      name: "Pegasus Stakes",
      year: 1988,
      place: "Hanshin · 1.600m",
      tag: "G3",
      field: [
        { name: "Oguri Cap", style: "late" },
        { name: "Turf Symboli", style: "pace" },
        { name: "Anego Blue", style: "pace" },
        { name: "March Tosho", style: "pace" },
        { name: "Sultan Star", style: "pace" },
        { name: "Bamboo Genius", style: "pace" },
        { name: "Sirius Symboli", style: "pace" },
        { name: "Nishino Layzell", style: "front" },
      ],
      winner: "Oguri Cap",
    },
    {
      // Mainichi Okan (out/1988) — primeiro confronto direto entre
      // Oguri Cap e Tamamo Cross. Vitória de Oguri Cap.
      name: "Mainichi Okan",
      year: 1988,
      place: "Tóquio · 1.800m",
      tag: "G2",
      field: [
        { name: "Oguri Cap", style: "late" },
        { name: "Tamamo Cross", style: "end" },
        { name: "Nippo Teio", style: "front" },
        { name: "Sirius Symboli", style: "pace" },
        { name: "Yaeno Muteki", style: "pace" },
        { name: "Passing Shot", style: "pace" },
        { name: "Rock Time", style: "pace" },
        { name: "Sakura Chiyono O", style: "pace" },
      ],
      winner: "Oguri Cap",
      starHorses: ["Tamamo Cross"],
    },
    {
      // Japan Cup 1988 — vitória histórica do americano Pay The Butler.
      // Tamamo Cross 2º, Oguri Cap 3º. Um dos maiores upsets internacionais
      // da história da prova.
      name: "Japan Cup",
      year: 1988,
      place: "Tóquio · 2.400m",
      tag: "G1",
      field: [
        { name: "Pay The Butler", style: "late" },
        { name: "Tamamo Cross", style: "end" },
        { name: "Oguri Cap", style: "late" },
        { name: "Sirius Symboli", style: "pace" },
        { name: "Nippo Teio", style: "front" },
        { name: "Wolfhound", style: "pace" },
        { name: "Great Communicator", style: "pace" },
        { name: "Star Lift", style: "pace" },
        { name: "Windsor Park", style: "pace" },
        { name: "Roi Normand", style: "pace" },
        { name: "Yaeno Muteki", style: "pace" },
        { name: "Sakura Chiyono O", style: "pace" },
        { name: "Nishino Layzell", style: "pace" },
      ],
      winner: "Pay The Butler",
      starHorses: ["Oguri Cap", "Tamamo Cross"],
      // Pay The Butler é o spotlight (winner). Oguri e Tamamo continuam ameaçadores.
    },
    {
      // Arima Kinen 1988 — Oguri Cap vence.
      // Tamamo Cross (2º) se aposenta após esta corrida, encerrando a
      // rivalidade que dominou o fim de 1988. Tamamo é o spotlight:
      // é a corrida mais emblemática para ela, mesmo sendo Oguri quem ganhou.
      name: "Arima Kinen",
      year: 1988,
      place: "Nakayama · 2.500m",
      tag: "G1",
      field: [
        { name: "Oguri Cap", style: "late" },
        { name: "Tamamo Cross", style: "end" },
        { name: "Sakura Chiyono O", style: "pace" },
        { name: "Nippo Teio", style: "front" },
        { name: "Sirius Symboli", style: "pace" },
        { name: "Yaeno Muteki", style: "pace" },
        { name: "Rock Time", style: "pace" },
        { name: "Passing Shot", style: "pace" },
        { name: "Miho Tosho", style: "pace" },
        { name: "Mejiro Alton", style: "pace" },
        { name: "Wakadaishou", style: "pace" },
      ],
      winner: "Oguri Cap",
      starHorses: ["Tamamo Cross"],
    },
    {
      // Takarazuka Kinen 1989 — Oguri Cap vence, Inari One 2º.
      // Consolidação de Oguri no topo do turfe.
      name: "Takarazuka Kinen",
      year: 1989,
      place: "Hanshin · 2.200m",
      tag: "G1",
      field: [
        { name: "Oguri Cap", style: "late" },
        { name: "Inari One", style: "front" },
        { name: "Miho Tosho", style: "pace" },
        { name: "Yaeno Muteki", style: "pace" },
        { name: "Nippo Teio", style: "front" },
        { name: "Passing Shot", style: "pace" },
        { name: "Osumi Shining", style: "pace" },
        { name: "Yamaino Sky", style: "pace" },
        { name: "Rock Time", style: "pace" },
      ],
      winner: "Oguri Cap",
    },
    {
      // Tenno Sho (Outono) 1989 — Super Creek vence, Oguri Cap 2º.
      // Super Creek assume o posto de melhor cavalo de meia-distância
      // do Japão. Início da rivalidade com Oguri.
      name: "Tenno Sho (Outono)",
      year: 1989,
      place: "Tóquio · 2.000m",
      tag: "G1",
      field: [
        { name: "Super Creek", style: "late" },
        { name: "Oguri Cap", style: "late" },
        { name: "Inari One", style: "front" },
        { name: "Yaeno Muteki", style: "pace" },
        { name: "Sakura Chiyono O", style: "pace" },
        { name: "Rock Time", style: "pace" },
        { name: "Passing Shot", style: "pace" },
        { name: "Osumi Shining", style: "pace" },
        { name: "Mejiro Alton", style: "pace" },
        { name: "Suzuka Cover", style: "pace" },
      ],
      winner: "Super Creek",
      starHorses: ["Oguri Cap"],
    },
    {
      // Mile Championship 1989 — Oguri Cap vence com recorde da pista
      // (1:32.4), provando ser tão bom em milha quanto em meia-distância.
      name: "Mile Championship",
      year: 1989,
      place: "Kyoto · 1.600m",
      tag: "G1",
      field: [
        { name: "Oguri Cap", style: "late" },
        { name: "Bamboo Memory", style: "pace" },
        { name: "Passing Shot", style: "pace" },
        { name: "Diner Marta", style: "pace" },
        { name: "Sailing Home", style: "pace" },
        { name: "Osumi Nice", style: "pace" },
        { name: "Kool Yagi", style: "pace" },
        { name: "Osumi Shining", style: "pace" },
      ],
      winner: "Oguri Cap",
    },
    {
      // Japan Cup 1989 — Horlicks (NZ) vence quebrando o recorde mundial
      // de turfe a 2.400m (2:22.2). Oguri Cap 2º após uma corrida épica.
      name: "Japan Cup",
      year: 1989,
      place: "Tóquio · 2.400m",
      tag: "G1",
      field: [
        { name: "Horlicks", style: "late" },
        { name: "Oguri Cap", style: "late" },
        { name: "Pay The Butler", style: "late" },
        { name: "Ibn Bey", style: "pace" },
        { name: "Prolific", style: "pace" },
        { name: "Super Creek", style: "late" },
        { name: "Hodges Bay", style: "pace" },
        { name: "Yaeno Muteki", style: "pace" },
        { name: "Sakura Chiyono O", style: "pace" },
        { name: "Rock Time", style: "pace" },
        { name: "Inari One", style: "front" },
        { name: "Mount Ida", style: "pace" },
        { name: "Cool Halo", style: "pace" },
        { name: "Ballerina", style: "pace" },
      ],
      winner: "Horlicks",
      starHorses: ["Oguri Cap", "Super Creek"],
    },
    {
      // Arima Kinen 1990 — a última corrida de Oguri Cap.
      // Após um 1990 difícil e aparentemente esgotado, voltou e venceu de
      // forma épica sob monta de Yutaka Take, encerrando a carreira em
      // glória. É considerado um dos momentos mais emocionantes do turfe
      // japonês — o público gritou "Oguri! Oguri!" enquanto ele cruzava
      // a linha de chegada em primeiro.
      name: "Arima Kinen",
      year: 1990,
      place: "Nakayama · 2.500m",
      tag: "G1",
      field: [
        { name: "Oguri Cap", style: "late" },
        { name: "Mejiro Ryan", style: "pace" },
        { name: "Hokuto Helios", style: "front" },
        { name: "Yaeno Muteki", style: "pace" },
        { name: "Bamboo Genius", style: "pace" },
        { name: "Ines Fujin", style: "pace" },
        { name: "Osumi Roch", style: "pace" },
        { name: "White Stone", style: "pace" },
        { name: "Media Cup", style: "pace" },
        { name: "Passing Shot", style: "pace" },
        { name: "Rock Point", style: "pace" },
        { name: "Suzuka Cover", style: "pace" },
      ],
      winner: "Oguri Cap",
    },
  ],
];

type Phase = "loading" | "intro" | "roulette" | "countdown" | "racing" | "result" | "career";

type ConfettiPiece = {
  id: number;
  left: number;
  delay: number;
  duration: number;
  color: string;
  size: number;
  rotate: number;
};

const RACE_DURATION_MS = 6600;

// Altura máxima que a "pista" (Leaderboard) pode ocupar da viewport.
// Cavalo por cavalo, o Leaderboard divide esse espaço igualmente entre
// os concorrentes — assim uma corrida com 21 cavalos cabe na tela sem
// scroll, e uma com 4 cavalos usa lanes bem generosas.
const TRACK_MAX_VH = 0.6;
const TRACK_MAX_PX = 620;
const ROW_H_MAX = 68;
const ROW_H_MIN = 26;

const CONFETTI_COLORS = [
  "#0F8A4A",
  "#B8830F",
  "#B23A3A",
  "#2A6FB0",
  "#1B1712",
  "#7A5AB8",
];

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
  const { t, format, locale } = useI18n();
  const [horse, setHorse] = useState<Horse | null>(null);
  const [phase, setPhase] = useState<Phase>("loading");
  const [raceIndex, setRaceIndex] = useState(0);

  const [rouletteName, setRouletteName] = useState("");
  const [rouletteSettled, setRouletteSettled] = useState(false);
  const [rival, setRival] = useState<string | null>(null);

  const [progressMap, setProgressMap] = useState<Record<string, number>>({});
  const entrantsRef = useRef<EntrantAnim[]>([]);

  const [history, setHistory] = useState<RaceResult[]>([]);

  const [countdownNum, setCountdownNum] = useState<number | "GO" | null>(null);
  const [confetti, setConfetti] = useState<ConfettiPiece[]>([]);
  const [victoryBurst, setVictoryBurst] = useState(false);
  const [careerPhotoUrl, setCareerPhotoUrl] = useState<string | null>(null);
  const [showAbandonConfirm, setShowAbandonConfirm] = useState(false);

  // Altura da viewport para calcular quanto espaço a pista tem — recalculado
  // no resize pra o layout responder a mudanças de tela (rotação, barra
  // de URL do mobile aparecendo/sumindo, etc.)
  const [viewportH, setViewportH] = useState(800);

  const spinTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rafRef = useRef<number | null>(null);
  const resultTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const countdownTimeouts = useRef<ReturnType<typeof setTimeout>[]>([]);

  // carrega o cavalo criado em /create e restaura carreira salva, se houver
  useEffect(() => {
    const raw = window.localStorage.getItem("umaproject:horse");
    if (!raw) {
      router.replace("/create");
      return;
    }
    try {
      const parsed = JSON.parse(raw) as Horse & { sex: string };
      // migra saves antigos (pt-BR "Cavalo"/"Égua") pro novo enum
      const rawSex = String(parsed.sex);
      const sex: Horse["sex"] =
        rawSex === "male" || rawSex === "female"
          ? rawSex
          : rawSex === "Égua" || rawSex.toLowerCase().startsWith("f")
          ? "female"
          : "male";
      setHorse({ ...parsed, sex });
      const savedCareer = window.localStorage.getItem("umaproject:career");
      if (savedCareer) {
        const { raceIndex: savedIdx, history: savedHistory } = JSON.parse(savedCareer);
        const cal = calendars[parsed.eraIndex] ?? calendars[1];
        const nextIdx = Math.max(savedIdx, savedHistory.length);
        if (nextIdx < cal.length) {
          setHistory(savedHistory);
          setRaceIndex(nextIdx);
        } else {
          window.localStorage.removeItem("umaproject:career");
        }
      }
      setPhase("intro");
    } catch {
      router.replace("/create");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const countdowns = countdownTimeouts.current;
    return () => {
      if (spinTimeout.current) clearTimeout(spinTimeout.current);
      if (resultTimeout.current) clearTimeout(resultTimeout.current);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      for (const t of countdowns) clearTimeout(t);
    };
  }, []);

  useEffect(() => {
    const prev = document.documentElement.style.colorScheme;
    document.documentElement.style.colorScheme = "light";
    return () => {
      document.documentElement.style.colorScheme = prev;
    };
  }, []);

  useEffect(() => {
    const update = () => setViewportH(window.innerHeight);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  useEffect(() => {
    if (phase !== "career" || !horse) return;
    window.localStorage.removeItem("umaproject:career");
    generateCareerCanvas().then((url) => setCareerPhotoUrl(url));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  useEffect(() => {
    if (phase === "loading" || phase === "career" || history.length === 0) return;
    window.localStorage.setItem(
      "umaproject:career",
      JSON.stringify({ raceIndex, history })
    );
  }, [history, raceIndex, phase]);

  if (!horse || phase === "loading") {
    return (
      <div className={`${display.variable} ${body.variable} ${mono.variable} font-body min-h-screen bg-[var(--bg,#F4EEE0)] text-[var(--text,#1B1712)] flex items-center justify-center`}>
        <p className="font-mono text-sm text-[var(--muted,#6C6355)]">{t.race.loading}</p>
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
    // spotlightRival: permite destacar um não-vencedor histórico (ex: Tamamo Cross no Arima
    // Kinen 1988) como o rival preferido da roleta, sem alterar o winner real da prova.
    const preferredRival =
      race.spotlightRival && field.some((f) => f.name === race.spotlightRival)
        ? race.spotlightRival
        : race.winner;
    const others = field.filter((f) => f.name !== preferredRival);
    // 65% de chance do rival em destaque ser o preferredRival;
    // 35% de chance de um azarão do hipódromo real ganhar o destaque.
    const isUpset = others.length > 0 && Math.random() > 0.65;
    const finalRival = isUpset ? others[Math.floor(Math.random() * others.length)].name : preferredRival;

    let step = 0;
    const totalSteps = 24;

    function tick() {
      setRouletteName(field[step % field.length].name);
      step++;
      if (step < totalSteps) {
        // acelera muito rápido no início e desacelera com efeito de "roleta parando"
        const t = step / totalSteps;
        const delay = 35 + Math.pow(t, 2.2) * 340;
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
    // 3-2-1-GO countdown antes de iniciar a corrida de verdade
    setPhase("countdown");
    setCountdownNum(3);
    for (const t of countdownTimeouts.current) clearTimeout(t);
    countdownTimeouts.current = [];
    const seq: [number, number | "GO"][] = [
      [750, 2],
      [1500, 1],
      [2250, "GO"],
      [3050, "__START__" as unknown as "GO"],
    ];
    for (const [delay, val] of seq) {
      const t = setTimeout(() => {
        if ((val as unknown as string) === "__START__") {
          setCountdownNum(null);
          actuallyStartRace();
        } else {
          setCountdownNum(val);
        }
      }, delay);
      countdownTimeouts.current.push(t);
    }
  }

  function actuallyStartRace() {
    if (!rival) return;
    if (!horse) return;
    const rivalName = rival;
    // Curva de força do jogador ao longo da carreira: começa competitivo
    // (pra Maiden não parecer impossível) e sobe mais devagar depois,
    // deixando as provas G1 tardias como o verdadeiro desafio.
    // A curva foi elevada pra o jogador realmente ter chance de brigar
    // até em hipódromos cheios (18-21 cavalos), sem virar passeio nas
    // provas pequenas.
    const winChance = Math.min(0.48 + raceIndex * 0.045, 0.75);

    const meters = extractMeters(race.place);
    const fieldSize = race.field.length + 1;

    // conta quantos cavalos de cada estilo estão correndo (jogador incluso)
    // pra calcular o bônus de ponta disputada / não disputada
    const styleCounts: Record<StyleKey, number> = { front: 0, pace: 0, late: 0, end: 0 };
    styleCounts[playerStyle]++;
    for (const f of race.field) styleCounts[f.style]++;

    // Peso base do rival e starHorses: acompanha a curva do jogador via
    // winChance, ficando em ~93% da força do player em toda a carreira.
    // Isso garante que o rival seja uma ameaça real e que starHorses (como
    // Oguri Cap na era Oguri Boom) sejam igualmente temíveis ao rival sorteado.
    const rivalBaseWeight = 1.8 + winChance * 4.5;

    const participants = [
      {
        id: "__PLAYER__",
        name: horse.name,
        isPlayer: true,
        isRival: false,
        style: playerStyle,
        weight: Math.max(0.2, 1.8 + winChance * 5.0 + styleWeightBonus(playerStyle, styleCounts, fieldSize, meters)),
      },
      ...race.field.map((f) => ({
        id: f.name,
        name: f.name,
        isPlayer: false,
        isRival: f.name === rivalName,
        style: f.style,
        weight: Math.max(
          0.2,
          // Rival e starHorses compartilham o mesmo peso base (rivalBaseWeight),
          // criando confrontos equilibrados entre player, rival e estrelas da era.
          // Campo normal mantém peso baixo para concentrar a tensão na briga principal.
          (f.name === rivalName || (race.starHorses?.includes(f.name) ?? false)
            ? rivalBaseWeight
            : 0.55 + Math.random() * 0.3) +
            styleWeightBonus(f.style, styleCounts, fieldSize, meters)
        ),
      })),
    ];

    const ranked = plackettLuceOrder(participants).map((p, i) => ({ ...p, finalRank: i + 1 }));

    entrantsRef.current = ranked.map((p) => {
      // Jitter maior = mais variação entre cavalos do mesmo estilo,
      // o que gera mais crossings visuais durante a corrida.
      const jitter = (Math.random() - 0.5) * 0.32;
      return {
        id: p.id,
        name: p.name,
        isPlayer: p.isPlayer,
        isRival: p.isRival,
        style: p.style,
        finalRank: p.finalRank,
        // Finais mais apertados: comprime a distância entre colocações
        // pra as ultrapassagens acontecerem perto do wire, como nas
        // corridas reais. Top 3 chegam dentro de ~2%, top 15 dentro de
        // ~12%, último dentro de ~16% — vs. os 40% do sistema antigo.
        finalProgress: 1 - Math.pow(Math.max(0, p.finalRank - 1), 0.9) * 0.010,
        curve: buildPaceCurve(p.style, jitter),
      };
    });

    setPhase("racing");
    setProgressMap({});
    setConfetti([]);
    setVictoryBurst(false);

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

        // Se o jogador venceu, dispara a chuva de confetes e o burst dourado
        if (playerEntry.finalRank === 1) {
          const pieces: ConfettiPiece[] = Array.from({ length: 80 }, (_, i) => ({
            id: i,
            left: Math.random() * 100,
            delay: Math.random() * 600,
            duration: 2400 + Math.random() * 1800,
            color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
            size: 6 + Math.random() * 8,
            rotate: Math.random() * 360,
          }));
          setConfetti(pieces);
          setVictoryBurst(true);
          setTimeout(() => setVictoryBurst(false), 950);
        }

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
        }, 700);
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
    setConfetti([]);
    setVictoryBurst(false);
    setCountdownNum(null);
    entrantsRef.current = [];
    setPhase("intro");
  }

  function resetCareer() {
    window.localStorage.removeItem("umaproject:horse");
    window.localStorage.removeItem("umaproject:career");
    router.push("/create");
  }

  function abandonCareer() {
    window.localStorage.removeItem("umaproject:horse");
    window.localStorage.removeItem("umaproject:career");
    router.push("/create");
  }

  function devSkipToCareer() {
    if (!horse) return;
    const pStyle = normalizeStyle(horse.style);
    // posições pré-definidas pra gerar uma carreira interessante (algumas vitórias, alguns sustos)
    const positions = [2, 1, 3, 1, 1, 4, 2, 1, 5];
    const mockHistory: RaceResult[] = calendar.map((r, i) => {
      const position = positions[i % positions.length];
      const allNames = [horse.name, ...r.field.map((f) => f.name)];
      // ordena os não-jogadores aleatoriamente e insere o jogador na posição correta
      const others = [...r.field].sort(() => Math.random() - 0.5);
      const standings: Standing[] = [];
      let rivalIdx = 0;
      for (let pos = 1; pos <= allNames.length; pos++) {
        if (pos === position) {
          standings.push({ name: horse.name, position: pos, isPlayer: true, style: pStyle });
        } else if (rivalIdx < others.length) {
          const f = others[rivalIdx++];
          standings.push({ name: f.name, position: pos, isPlayer: false, style: f.style });
        }
      }
      const rival = r.field[i % r.field.length].name;
      return { race: r.name, year: r.year, tag: r.tag, rival, position, fieldSize: allNames.length, standings };
    });
    setHistory(mockHistory);
    setRaceIndex(calendar.length - 1);
    setPhase("career");
  }

  async function generateCareerCanvas(): Promise<string> {
    if (!horse) return "";
    await document.fonts.ready;

    const _wins = history.filter((h) => h.position === 1).length;
    const _seconds = history.filter((h) => h.position === 2).length;
    const _thirds = history.filter((h) => h.position === 3).length;
    const _titles = history.filter((h) => h.position === 1);

    const W = 800;
    const pad = 40;
    const scale = 2; // retina

    const c = {
      bg: "#0A0C10",
      gold: "#FFC542",
      green: "#16C172",
      text: "#F3F6FA",
      muted: "#8890A0",
      boxBg: "rgba(255,255,255,0.04)",
      boxBorder: "rgba(255,255,255,0.09)",
      titleBoxBg: "rgba(255,197,66,0.06)",
      titleBoxBorder: "rgba(255,197,66,0.22)",
      badgeBg: "rgba(255,197,66,0.14)",
      badgeBorder: "rgba(255,197,66,0.4)",
      footerLine: "rgba(255,255,255,0.07)",
    };

    const fSans = "system-ui, -apple-system, 'Segoe UI', sans-serif";
    const fDisplay = "'Impact', 'Arial Black', 'Helvetica Neue', system-ui, sans-serif";
    const fMono = "'Menlo', 'Consolas', 'Courier New', monospace";

    // --- pré-medir títulos para calcular altura dinâmica da caixa ---
    const measureCanvas = document.createElement("canvas");
    const mctx = measureCanvas.getContext("2d")!;
    const titleBoxW = W - pad * 2;
    const titleBoxPad = 16;
    const titleContentW = titleBoxW - titleBoxPad * 2;
    const badgeH = 26;
    const badgeGap = 6;
    const badgePadX = 14;

    mctx.font = `600 12px ${fSans}`;
    let bx = 0;
    let rows = 1;
    for (const t of _titles) {
      const label = `🏆 ${t.race} ${t.year} · ${t.tag}`;
      const w = mctx.measureText(label).width + badgePadX * 2;
      if (bx + w > titleContentW && bx > 0) {
        rows++;
        bx = w + badgeGap;
      } else {
        bx += w + badgeGap;
      }
    }
    const titlesH =
      titleBoxPad +
      16 /* label */ +
      12 /* label→badges */ +
      (_titles.length > 0 ? rows * badgeH + (rows - 1) * badgeGap : 20) +
      titleBoxPad;

    // --- altura total dinâmica ---
    const HEADER_H = 30;
    const NAME_META_H = 14;
    const NAME_H = 48;
    const STATS_H = 82;
    const FOOTER_TEXT_H = 14;

    const H =
      pad + HEADER_H + 18 + 1 + 24 + NAME_META_H + 10 + NAME_H + 24 + STATS_H + 18 + titlesH + 20 + 1 + 15 + FOOTER_TEXT_H + pad;

    // --- canvas ---
    const canvas = document.createElement("canvas");
    canvas.width = W * scale;
    canvas.height = H * scale;
    const ctx = canvas.getContext("2d")!;
    ctx.scale(scale, scale);
    ctx.imageSmoothingEnabled = true;

    const roundRect = (x: number, y: number, w: number, h: number, r: number) => {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    };

    // fundo
    ctx.fillStyle = c.bg;
    ctx.fillRect(0, 0, W, H);

    // gradiente dourado no topo
    const g1 = ctx.createLinearGradient(0, 0, W, 140);
    g1.addColorStop(0, "rgba(255,197,66,0.10)");
    g1.addColorStop(1, "rgba(255,197,66,0)");
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, W, 140);

    // radial verde canto inferior direito
    const g2 = ctx.createRadialGradient(W, H, 0, W, H, 240);
    g2.addColorStop(0, "rgba(22,193,114,0.10)");
    g2.addColorStop(1, "rgba(22,193,114,0)");
    ctx.fillStyle = g2;
    ctx.fillRect(W - 300, H - 300, 300, 300);

    // borda dourada
    ctx.strokeStyle = c.gold;
    ctx.lineWidth = 2;
    roundRect(1, 1, W - 2, H - 2, 14);
    ctx.stroke();

    let y = pad;

    // === HEADER ===
    // logo box verde com 馬
    ctx.fillStyle = c.green;
    roundRect(pad, y, 30, 30, 6);
    ctx.fill();
    ctx.fillStyle = c.bg;
    ctx.font = `bold 17px ${fSans}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("馬", pad + 15, y + 15);

    // UMAPROJECT
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.font = `700 16px ${fSans}`;
    const umaX = pad + 40;
    const umaMidY = y + 15;
    ctx.fillStyle = c.text;
    ctx.fillText("UMA", umaX, umaMidY);
    const umaW = ctx.measureText("UMA").width;
    ctx.fillStyle = c.green;
    ctx.fillText("PROJECT", umaX + umaW, umaMidY);

    // Certificado de Carreira (direita)
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    ctx.font = `10px ${fMono}`;
    ctx.fillStyle = c.muted;
    ctx.fillText(t.photo.certificate, W - pad, umaMidY);

    y += HEADER_H + 18;

    // === LINHA DOURADA ===
    const dg = ctx.createLinearGradient(pad, 0, W - pad, 0);
    dg.addColorStop(0, c.gold);
    dg.addColorStop(1, "rgba(255,197,66,0.2)");
    ctx.strokeStyle = dg;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pad, y);
    ctx.lineTo(W - pad, y);
    ctx.stroke();

    y += 24;

    // === SEXO · ERA ===
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.font = `10px ${fMono}`;
    ctx.fillStyle = c.muted;
    const sexLabel = horse.sex === "female" ? t.common.female : t.common.male;
    ctx.fillText(`${sexLabel} · ${horse.eraName}`.toUpperCase(), pad, y);
    y += NAME_META_H + 10;

    // === NOME DO CAVALO ===
    let nameFontSize = 44;
    let nameFont = `900 ${nameFontSize}px ${fDisplay}`;
    ctx.font = nameFont;
    const maxNameW = W - pad * 2;
    while (ctx.measureText(horse.name.toUpperCase()).width > maxNameW && nameFontSize > 22) {
      nameFontSize -= 2;
      nameFont = `900 ${nameFontSize}px ${fDisplay}`;
      ctx.font = nameFont;
    }
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillStyle = c.text;
    ctx.fillText(horse.name.toUpperCase(), pad, y + NAME_H / 2);
    y += NAME_H + 24;

    // === STATS GRID ===
    const stats = [
      { label: t.photo.races, value: history.length.toString(), color: c.text },
      { label: t.photo.wins, value: _wins.toString(), color: c.gold },
      { label: t.photo.seconds, value: _seconds.toString(), color: c.text },
      { label: t.photo.thirds, value: _thirds.toString(), color: c.text },
    ];
    const gap = 8;
    const bw = (W - pad * 2 - gap * 3) / 4;

    stats.forEach((s, i) => {
      const x = pad + i * (bw + gap);
      ctx.fillStyle = c.boxBg;
      roundRect(x, y, bw, STATS_H, 8);
      ctx.fill();
      ctx.strokeStyle = c.boxBorder;
      ctx.lineWidth = 1;
      roundRect(x, y, bw, STATS_H, 8);
      ctx.stroke();

      const cx = x + bw / 2;
      // valor (centralizado, ligeiramente acima do centro)
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `900 32px ${fDisplay}`;
      ctx.fillStyle = s.color;
      ctx.fillText(s.value, cx, y + STATS_H / 2 - 10);

      // label (centralizado, abaixo do valor)
      ctx.font = `9px ${fMono}`;
      ctx.fillStyle = c.muted;
      ctx.fillText(s.label, cx, y + STATS_H / 2 + 22);
    });

    y += STATS_H + 18;

    // === TÍTULOS ===
    const titleY = y;
    ctx.fillStyle = c.titleBoxBg;
    roundRect(pad, titleY, titleBoxW, titlesH, 8);
    ctx.fill();
    ctx.strokeStyle = c.titleBoxBorder;
    ctx.lineWidth = 1;
    roundRect(pad, titleY, titleBoxW, titlesH, 8);
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.font = `9px ${fMono}`;
    ctx.fillStyle = c.muted;
    ctx.fillText(t.photo.titles, pad + titleBoxPad, titleY + titleBoxPad);

    const badgeStartX = pad + titleBoxPad;
    const badgeStartY = titleY + titleBoxPad + 16 + 12;
    let bxx = badgeStartX;
    let byy = badgeStartY;
    if (_titles.length > 0) {
      _titles.forEach((t) => {
        const label = `🏆 ${t.race} ${t.year} · ${t.tag}`;
        ctx.font = `600 12px ${fSans}`;
        const w = ctx.measureText(label).width + badgePadX * 2;
        if (bxx + w > pad + titleBoxW - titleBoxPad && bxx > badgeStartX) {
          bxx = badgeStartX;
          byy += badgeH + badgeGap;
        }
        ctx.fillStyle = c.badgeBg;
        roundRect(bxx, byy, w, badgeH, badgeH / 2);
        ctx.fill();
        ctx.strokeStyle = c.badgeBorder;
        ctx.lineWidth = 1;
        roundRect(bxx, byy, w, badgeH, badgeH / 2);
        ctx.stroke();

        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.font = `600 12px ${fSans}`;
        ctx.fillStyle = c.gold;
        ctx.fillText(label, bxx + badgePadX, byy + badgeH / 2);

        bxx += w + badgeGap;
      });
    } else {
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.font = `italic 12px ${fSans}`;
      ctx.fillStyle = c.muted;
      ctx.fillText(t.photo.noTitles, badgeStartX, byy + 10);
    }

    y += titlesH + 20;

    // === RODAPÉ ===
    ctx.strokeStyle = c.footerLine;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pad, y);
    ctx.lineTo(W - pad, y);
    ctx.stroke();
    y += 15;

    ctx.textBaseline = "middle";
    ctx.font = `10px ${fMono}`;
    ctx.fillStyle = c.muted;
    ctx.textAlign = "left";
    ctx.fillText(t.photo.footerLeft, pad, y + FOOTER_TEXT_H / 2);
    ctx.textAlign = "right";
    ctx.fillText(t.photo.footerRight, W - pad, y + FOOTER_TEXT_H / 2);

    return canvas.toDataURL("image/jpeg", 0.95);
  }

  function downloadCareerPhoto() {
    if (!careerPhotoUrl || !horse) return;
    const link = document.createElement("a");
    link.download = `${horse.name.replace(/\s+/g, "-").toLowerCase()}-umaproject.jpg`;
    link.href = careerPhotoUrl;
    link.click();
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

  const headToHead = new Map<string, { faced: number; wins: number; draws: number }>();

  for (const h of history) {
    const cur = headToHead.get(h.rival) ?? { faced: 0, wins: 0, draws: 0 };

    cur.faced += 1;

    const rivalStanding = h.standings.find((s) => s.name === h.rival);
    const playerWon = h.position === 1;
    const rivalWon = rivalStanding?.position === 1;

    if (playerWon) {
      cur.wins += 1;
    } else if (!rivalWon) {
      // nenhum dos dois venceu a corrida — empate no confronto direto
      cur.draws += 1;
    }
    // rivalWon && !playerWon → derrota (não precisa contar, é faced - wins - draws)

    headToHead.set(h.rival, cur);
  }

  const headToHeadSorted = Array.from(headToHead.entries()).sort((a, b) => b[1].faced - a[1].faced);



  function CalendarSidebar() {
    const completed = Math.min(history.length, calendar.length);
    const totalPct = Math.round((completed / calendar.length) * 100);
    return (
      <aside className="rounded-sm border border-[var(--line)] bg-[var(--bg-alt)] p-6 h-fit lg:sticky lg:top-6 shadow-[0_2px_10px_rgba(27,23,18,0.05)]">
        <div className="flex items-center justify-between mb-2">
          <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-[var(--muted)]">
            {t.race.calendarSidebar}
          </p>
          <span className="font-mono text-[10px] tabular-nums text-[var(--muted)]">
            {completed}/{calendar.length}
          </span>
        </div>
        {/* barra de progresso da carreira */}
        <div className="h-1 rounded-full bg-[var(--bg)] border border-[var(--line)] overflow-hidden mb-5">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[var(--green)] to-[var(--gold)] transition-all duration-500"
            style={{ width: `${totalPct}%` }}
          />
        </div>
        <div className="relative space-y-1.5">
          {/* trilha vertical do timeline */}
          <div className="absolute left-3 top-2 bottom-2 w-px bg-[var(--line)] pointer-events-none" />
          {calendar.map((r, i) => {
            const isPast = i < history.length;
            const isCurrent = !isPast && i === raceIndex && phase !== "career";
            const result = isPast ? history[i] : undefined;
            const isWin = result?.position === 1;
            return (
              <div
                key={`${r.name}-${r.year}`}
                className={`relative flex items-center justify-between rounded-sm border pl-8 pr-3 py-2.5 text-sm transition-all ${
                  isCurrent
                    ? "border-[var(--green)] bg-[var(--green)]/[0.08] shadow-[0_0_0_1px_rgba(15,138,74,0.25)]"
                    : isPast
                    ? isWin
                      ? "border-[var(--gold)]/40 bg-[var(--gold)]/[0.05]"
                      : "border-[var(--line)] bg-[var(--bg)]"
                    : "border-[var(--line)] opacity-50"
                }`}
              >
                {/* bolinha do timeline */}
                <span
                  className={`absolute left-[7px] top-1/2 -translate-y-1/2 h-2.5 w-2.5 rounded-full border-2 z-10 ${
                    isCurrent
                      ? "bg-[var(--green)] border-[var(--green)] ring-2 ring-[var(--green)]/25"
                      : isPast
                      ? isWin
                        ? "bg-[var(--gold)] border-[var(--gold)]"
                        : "bg-[var(--muted)] border-[var(--muted)]"
                      : "bg-[var(--bg-alt)] border-[var(--line-strong)]"
                  }`}
                />
                {isCurrent && (
                  <span className="absolute left-[7px] top-1/2 -translate-y-1/2 h-2.5 w-2.5 rounded-full bg-[var(--green)] animate-ping opacity-60" />
                )}
                <div className="min-w-0">
                  <p
                    className={`font-display uppercase tracking-wide truncate text-base ${
                      isCurrent ? "text-[var(--green)]" : isWin ? "text-[var(--gold)]" : "text-[var(--text)]"
                    }`}
                  >
                    {r.name}
                  </p>
                  <p className="font-mono text-[10px] uppercase tracking-[0.15em] text-[var(--muted)] mt-0.5">
                    {r.tag} · {r.year}
                  </p>
                </div>
                {result && (
                  <span
                    className={`shrink-0 ml-2 font-mono text-xs font-bold tabular-nums ${
                      isWin ? "text-[var(--gold)]" : "text-[var(--muted)]"
                    }`}
                  >
                    {isWin ? "🏆" : `${result.position}º`}
                  </span>
                )}
                {isCurrent && (
                  <span className="shrink-0 ml-2 font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--green)] font-bold">{t.race.now}</span>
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
    const isRacing = phase === "racing";
    const meters = extractMeters(race.place);
    const count = liveOrder.length || 1;

    // Row height se ajusta ao tamanho do hipódromo pra que tudo caiba na
    // viewport sem scroll. Corridas pequenas (4-6 cavalos) ficam com
    // lanes bem generosas; corridas cheias (18-21 cavalos) usam lanes
    // finas e um layout de linha única.
    const trackBudget = Math.min(TRACK_MAX_PX, viewportH * TRACK_MAX_VH);
    const rowH = Math.max(
      ROW_H_MIN,
      Math.min(ROW_H_MAX, Math.floor(trackBudget / count))
    );
    const compact = rowH < 46;
    const ultraCompact = rowH < 34;

    return (
      <div
        className="relative overflow-hidden rounded-lg border border-[var(--line)] bg-[var(--bg)]/40"
        style={{ height: count * rowH + 4, ["--row-h" as string]: `${rowH}px` }}
      >
        {/* divisores horizontais de lanes (visível sempre pra dar textura de pista) */}
        <div className="absolute inset-0 race-lane-dividers pointer-events-none" />
        {/* marcadores verticais de 25/50/75% da pista */}
        <div className="absolute inset-0 race-distance-marks pointer-events-none opacity-70" />
        {/* fundo animado de pista */}
        {isRacing && (
          <>
            <div className="absolute inset-0 race-track-bg opacity-60 pointer-events-none" />
            <div className="absolute inset-0 race-track-tartan pointer-events-none" />
            <div className="race-scanline" style={{ top: "10%" }} />
          </>
        )}

        {/* linha de chegada — bandeirinha xadrez com mastros verdes topo/base
            z-10 para ficar POR CIMA da barra colorida e da lane (que renderizam
            depois no DOM mas ficam no z-auto). Emojis dos cavalos usam z-20
            e ficam por cima da bandeira. */}
        <div
          className={`absolute pointer-events-none z-10 transition-opacity duration-700 ${
            isRacing ? "race-finish-line-blink" : ""
          }`}
          style={{ right: 12, top: 4, bottom: 4, width: 20, opacity: phase === "result" ? 0.35 : 1 }}
        >
          <div className="absolute -top-1 left-0 right-0 h-1.5 rounded-t bg-[var(--green)] shadow-[0_1px_4px_rgba(15,138,74,0.55)]" />
          <div className="absolute -bottom-1 left-0 right-0 h-1.5 rounded-b bg-[var(--green)] shadow-[0_-1px_4px_rgba(15,138,74,0.55)]" />
          <div className="absolute inset-y-0 left-0 right-0 race-finish-line-pattern rounded-[2px] shadow-[0_0_0_1px_rgba(27,23,18,0.15)]" />
        </div>

        {liveOrder.map((e, idx) => {
          const progress = progressMap[e.id] ?? 0;
          const pct = Math.max(4, progress * 100);
          const rowColor = e.isPlayer
            ? "border-[var(--green)] bg-[var(--green)]/[0.06]"
            : e.isRival
            ? "border-[var(--gold)]/60 bg-[var(--gold)]/[0.05]"
            : "border-[var(--line)] bg-[var(--bg-alt)]";
          const barGradient = e.isPlayer
            ? "linear-gradient(90deg, #0a6335, #0F8A4A 55%, #34C97A)"
            : e.isRival
            ? "linear-gradient(90deg, #7A5606, #B8830F 55%, #E0A82D)"
            : "linear-gradient(90deg, rgba(27,23,18,0.35), rgba(27,23,18,0.6))";
          const glowClass = e.isPlayer
            ? "race-lane-glow-player"
            : e.isRival
            ? "race-lane-glow-rival"
            : "";
          const nameColor = e.isPlayer
            ? "text-[var(--green)]"
            : e.isRival
            ? "text-[var(--gold)]"
            : "text-[var(--text)]";
          const emoji = e.isPlayer ? "🏇" : e.isRival ? "🐎" : "🐴";
          const posClass =
            idx === 0
              ? "border-[var(--gold)] text-[var(--gold)]"
              : idx === 1
              ? "border-[var(--line-strong)] text-[var(--text)]"
              : "border-[var(--line)] text-[var(--muted)]";

          if (compact) {
            // Lane compacta de linha única: [pos] [nome] [barra + runner]
            // Ideal pra corridas com 12+ cavalos, cabe tudo na tela.
            const barH = ultraCompact ? 4 : 6;
            const emojiSize = ultraCompact ? "text-sm" : "text-base";
            const nameSize = ultraCompact ? "text-[9px]" : "text-[10px] sm:text-[11px]";
            const nameW = ultraCompact ? "w-16 sm:w-24" : "w-20 sm:w-28";
            return (
              <div
                key={e.id}
                className={`absolute left-0 right-0 rounded-md border px-2 flex items-center gap-2 transition-[top] duration-300 ease-out ${rowColor}`}
                style={{ top: `${idx * rowH}px`, height: rowH - 3 }}
              >
                <span
                  className={`inline-flex items-center justify-center rounded font-mono text-[9px] shrink-0 border w-5 h-4 ${posClass}`}
                >
                  {idx + 1}
                </span>
                <span
                  className={`font-semibold uppercase truncate tracking-wide shrink-0 ${nameW} ${nameSize} ${nameColor}`}
                >
                  {e.name}
                </span>
                <div
                  className="relative flex-1 rounded-full bg-[var(--bg)] border border-[var(--line)] overflow-visible"
                  style={{ height: barH }}
                >
                  <div
                    className={`absolute inset-y-0 left-0 rounded-full overflow-hidden ${glowClass}`}
                    style={{
                      width: `${pct}%`,
                      transition: "width 100ms linear",
                      background: barGradient,
                    }}
                  >
                    {isRacing && <div className="absolute inset-0 race-shimmer-bar" />}
                  </div>
                  <div
                    className="absolute top-1/2 z-20"
                    style={{
                      left: `min(${pct}%, calc(100% - 16px))`,
                      transition: "left 100ms linear",
                      transform: "translate(-50%, -50%)",
                    }}
                  >
                    <div
                      className={`${emojiSize} select-none leading-none ${
                        isRacing ? "race-horse-runner" : ""
                      }`}
                      style={{
                        filter: e.isPlayer
                          ? "drop-shadow(0 0 5px rgba(15,138,74,0.6))"
                          : e.isRival
                          ? "drop-shadow(0 0 5px rgba(184,131,15,0.6))"
                          : "drop-shadow(0 1px 2px rgba(27,23,18,0.35))",
                      }}
                    >
                      {emoji}
                    </div>
                  </div>
                </div>
                {!isRacing && phase === "result" && e.isPlayer && (
                  <span className="font-mono text-[9px] text-[var(--green)] shrink-0">
                    {t.race.you}
                  </span>
                )}
              </div>
            );
          }

          // Lane completa (duas linhas): usada quando o hipódromo é pequeno
          // o suficiente pra dar espaço vertical decente por concorrente.
          return (
            <div
              key={e.id}
              className={`absolute left-0 right-0 rounded-lg border px-3 sm:px-4 py-2 sm:py-2.5 transition-[top] duration-300 ease-out ${rowColor}`}
              style={{ top: `${idx * rowH}px`, height: rowH - 6 }}
            >
              <div className="flex items-center gap-2 text-xs sm:text-sm mb-1.5 min-w-0">
                <span
                  className={`inline-flex items-center justify-center rounded-md font-mono text-[10px] sm:text-xs text-[var(--text)] w-6 h-5 shrink-0 border ${posClass}`}
                >
                  {idx + 1}º
                </span>
                <span
                  className={`font-semibold uppercase truncate min-w-0 tracking-wide ${nameColor}`}
                >
                  {e.name}
                </span>
                {isRacing && (
                  <span className="font-mono text-[9px] sm:text-[10px] text-[var(--muted)] shrink-0 ml-auto tabular-nums">
                    {Math.round(progress * meters).toLocaleString(locale)}m
                  </span>
                )}
                {!isRacing && phase === "result" && e.isPlayer && (
                  <span className="font-mono text-[9px] sm:text-[10px] text-[var(--green)] shrink-0 ml-auto">
                    {t.race.you}
                  </span>
                )}
              </div>

              {/* pista/lane com barra de progresso + emoji correndo na ponta */}
              <div className="relative h-3.5 rounded-full bg-[var(--bg)] overflow-visible ml-8 border border-[var(--line)]">
                {/* barra colorida — vai até 100%; a bandeira xadrez fica por cima com z-10 */}
                <div
                  className={`absolute inset-y-0 left-0 rounded-full overflow-hidden ${glowClass}`}
                  style={{
                    width: `${pct}%`,
                    transition: "width 100ms linear",
                    background: barGradient,
                  }}
                >
                  {isRacing && <div className="absolute inset-0 race-shimmer-bar" />}
                </div>

                {/* rastro / trail atrás do runner */}
                {isRacing && progress > 0.02 && (
                  <div
                    className="absolute inset-y-0 pointer-events-none"
                    style={{
                      left: `${Math.max(0, pct - 12)}%`,
                      width: "12%",
                      background: `linear-gradient(90deg, transparent, ${
                        e.isPlayer
                          ? "rgba(52,201,122,0.5)"
                          : e.isRival
                          ? "rgba(224,168,45,0.5)"
                          : "rgba(27,23,18,0.25)"
                      })`,
                      filter: "blur(3px)",
                    }}
                  />
                )}

                {/* runner (emoji do cavalo) — z-20 pra ficar por cima da bandeira (z-10) */}
                <div
                  className="absolute top-1/2 z-20"
                  style={{
                    left: `min(${pct}%, calc(100% - 16px))`,
                    transition: "left 100ms linear",
                    transform: "translate(-50%, -50%)",
                  }}
                >
                  <div
                    className={`text-lg sm:text-xl select-none ${
                      isRacing ? "race-horse-runner" : ""
                    }`}
                    style={{
                      filter: e.isPlayer
                        ? "drop-shadow(0 0 6px rgba(15,138,74,0.6))"
                        : e.isRival
                        ? "drop-shadow(0 0 6px rgba(184,131,15,0.6))"
                        : "drop-shadow(0 1px 3px rgba(27,23,18,0.35))",
                    }}
                  >
                    {emoji}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  function CountdownOverlay() {
    if (phase !== "countdown" || countdownNum == null) return null;
    const isGo = countdownNum === "GO";
    return (
      <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-[var(--text)]/55 backdrop-blur-sm">
        <div className="relative">
          <div
            key={String(countdownNum)}
            className={
              isGo
                ? "race-countdown-go font-display text-[9rem] sm:text-[13rem] leading-none tracking-wider text-[var(--green)]"
                : "race-countdown-num font-display text-[10rem] sm:text-[15rem] leading-none tracking-wider text-white"
            }
            style={{
              textShadow: isGo
                ? "0 0 40px rgba(15,138,74,0.95), 0 0 80px rgba(15,138,74,0.55)"
                : "0 0 30px rgba(184,131,15,0.9), 0 0 60px rgba(184,131,15,0.5)",
              WebkitTextStroke: isGo ? "3px rgba(15,138,74,0.5)" : "2px rgba(184,131,15,0.55)",
            }}
          >
            {countdownNum}
          </div>
          {isGo && (
            <div
              className="absolute inset-0 rounded-full race-victory-burst"
              style={{
                background:
                  "radial-gradient(circle, rgba(15,138,74,0.55), transparent 60%)",
                width: "40vmin",
                height: "40vmin",
                left: "50%",
                top: "50%",
                transform: "translate(-50%, -50%)",
              }}
            />
          )}
        </div>
      </div>
    );
  }

  function ConfettiLayer() {
    if (!confetti.length) return null;
    return (
      <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
        {confetti.map((p) => (
          <span
            key={p.id}
            className="race-confetti"
            style={{
              left: `${p.left}%`,
              width: p.size,
              height: p.size * 1.4,
              backgroundColor: p.color,
              animationDuration: `${p.duration}ms`,
              animationDelay: `${p.delay}ms`,
              transform: `rotate(${p.rotate}deg)`,
              boxShadow: `0 0 10px ${p.color}`,
            }}
          />
        ))}
        {victoryBurst && (
          <div
            className="race-victory-burst"
            style={{
              width: 80,
              height: 80,
              left: "calc(50% - 40px)",
              top: "calc(45% - 40px)",
              background:
                "radial-gradient(circle, rgba(255,197,66,0.85), rgba(22,193,114,0.35) 40%, transparent 70%)",
            }}
          />
        )}
      </div>
    );
  }

  return (
    <div
      className={`${display.variable} ${body.variable} ${mono.variable} font-body min-h-screen bg-[var(--bg)] text-[var(--text)]`}
      style={
        {
          colorScheme: "light",
          "--bg": "#F4EEE0",
          "--bg-alt": "#FFFFFF",
          "--green": "#0F8A4A",
          "--gold": "#B8830F",
          "--crimson": "#B23A3A",
          "--blue": "#2A6FB0",
          "--text": "#1B1712",
          "--muted": "#6C6355",
          "--line": "rgba(27,23,18,0.10)",
          "--line-strong": "rgba(27,23,18,0.22)",
        } as React.CSSProperties
      }
    >
      {/* OVERLAYS globais */}
      <CountdownOverlay />
      <ConfettiLayer />

      {/* NAV */}
      <header className="relative z-50 w-full bg-[var(--bg)]/80 backdrop-blur border-b border-[var(--line)]">
        <nav className="mx-auto max-w-5xl flex flex-wrap items-center gap-x-4 gap-y-2 px-4 sm:px-6 py-4 sm:py-5">
          <Link href="/" aria-label="UmaProject" className="shrink-0">
            <span className="font-display text-xl sm:text-2xl tracking-[0.02em] leading-none text-[var(--text)]">
              UMAPROJECT
            </span>
          </Link>
          {phase !== "career" && (
            <span className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.2em] text-[var(--muted)] ml-2 sm:ml-4">
              {format(t.race.raceProgress, {
                i: raceIndex + 1,
                n: calendar.length,
                era: horse.eraName,
              })}
            </span>
          )}
          <div className="flex items-center gap-3 sm:gap-4 ml-auto">
            <LanguageSwitcher />
            {phase !== "career" && (
              <button
                type="button"
                onClick={() => setShowAbandonConfirm(true)}
                className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.18em] text-[var(--crimson)]/70 hover:text-[var(--crimson)] transition-colors cursor-pointer"
              >
                {t.race.abandonCareer}
              </button>
            )}
          </div>
        </nav>
      </header>

      {process.env.NODE_ENV === "development" && phase !== "career" && (
        <button
          type="button"
          onClick={devSkipToCareer}
          className="fixed bottom-4 right-4 z-[9999] rounded-sm border border-orange-500 bg-orange-500/10 px-3 py-1.5 font-mono text-[11px] text-orange-700 hover:bg-orange-500/20 transition cursor-pointer"
        >
          {t.race.devSkip}
        </button>
      )}

      <main className="mx-auto max-w-5xl px-4 sm:px-6 py-8 sm:py-14">
        {phase !== "career" && (
          <div className="grid lg:grid-cols-[1fr_300px] gap-8 items-start">
            <div>
              <div key={`hero-${race.name}-${race.year}`} className="race-hero-in">
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="relative inline-flex items-center rounded-sm bg-[var(--gold)] px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.28em] text-white overflow-hidden race-tag-shine">
                    {race.tag}
                  </span>
                  <span className="font-mono text-[11px] uppercase tracking-[0.28em] text-[var(--muted)]">
                    {race.year}
                  </span>
                </div>
                <h1 className="font-display text-4xl sm:text-5xl md:text-6xl tracking-wide uppercase mt-3 leading-[0.95]">
                  {race.name}
                </h1>
                <div className="mt-3 h-[3px] w-24 bg-gradient-to-r from-[var(--green)] via-[var(--gold)] to-transparent race-title-underline" />
                <p className="mt-3 font-mono text-xs uppercase tracking-[0.15em] text-[var(--muted)]">{race.place}</p>
              </div>

              {/* INTRO */}
              {phase === "intro" && (
                <div className="mt-10 rounded-sm border border-[var(--line)] bg-[var(--bg-alt)] p-6 sm:p-8 relative overflow-hidden">
                  {/* faixa decorativa lateral */}
                  <div className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-[var(--green)] via-[var(--gold)] to-[var(--crimson)]" />
                  <p className="text-[var(--muted)] leading-relaxed">
                    {t.race.intro}
                  </p>
                  <div className="mt-6 flex items-center gap-2 mb-3">
                    <span className="h-px flex-1 bg-[var(--line)]" />
                    <span className="font-mono text-[9px] uppercase tracking-[0.3em] text-[var(--muted)] tabular-nums">
                      {race.field.length}×🐎
                    </span>
                    <span className="h-px flex-1 bg-[var(--line)]" />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {race.field.map((f, i) => (
                      <span
                        key={f.name}
                        className="rounded-sm border border-[var(--line)] bg-[var(--bg)] px-3 py-1.5 text-sm text-[var(--text)] uppercase hover:border-[var(--gold)]/50 hover:bg-[var(--gold)]/[0.04] transition-colors"
                        style={{ animationDelay: `${i * 40}ms` }}
                      >
                        {f.name}
                      </span>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={startRoulette}
                    className="mt-8 group relative rounded-sm bg-[var(--green)] text-white px-8 py-3.5 font-display text-lg tracking-wide uppercase cursor-pointer hover:brightness-110 transition-all hover:shadow-[0_6px_20px_rgba(15,138,74,0.35)] hover:-translate-y-0.5"
                  >
                    <span className="relative z-10 flex items-center gap-2">
                      {t.race.drawRival}
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="transition-transform group-hover:translate-x-1">
                        <line x1="5" y1="12" x2="19" y2="12" />
                        <polyline points="12 5 19 12 12 19" />
                      </svg>
                    </span>
                  </button>
                </div>
              )}

              {/* ROLETA */}
              {phase === "roulette" && (
                <div className="mt-10 rounded-sm border border-[var(--gold)]/40 bg-[var(--bg-alt)] p-6 sm:p-10 text-center relative overflow-hidden">
                  {/* fundo pulsando radial */}
                  <div
                    className="absolute inset-0 pointer-events-none opacity-50"
                    style={{
                      background:
                        "radial-gradient(circle at 50% 40%, rgba(184,131,15,0.14), transparent 55%)",
                      animation: rouletteSettled
                        ? "none"
                        : "race-pulse-gold 1.2s ease-in-out infinite",
                    }}
                  />

                  <p className="relative font-mono text-[11px] uppercase tracking-[0.28em] text-[var(--muted)] mb-6 flex items-center justify-center gap-2">
                    {!rouletteSettled && (
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--gold)] opacity-75" />
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-[var(--gold)]" />
                      </span>
                    )}
                    {rouletteSettled ? t.race.rouletteRevealed : t.race.rouletteDrawing}
                  </p>

                  <div
                    className={`relative mx-auto max-w-md rounded-sm border-2 px-4 py-8 font-display tracking-wider uppercase transition-all duration-300 ${
                      rouletteName.length > 16
                        ? "text-lg sm:text-xl md:text-2xl"
                        : rouletteName.length > 11
                        ? "text-xl sm:text-2xl md:text-3xl"
                        : "text-2xl sm:text-3xl md:text-4xl"
                    } ${
                      rouletteSettled
                        ? "border-[var(--gold)] bg-[var(--gold)]/10 text-[var(--gold)] scale-105"
                        : "border-[var(--line-strong)] bg-[var(--bg)] text-[var(--text)]"
                    }`}
                    style={{
                      textShadow: rouletteSettled
                        ? "0 0 20px rgba(184,131,15,0.35)"
                        : "none",
                    }}
                  >
                    {rouletteSettled && (
                      <div className="absolute -inset-px rounded-sm pointer-events-none">
                        <div className="absolute inset-0 rounded-sm border border-[var(--gold)]/60 animate-pulse" />
                      </div>
                    )}
                    <span className="relative">{rouletteName || "..."}</span>
                  </div>

                  {rouletteSettled && (
                    <div className="relative">
                      <p className="mt-6 text-sm text-[var(--muted)] leading-relaxed">
                        {t.race.yourRivalBefore}
                        <span className="text-[var(--gold)] font-bold uppercase">{rival}</span>
                        {t.race.yourRivalAfter}
                      </p>
                      <button
                        type="button"
                        onClick={startRace}
                        className="mt-8 rounded-sm bg-[var(--green)] text-white px-10 py-4 font-display text-lg tracking-wider uppercase cursor-pointer hover:brightness-110 hover:scale-105 transition-all"
                      >
                        {t.race.goRace}
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* CORRIDA / RESULTADO */}
              {(phase === "countdown" || phase === "racing" || phase === "result") && (
                <div
                  className={`mt-10 rounded-sm border p-6 sm:p-8 relative overflow-hidden ${
                    phase === "result" && playerLiveRank === 1
                      ? "border-[var(--gold)] bg-[var(--gold)]/[0.04]"
                      : "border-[var(--line)] bg-[var(--bg-alt)]"
                  }`}
                >
                  {/* HUD do topo durante a corrida */}
                  {phase === "racing" && (
                    <div className="flex items-center justify-between mb-4 gap-3">
                      <div className="flex items-center gap-3">
                        <span className="inline-flex items-center gap-2 rounded-sm border border-[var(--crimson)]/40 bg-[var(--crimson)]/10 px-2.5 py-1">
                          <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--crimson)] opacity-75" />
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-[var(--crimson)]" />
                          </span>
                          <span className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.28em] text-[var(--crimson)] font-bold">
                            {t.race.live}
                          </span>
                        </span>
                        <span className="hidden sm:inline font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--muted)] tabular-nums">
                          {race.place}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.22em] text-[var(--muted)]">
                          {t.race.you}
                        </span>
                        <span
                          key={`rank-${playerLiveRank}`}
                          className={`race-rank-pop inline-flex items-baseline gap-1 rounded-sm border px-3 py-1 font-display text-2xl sm:text-3xl tracking-wider tabular-nums shadow-sm ${
                            playerLiveRank === 1
                              ? "border-[var(--gold)] bg-[var(--gold)]/10 text-[var(--gold)]"
                              : playerLiveRank <= 3
                              ? "border-[var(--green)]/60 bg-[var(--green)]/10 text-[var(--green)]"
                              : "border-[var(--line-strong)] bg-[var(--bg)] text-[var(--text)]"
                          }`}
                        >
                          {playerLiveRank}º
                        </span>
                      </div>
                    </div>
                  )}

                  <Leaderboard />

                  {phase === "result" && (
                    <div className="mt-8 border-t border-[var(--line)] pt-6 relative">
                      {playerLiveRank === 1 ? (
                        <>
                          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-[var(--gold)]">
                            {t.race.result.firstEyebrow}
                          </p>
                          <p className="font-display text-3xl sm:text-5xl tracking-wide uppercase mt-1 text-[var(--gold)]">
                            {horse.name} 🏆
                          </p>
                          <p className="mt-3 text-[var(--muted)] leading-relaxed">
                            {t.race.result.firstBefore}
                            <span className="text-[var(--gold)]">{race.name}</span>
                            {t.race.result.firstAfter}
                          </p>
                        </>
                      ) : playerLiveRank === 2 ? (
                        <>
                          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-[var(--text)]">
                            {t.race.result.secondEyebrow}
                          </p>
                          <p className="font-display text-2xl sm:text-4xl tracking-wide uppercase mt-1 text-[var(--text)]">
                            {format(t.race.result.secondMessage, { name: horse.name })}
                          </p>
                        </>
                      ) : playerLiveRank === 3 ? (
                        <>
                          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-[var(--text)]">
                            {t.race.result.thirdEyebrow}
                          </p>
                          <p className="font-display text-2xl sm:text-4xl tracking-wide uppercase mt-1 text-[var(--text)]">
                            {format(t.race.result.thirdMessage, { name: horse.name })}
                          </p>
                        </>
                      ) : (
                        <>
                          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-[var(--muted)]">
                            {t.race.result.otherEyebrow}
                          </p>
                          <p className="font-display text-2xl sm:text-4xl tracking-wide uppercase mt-1 text-[var(--text)]">
                            {format(t.race.result.otherMessage, { name: horse.name, pos: playerLiveRank })}
                          </p>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={nextRace}
                        className={`mt-8 rounded-sm px-8 py-3.5 font-display text-lg tracking-wide uppercase cursor-pointer transition text-white ${
                          playerLiveRank === 1
                            ? "bg-[var(--gold)] hover:brightness-110"
                            : "bg-[var(--green)] hover:brightness-110"
                        }`}
                      >
                        {isLastRace ? t.race.seeCareer : t.race.nextRace}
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
              <span className="font-mono text-[11px] uppercase tracking-[0.28em] text-[var(--green)]">
                {t.career.eyebrow}
              </span>
              <h1 className="font-display text-4xl sm:text-5xl md:text-6xl tracking-wide uppercase mt-3 leading-[0.95]">
                {horse.name}
              </h1>
              <p className="mt-3 font-mono text-xs uppercase tracking-[0.15em] text-[var(--muted)]">
                {horse.sex === "female" ? t.common.female : t.common.male} · {horse.eraName}
              </p>

              <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-px bg-[var(--line)] border border-[var(--line)]">
                <div className="bg-[var(--bg-alt)] p-5 text-center">
                  <p className="font-display text-4xl text-[var(--green)] tabular-nums">{history.length}</p>
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--muted)] mt-2">{t.career.races}</p>
                </div>
                <div className="bg-[var(--bg-alt)] p-5 text-center">
                  <p className="font-display text-4xl text-[var(--gold)] tabular-nums">{wins}</p>
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--muted)] mt-2">{t.career.wins}</p>
                </div>
                <div className="bg-[var(--bg-alt)] p-5 text-center">
                  <p className="font-display text-4xl text-[var(--text)] tabular-nums">{seconds}</p>
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--muted)] mt-2">{t.career.seconds}</p>
                </div>
                <div className="bg-[var(--bg-alt)] p-5 text-center">
                  <p className="font-display text-4xl text-[var(--text)] tabular-nums">{thirds}</p>
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--muted)] mt-2">{t.career.thirds}</p>
                </div>
              </div>

              <div className="mt-10 rounded-sm border border-[var(--gold)]/40 bg-[var(--bg-alt)] p-6 sm:p-8">
                <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-[var(--muted)] mb-5">
                  {t.career.titlesTitle}
                </p>
                {titles.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {titles.map((title, i) => (
                      <span
                        key={i}
                        className="rounded-sm border border-[var(--gold)]/40 bg-[var(--gold)]/10 px-3 py-1.5 text-sm text-[var(--gold)] font-semibold uppercase tracking-wide"
                      >
                        {title.race} {title.year} · {title.tag}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-[var(--muted)] italic">
                    {t.career.noTitles}
                  </p>
                )}
              </div>

              <div className="mt-6 rounded-sm border border-[var(--line)] bg-[var(--bg-alt)] p-6 sm:p-8">
                <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-[var(--muted)] mb-1">
                  {t.career.headToHead}
                </p>
                <p className="text-xs text-[var(--muted)] mb-5">
                  {t.career.headToHeadHint}
                </p>
                <div className="border-t border-[var(--line)]">
                  {headToHeadSorted.map(([name, rec]) => {
                    const timesRival = rivalCounts.get(name) ?? 0;
                    const losses = rec.faced - rec.wins - rec.draws;
                    const raceWord = rec.faced > 1 ? t.career.racesLabel : t.career.raceLabel;
                    return (
                      <div
                        key={name}
                        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 py-3 text-sm border-b border-[var(--line)] last:border-0"
                      >
                        <div className="flex items-center gap-2 min-w-0 flex-wrap">
                          <span className="text-[var(--text)] uppercase truncate font-semibold">{name}</span>
                          {timesRival > 0 && (
                            <span className="shrink-0 rounded-sm border border-[var(--gold)]/50 px-2 py-0.5 font-mono text-[10px] text-[var(--gold)] uppercase tracking-wider">
                              {format(t.career.rivalTimes, { n: timesRival })}
                            </span>
                          )}
                        </div>
                        <span className="font-mono text-[var(--muted)] shrink-0 tabular-nums">
                          {rec.wins}{t.career.recordLetters.win} - {rec.draws}{t.career.recordLetters.draw} - {losses}{t.career.recordLetters.loss} ({rec.faced} {raceWord})
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* foto da carreira */}
              <div className="mt-10">
                <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-[var(--muted)] mb-5">
                  {t.career.photo}
                </p>
                {careerPhotoUrl ? (
                  <img
                    src={careerPhotoUrl}
                    alt={`${t.career.photo} — ${horse.name}`}
                    style={{ width: "100%", maxWidth: "640px", borderRadius: "2px", display: "block", boxShadow: "0 6px 24px rgba(27,23,18,0.10)" }}
                  />
                ) : (
                  <div style={{ width: "100%", maxWidth: "640px", height: "160px", display: "flex", alignItems: "center", justifyContent: "center", background: "#FFFFFF", border: "1px solid rgba(27,23,18,0.10)", borderRadius: "2px", color: "#6C6355", fontFamily: "monospace", fontSize: "12px" }}>
                    {t.career.photoLoading}
                  </div>
                )}
                <button
                  type="button"
                  onClick={downloadCareerPhoto}
                  className="mt-5 inline-flex items-center gap-2 rounded-sm border border-[var(--text)] bg-transparent px-5 py-2.5 font-mono text-sm text-[var(--text)] hover:bg-[var(--text)] hover:text-[var(--bg)] transition cursor-pointer"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                  {t.career.downloadPhoto}
                </button>
              </div>

              <div className="mt-10 flex flex-wrap gap-4">
                <button
                  type="button"
                  onClick={resetCareer}
                  className="rounded-sm bg-[var(--green)] text-white px-8 py-3.5 font-display text-lg tracking-wide uppercase cursor-pointer hover:brightness-110 transition"
                >
                  {t.career.createAnother}
                </button>
                <Link
                  href="/"
                  className="rounded-sm border-2 border-[var(--text)] px-8 py-3.5 font-display text-lg tracking-wide uppercase text-[var(--text)] hover:bg-[var(--text)] hover:text-[var(--bg)] transition"
                >
                  {t.career.backHome}
                </Link>
              </div>
            </div>

            <CalendarSidebar />
          </div>
        )}
      </main>

      {showAbandonConfirm && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-[var(--text)]/40 backdrop-blur-sm px-4">
          <div className="w-full max-w-sm rounded-sm border border-[var(--crimson)]/50 bg-[var(--bg-alt)] p-7 shadow-[0_20px_60px_rgba(178,58,58,0.18)]">
            <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[var(--crimson)] mb-3">
              {t.abandonModal.warning}
            </p>
            <p className="font-display text-3xl tracking-wide uppercase text-[var(--text)] leading-[1]">
              {t.abandonModal.title}
            </p>
            <p className="mt-4 text-sm text-[var(--muted)] leading-relaxed">
              {t.abandonModal.bodyBefore}
              <span className="text-[var(--text)] font-semibold">{horse.name}</span>
              {t.abandonModal.bodyAfter}
            </p>
            <div className="mt-7 flex gap-3">
              <button
                type="button"
                onClick={abandonCareer}
                className="flex-1 rounded-sm bg-[var(--crimson)] text-white py-3 font-display tracking-wide uppercase cursor-pointer hover:brightness-110 transition"
              >
                {t.abandonModal.confirm}
              </button>
              <button
                type="button"
                onClick={() => setShowAbandonConfirm(false)}
                className="flex-1 rounded-sm border border-[var(--line-strong)] py-3 font-display tracking-wide uppercase text-[var(--muted)] cursor-pointer hover:border-[var(--text)] hover:text-[var(--text)] transition"
              >
                {t.abandonModal.cancel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}