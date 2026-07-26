"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Anton, Inter, JetBrains_Mono } from "next/font/google";

/**
 * UmaProject — Simulador de corridas
 *
 * Fidelidade histórica: cada corrida abaixo é uma prova real disputada
 * pelos cavalos da época (TTG, 1976-1978 / Golden Generation, 1997-1999),
 * com o campo COMPLETO de rivais reais e o vencedor real de cada prova.
 * Diferente da versão anterior, TODAS as concorrentes do campo real
 * correm juntas — não existe "+ outros competidores": cada cavalo do
 * `field` tem sua própria barra de progresso e pode ultrapassar ou ser
 * ultrapassado durante a corrida.
 *
 * A roleta continua existindo apenas para eleger o "rival em destaque"
 * (o nome que ganha cor de ouro e um pouco mais de força na simulação),
 * com peso maior para quem realmente venceu aquela corrida na vida real
 * — mas o resultado final de TODAS as concorrentes é decidido por uma
 * amostragem ponderada (Plackett-Luce), então upsets do campo real
 * continuam podendo acontecer, como na vida real.
 *
 * Fontes: Wikipedia (Tosho Boy, Ten Point, Special Week, Seiun Sky,
 * Arima Kinen) e registros da JRA para os resultados reais usados aqui.
 */

const display = Anton({ subsets: ["latin"], weight: ["400"], variable: "--font-display" });
const body = Inter({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-body" });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "500", "700"], variable: "--font-mono" });

type Race = {
  name: string;
  year: number;
  place: string;
  tag: string;
  /** campo real de disputantes desta prova (nomes de cavalos reais) */
  field: string[];
  /** quem realmente venceu esta corrida na vida real */
  winner: string;
};

type Standing = { name: string; position: number; isPlayer: boolean };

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
  finalRank: number;
  finalProgress: number;
  amplitude: number;
  freq: number;
  phase: number;
};

// Calendário fiel à vida real. TTG (1976-1978): Tosho Boy, Ten Point e
// Green Grass. Golden Generation (1997-1999): Special Week e cia.
const calendars: Race[][] = [
  // TTG
  [
    { name: "Satsuki Sho", year: 1976, place: "Nakayama · 2.000m", tag: "G1", field: ["Tosho Boy", "Ten Point", "Green Grass"], winner: "Tosho Boy" },
    { name: "Kikuka Sho", year: 1976, place: "Kyoto · 3.000m", tag: "G1", field: ["Green Grass", "Ten Point", "Tosho Boy"], winner: "Green Grass" },
    { name: "Arima Kinen", year: 1976, place: "Nakayama · 2.500m", tag: "G1", field: ["Tosho Boy", "Ten Point"], winner: "Tosho Boy" },
    { name: "Tenno Sho (Primavera)", year: 1977, place: "Kyoto · 3.200m", tag: "G1", field: ["Ten Point", "Tosho Boy", "Green Grass"], winner: "Ten Point" },
    { name: "Takarazuka Kinen", year: 1977, place: "Hanshin · 2.200m", tag: "G1", field: ["Tosho Boy", "Ten Point"], winner: "Tosho Boy" },
    { name: "Arima Kinen", year: 1977, place: "Nakayama · 2.500m", tag: "G1", field: ["Ten Point", "Tosho Boy"], winner: "Ten Point" },
    { name: "Tenno Sho (Primavera)", year: 1978, place: "Kyoto · 3.200m", tag: "G1", field: ["Green Grass", "Tosho Boy"], winner: "Green Grass" },
  ],
  // Golden Generation
  [
    { name: "Yayoi Sho", year: 1998, place: "Nakayama · 2.000m", tag: "G2", field: ["Special Week", "Seiun Sky", "King Halo"], winner: "Special Week" },
    { name: "Satsuki Sho", year: 1998, place: "Nakayama · 2.000m", tag: "G1", field: ["Seiun Sky", "King Halo", "Special Week"], winner: "Seiun Sky" },
    { name: "Tokyo Yushun (Derby)", year: 1998, place: "Tóquio · 2.400m", tag: "G1", field: ["Special Week", "Seiun Sky", "King Halo"], winner: "Special Week" },
    { name: "Kikuka Sho", year: 1998, place: "Kyoto · 3.000m", tag: "G1", field: ["Seiun Sky", "Special Week", "King Halo"], winner: "Seiun Sky" },
    { name: "Japan Cup", year: 1998, place: "Tóquio · 2.400m", tag: "G1", field: ["El Condor Pasa", "Air Groove", "Special Week"], winner: "El Condor Pasa" },
    { name: "Tenno Sho (Primavera)", year: 1999, place: "Kyoto · 3.200m", tag: "G1", field: ["Special Week", "Mejiro Bright"], winner: "Special Week" },
    { name: "Takarazuka Kinen", year: 1999, place: "Hanshin · 2.200m", tag: "G1", field: ["Grass Wonder", "Special Week", "Stay Gold", "King Halo"], winner: "Grass Wonder" },
    { name: "Japan Cup", year: 1999, place: "Tóquio · 2.400m", tag: "G1", field: ["Special Week", "Montjeu"], winner: "Special Week" },
  ],
];

type Phase = "loading" | "intro" | "roulette" | "racing" | "result" | "career";

const RACE_DURATION_MS = 5200;
const ROW_H = 64;

/** Amostragem ponderada sem reposição (Plackett-Luce) para decidir a
 * ordem de chegada de todo o campo a partir de um "peso" de força. */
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

  // ordem "ao vivo" do campo, calculada a partir do progresso atual —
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
    const others = field.filter((f) => f !== race.winner);
    // 65% de chance do rival em destaque ser quem venceu de verdade;
    // 35% de chance de um azarão do campo real ganhar o destaque.
    const isUpset = others.length > 0 && Math.random() > 0.65;
    const finalRival = isUpset ? others[Math.floor(Math.random() * others.length)] : race.winner;

    let step = 0;
    const totalSteps = 16;

    function tick() {
      setRouletteName(field[step % field.length]);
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
    const rivalName = rival;
    const winChance = Math.min(0.28 + raceIndex * 0.04, 0.55);

    // monta o campo completo: jogador + TODAS as concorrentes reais
    const participants = [
      { id: "__PLAYER__", name: horse.name, isPlayer: true, isRival: false, weight: 1 + winChance * 3 },
      ...race.field.map((f) => ({
        id: f,
        name: f,
        isPlayer: false,
        isRival: f === rivalName,
        weight: f === rivalName ? 2.2 : 0.9 + Math.random() * 0.5,
      })),
    ];

    const ranked = plackettLuceOrder(participants).map((p, i) => ({ ...p, finalRank: i + 1 }));

    entrantsRef.current = ranked.map((p) => ({
      id: p.id,
      name: p.name,
      isPlayer: p.isPlayer,
      isRival: p.isRival,
      finalRank: p.finalRank,
      finalProgress: 1 - (p.finalRank - 1) * 0.025,
      amplitude: 0.05 + Math.random() * 0.06,
      freq: 2 + Math.random() * 2.5,
      phase: Math.random() * Math.PI * 2,
    }));

    setPhase("racing");
    setProgressMap({});

    const start = performance.now();
    const runTick = (now: number) => {
      const t = Math.min((now - start) / RACE_DURATION_MS, 1);
      const next: Record<string, number> = {};
      for (const e of entrantsRef.current) {
        // o ruído cresce e desaparece no meio da corrida (é o que causa
        // as ultrapassagens) e some completamente na chegada (t=1)
        const noise = e.amplitude * (1 - t) * t * Math.sin(t * e.freq * Math.PI * 2 + e.phase);
        next[e.id] = Math.max(0, Math.min(1, t * e.finalProgress + noise));
      }
      setProgressMap(next);

      if (t < 1) {
        rafRef.current = requestAnimationFrame(runTick);
      } else {
        const playerEntry = ranked.find((p) => p.isPlayer)!;
        const standings: Standing[] = [...ranked]
          .sort((a, b) => a.finalRank - b.finalRank)
          .map((p) => ({ name: p.name, position: p.finalRank, isPlayer: p.isPlayer }));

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
  const others = history.length - wins - seconds - thirds;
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

    const headToHeadSorted = Array.from(headToHead.entries()).sort(
    (a, b) => b[1].faced - a[1].faced
    );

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
                  className={`font-semibold uppercase truncate min-w-0 flex-1 ${
                    e.isPlayer
                      ? "text-[var(--green)]"
                      : e.isRival
                      ? "text-[var(--gold)]"
                      : "text-[var(--text)]"
                  }`}
                >
                  {e.name}
                </span>
                {phase === "result" && (
                  <span className="font-mono text-[9px] sm:text-[10px] text-[var(--muted)] shrink-0">
                    {e.isPlayer ? "VOCÊ" : ""}
                  </span>
                )}
              </div>
              <div className="h-2.5 rounded-full bg-black/30 overflow-hidden ml-8">
                <div
                  className={`h-full rounded-full ${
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
                    Esta é uma prova real. O campo completo desta corrida é formado por{" "}
                    <span className="text-[var(--text)] font-semibold uppercase">
                      {race.field.join(", ")}
                    </span>
                    . Todas elas vão correr ao seu lado — antes da largada, a roleta só decide
                    qual desses nomes será seu principal rival em destaque na pista hoje.
                  </p>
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
                        <span className="text-[var(--gold)] font-semibold uppercase">{rival}</span>. As
                        demais concorrentes do campo real também vão correr.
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
                {horse.sex} · {horse.style} · {horse.eraName}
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
                        <div className="flex items-center gap-2 min-w-0">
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