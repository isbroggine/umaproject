"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Anton, Inter, JetBrains_Mono } from "next/font/google";
import { useI18n } from "../i18n/context";
import { LanguageSwitcher } from "../i18n/LanguageSwitcher";
import type { EraKey } from "../i18n/types";

/**
 * UmaProject — Página "Criar cavalo"
 * Duas colunas: retrato do cavalo customizável à esquerda, formulário à
 * direita. Todas as opções ficam visíveis numa tela só.
 */

const display = Anton({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-display",
});

const body = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-mono",
});

const styles = ["Front-Runner", "Pace-Chaser", "Late-Surger", "End-Closer"];

type SexValue = "male" | "female";

const eras: { key: EraKey; years: string; horses: string[] }[] = [
  { key: "TTG", years: "1976 – 1978", horses: ["Tosho Boy", "Ten Point", "Green Grass"] },
  {
    key: "Golden Generation",
    years: "1995 – 1999",
    horses: [
      "Special Week",
      "El Condor Pasa",
      "Seiun Sky",
      "Grass Wonder",
      "King Halo",
      "Tsurumaru Tsuyoshi",
    ],
  },
  {
    key: "BNW Generation",
    years: "1992 – 1994",
    horses: ["Biwa Hayahide", "Narita Taishin", "Winning Ticket"],
  },
  {
    key: "Oguri Boom",
    years: "1987 – 1990",
    horses: ["Oguri Cap", "Tamamo Cross", "Super Creek", "Inari One"],
  },
];

// APARÊNCIA — presets realistas de turfe
type CoatId = "baio" | "alazao" | "castanho" | "preto" | "tordilho" | "palomino";
type ManeId = "preta" | "castanha" | "branca" | "dourada";
type MarkingId = "nenhuma" | "estrela" | "frontalete";

const COATS: { id: CoatId; label: string; color: string }[] = [
  { id: "baio", label: "Baio", color: "#7B4A22" },
  { id: "alazao", label: "Alazão", color: "#A15829" },
  { id: "castanho", label: "Castanho", color: "#4A2C1A" },
  { id: "preto", label: "Preto", color: "#1B1613" },
  { id: "tordilho", label: "Tordilho", color: "#B8B0A5" },
  { id: "palomino", label: "Palomino", color: "#C9A055" },
];

const MANES: { id: ManeId; label: string; color: string }[] = [
  { id: "preta", label: "Preta", color: "#1B1613" },
  { id: "castanha", label: "Castanha", color: "#3E2412" },
  { id: "branca", label: "Branca", color: "#E8DFC8" },
  { id: "dourada", label: "Dourada", color: "#7A5A2A" },
];

const MARKINGS: { id: MarkingId; label: string }[] = [
  { id: "nenhuma", label: "Nenhuma" },
  { id: "estrela", label: "Estrela" },
  { id: "frontalete", label: "Frontalete" },
];

/* ---------------------------------------------------------
   Retrato SVG do cavalo — cabeça olhando de frente (mais fácil de
   acertar proporção do que perfil). Camadas de baixo pra cima:
   crina → cabeça (pêra) → orelhas → sombras internas das orelhas →
   marca branca opcional → olhos → highlights → narinas → boca.
--------------------------------------------------------- */
function HorsePortrait({
  coat,
  mane,
  marking,
  outlineMane,
}: {
  coat: string;
  mane: string;
  marking: MarkingId;
  outlineMane: boolean;
}) {
  return (
    <svg
      viewBox="0 0 240 300"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-auto block"
      role="img"
      aria-label="Retrato do cavalo"
    >
      {/* CABEÇA — formato pêra: mais larga na testa, afinando no focinho */}
      <path
        d="M 55 130
           C 50 95, 62 55, 88 45
           Q 120 34, 152 45
           C 178 55, 190 95, 185 130
           C 185 168, 178 202, 166 225
           C 156 245, 140 255, 120 258
           C 100 255, 84 245, 74 225
           C 62 202, 55 168, 55 130 Z"
        fill={coat}
      />

      {/* ORELHAS — duas, apontando pra cima */}
      <path d="M 85 48 L 72 8 L 100 52 Z" fill={coat} />
      <path d="M 140 52 L 168 8 L 155 48 Z" fill={coat} />
      {/* Sombras internas */}
      <path d="M 88 46 L 82 20 L 96 48 Z" fill="rgba(0,0,0,0.28)" />
      <path d="M 144 48 L 158 20 L 152 46 Z" fill="rgba(0,0,0,0.28)" />

      {/* MARCA BRANCA — frontalete (faixa vertical do topo da cara até o focinho).
          Desenhado ANTES do topete pra franja cobrir o topo naturalmente. */}
      {marking === "frontalete" && (
        <path
          d="M 112 60
             Q 116 145, 116 215
             Q 116 232, 120 238
             Q 124 232, 124 215
             Q 124 145, 128 60 Z"
          fill="#F5EFE3"
          opacity="0.94"
        />
      )}

      {/* TOPETE / FORELOCK — franja caindo entre as orelhas sobre a testa.
          Só ganha contorno quando pelagem+crina são pretas (senão a franja
          somia totalmente contra o coat). */}
      <path
        d="M 102 44
           Q 120 34 138 44
           C 141 66, 138 86, 133 96
           Q 129 101, 127 95
           Q 123 85, 121 96
           Q 119 85, 115 95
           Q 113 101, 109 96
           C 104 86, 101 66, 102 44 Z"
        fill={mane}
        stroke={outlineMane ? "rgba(245,239,227,0.55)" : "none"}
        strokeWidth={outlineMane ? 0.8 : 0}
        strokeLinejoin="round"
      />
      {/* Fio solto — quebra a simetria pra ficar mais natural */}
      <path
        d="M 118 42
           C 116 55, 113 70, 116 82
           Q 118 88, 120 82
           C 122 70, 121 55, 122 42 Z"
        fill={mane}
        opacity="0.85"
      />

      {/* MARCA BRANCA — estrela de 5 pontas (na testa, entre os olhos).
          Desenhada DEPOIS do topete pra ficar sempre visível. */}
      {marking === "estrela" && (
        <path
          d="M 120 91
             L 123.5 100.2
             L 133.3 100.7
             L 125.7 106.9
             L 128.2 116.3
             L 120 111
             L 111.8 116.3
             L 114.3 106.9
             L 106.7 100.7
             L 116.5 100.2 Z"
          fill="#F5EFE3"
          stroke="rgba(27,23,18,0.15)"
          strokeWidth="0.5"
          strokeLinejoin="round"
        />
      )}

      {/* SOMBRA suave nas maçãs do rosto pra dar volume */}
      <ellipse
        cx="68"
        cy="165"
        rx="10"
        ry="18"
        fill="rgba(0,0,0,0.08)"
      />
      <ellipse
        cx="172"
        cy="165"
        rx="10"
        ry="18"
        fill="rgba(0,0,0,0.08)"
      />

      {/* OLHOS — halo cremoso atrás pra dar contorno em pelagens escuras;
          em pelagens claras vira só uma sombra sutil. */}
      <ellipse cx="92" cy="148" rx="9.5" ry="11.5" fill="rgba(245,239,227,0.4)" />
      <ellipse cx="148" cy="148" rx="9.5" ry="11.5" fill="rgba(245,239,227,0.4)" />
      <ellipse cx="92" cy="148" rx="7" ry="9" fill="#1B1613" />
      <ellipse cx="148" cy="148" rx="7" ry="9" fill="#1B1613" />
      {/* Highlights maiores pra ler contra o preto */}
      <circle cx="90" cy="145" r="3" fill="#F5EFE3" />
      <circle cx="146" cy="145" r="3" fill="#F5EFE3" />

      {/* NARINAS — mesma técnica de halo pra ficarem visíveis no preto */}
      <ellipse cx="104" cy="216" rx="7" ry="10" fill="rgba(245,239,227,0.35)" transform="rotate(-10 104 216)" />
      <ellipse cx="136" cy="216" rx="7" ry="10" fill="rgba(245,239,227,0.35)" transform="rotate(10 136 216)" />
      <ellipse
        cx="104"
        cy="216"
        rx="5"
        ry="8"
        fill="rgba(0,0,0,0.7)"
        transform="rotate(-10 104 216)"
      />
      <ellipse
        cx="136"
        cy="216"
        rx="5"
        ry="8"
        fill="rgba(0,0,0,0.7)"
        transform="rotate(10 136 216)"
      />

      {/* BOCA — traço curvo */}
      <path
        d="M 105 240 Q 120 246 135 240"
        stroke="rgba(0,0,0,0.42)"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function CriarCavalo() {
  const router = useRouter();
  const { t, format } = useI18n();
  const [sex, setSex] = useState<SexValue>("male");
  const [name, setName] = useState("");
  const [style, setStyle] = useState("Front-Runner");
  const [eraIndex, setEraIndex] = useState(0);
  const [coat, setCoat] = useState<CoatId>("baio");
  const [mane, setMane] = useState<ManeId>("preta");
  const [marking, setMarking] = useState<MarkingId>("nenhuma");
  const [created, setCreated] = useState(false);

  const era = eras[eraIndex];
  const canCreate = name.trim().length > 0;
  const coatColor = COATS.find((c) => c.id === coat)!.color;
  const maneColor = MANES.find((m) => m.id === mane)!.color;

  const sexes: { label: string; value: SexValue }[] = [
    { label: t.common.male, value: "male" },
    { label: t.common.female, value: "female" },
  ];

  useEffect(() => {
    const prev = document.documentElement.style.colorScheme;
    document.documentElement.style.colorScheme = "light";
    return () => {
      document.documentElement.style.colorScheme = prev;
    };
  }, []);

  function handleCreate() {
    if (!canCreate) return;
    setCreated(true);
    const horse = {
      sex,
      name: name.trim(),
      style,
      eraIndex,
      eraName: era.key,
      appearance: { coat, mane, marking },
    };
    window.localStorage.setItem("umaproject:horse", JSON.stringify(horse));
    window.localStorage.removeItem("umaproject:career");
    setTimeout(() => {
      router.push("/race");
    }, 700);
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
      {/* NAV */}
      <header className="w-full bg-[var(--bg)]/80 backdrop-blur border-b border-[var(--line)]">
        <nav className="mx-auto max-w-6xl grid grid-cols-[1fr_auto] items-center gap-2 sm:gap-4 px-4 sm:px-6 py-4 sm:py-5">
          <Link href="/" aria-label="UmaProject" className="shrink-0 justify-self-start min-w-0">
            <span className="font-display text-lg sm:text-xl md:text-2xl tracking-[0.02em] leading-none text-[var(--text)]">
              UMAPROJECT
            </span>
          </Link>
          <div className="flex items-center gap-2 sm:gap-4 justify-self-end">
            <LanguageSwitcher />
            <Link
              href="/"
              className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.15em] sm:tracking-[0.18em] text-[var(--muted)] hover:text-[var(--text)] transition-colors whitespace-nowrap"
            >
              {t.nav.back}
            </Link>
          </div>
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-4 sm:px-6 py-8 sm:py-12 lg:py-14">
        <div className="grid lg:grid-cols-[360px_1fr] gap-8 sm:gap-10 lg:gap-12 items-start">
          {/* COLUNA ESQUERDA — retrato + aparência.
              Quando empilhado (abaixo de lg), fica centralizado e capado em max-w-md
              pra não virar um retrato gigante ocupando toda a largura do tablet. */}
          <aside className="w-full max-w-md mx-auto lg:max-w-none lg:mx-0 lg:sticky lg:top-6 space-y-5 sm:space-y-6">
            <div className="rounded-sm border border-[var(--line)] bg-[var(--bg-alt)] p-4 sm:p-5 create-fade-in-up">
              <div
                key={`${coat}-${mane}-${marking}`}
                className="rounded-sm bg-[var(--bg)] p-3 sm:p-4 mx-auto max-w-[280px] lg:max-w-none create-fade-in-up"
              >
                <HorsePortrait
                  coat={coatColor}
                  mane={maneColor}
                  marking={marking}
                  outlineMane={coat === "preto" && mane === "preta"}
                />
              </div>
              <div className="mt-4 flex items-baseline justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--muted)]">
                <span className="truncate">{name.trim() || t.create.yourHorse}</span>
                <span className="shrink-0">{sex === "female" ? t.common.female : t.common.male}</span>
              </div>
            </div>

            {/* Pelagem */}
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[var(--muted)] mb-3">
                {t.create.appearance.coat}
              </p>
              <div className="grid grid-cols-6 gap-1.5 sm:gap-2">
                {COATS.map((c) => {
                  const label = t.create.appearance.coats[c.id];
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setCoat(c.id)}
                      title={label}
                      aria-label={label}
                      aria-pressed={coat === c.id}
                      className={`aspect-square rounded-full border-2 cursor-pointer transition-all hover:scale-110 ${
                        coat === c.id
                          ? "border-[var(--text)] scale-110 shadow-[0_2px_8px_rgba(27,23,18,0.15)]"
                          : "border-[var(--line)]"
                      }`}
                      style={{ background: c.color }}
                    />
                  );
                })}
              </div>
              <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.15em] text-[var(--muted)]/70">
                {t.create.appearance.coats[coat]}
              </p>
            </div>

            {/* Crina */}
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[var(--muted)] mb-3">
                {t.create.appearance.mane}
              </p>
              <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
                {MANES.map((m) => {
                  const label = t.create.appearance.manes[m.id];
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMane(m.id)}
                      title={label}
                      aria-label={label}
                      aria-pressed={mane === m.id}
                      className={`aspect-square rounded-full border-2 cursor-pointer transition-all hover:scale-110 ${
                        mane === m.id
                          ? "border-[var(--text)] scale-110 shadow-[0_2px_8px_rgba(27,23,18,0.15)]"
                          : "border-[var(--line)]"
                      }`}
                      style={{ background: m.color }}
                    />
                  );
                })}
              </div>
              <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.15em] text-[var(--muted)]/70">
                {t.create.appearance.manes[mane]}
              </p>
            </div>

            {/* Marcas brancas */}
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[var(--muted)] mb-3">
                {t.create.appearance.marking}
              </p>
              <div className="grid grid-cols-3 gap-2">
                {MARKINGS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMarking(m.id)}
                    className={`rounded-sm border px-2 py-2 text-[11px] font-semibold uppercase tracking-wide cursor-pointer transition-all ${
                      marking === m.id
                        ? "border-[var(--text)] bg-[var(--text)] text-[var(--bg)]"
                        : "border-[var(--line)] text-[var(--muted)] hover:border-[var(--line-strong)] hover:text-[var(--text)]"
                    }`}
                  >
                    {t.create.appearance.markings[m.id]}
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* COLUNA DIREITA — formulário.
              Igual à aside: capado em max-w-2xl quando empilhado pra não ficar
              esticado demais em tablets, tamanho normal quando lado-a-lado. */}
          <div className="w-full max-w-2xl mx-auto lg:max-w-none lg:mx-0 min-w-0">
            {/* Nome (hero) — eyebrow + contador na mesma linha acima do input,
                deixando o input com largura total pra caber os 18 caracteres */}
            <div>
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-[11px] uppercase tracking-[0.28em] text-[var(--muted)]">
                  {t.create.step}
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--muted)]/70 tabular-nums shrink-0">
                  {name.length}/18
                </span>
              </div>
              <input
                value={name}
                onChange={(e) => setName(e.target.value.toUpperCase().slice(0, 18))}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && canCreate) handleCreate();
                }}
                maxLength={18}
                autoFocus
                placeholder={t.create.namePlaceholder}
                aria-label={t.create.name}
                className="mt-3 block w-full bg-transparent font-display text-[28px] sm:text-4xl md:text-5xl lg:text-6xl leading-[0.95] tracking-wide uppercase outline-none placeholder:text-[var(--muted)]/40 text-[var(--text)] pb-3 border-b-2 transition-colors"
                style={{
                  borderBottomColor: name.length
                    ? "var(--green)"
                    : "var(--line-strong)",
                }}
              />
              <p className="mt-4 text-sm text-[var(--muted)] leading-relaxed">
                {t.create.subtitle}
              </p>
            </div>

            {/* Sexo + Estilo */}
            <div className="mt-8 grid gap-6 sm:grid-cols-[auto_1fr] sm:items-start">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[var(--muted)] mb-2.5">
                  {t.create.sex}
                </p>
                <div className="inline-flex rounded-sm border border-[var(--line-strong)] overflow-hidden">
                  {sexes.map((s, i) => (
                    <button
                      key={s.value}
                      type="button"
                      onClick={() => setSex(s.value)}
                      className={`px-4 py-2.5 text-sm uppercase tracking-wide font-semibold cursor-pointer transition-colors ${
                        sex === s.value
                          ? "bg-[var(--text)] text-[var(--bg)]"
                          : "bg-transparent text-[var(--muted)] hover:text-[var(--text)]"
                      } ${i > 0 ? "border-l border-[var(--line-strong)]" : ""}`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="min-w-0">
                <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[var(--muted)] mb-2.5">
                  {t.create.style}
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {styles.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setStyle(s)}
                      className={`rounded-sm border px-2 py-2.5 text-xs sm:text-sm font-semibold uppercase tracking-wide cursor-pointer transition-all ${
                        s === style
                          ? "border-[var(--text)] bg-[var(--text)] text-[var(--bg)]"
                          : "border-[var(--line)] text-[var(--muted)] hover:border-[var(--line-strong)] hover:text-[var(--text)]"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Época */}
            <div className="mt-8">
              <div className="flex items-baseline justify-between mb-2.5">
                <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[var(--muted)]">
                  {t.create.era}
                </p>
                <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-[var(--muted)]/70">
                  {era.years}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {eras.map((e, i) => (
                  <button
                    key={e.key}
                    type="button"
                    onClick={() => setEraIndex(i)}
                    className={`rounded-sm border px-3 py-3 text-left font-display uppercase tracking-wide text-sm sm:text-base cursor-pointer transition-all ${
                      i === eraIndex
                        ? "border-[var(--gold)] bg-[var(--gold)]/10 text-[var(--gold)]"
                        : "border-[var(--line)] text-[var(--text)] hover:border-[var(--line-strong)]"
                    }`}
                  >
                    {e.key}
                  </button>
                ))}
              </div>

              <div
                key={era.key}
                className="mt-4 rounded-sm border border-[var(--gold)]/40 bg-[var(--bg-alt)] p-5 create-fade-in-up"
              >
                <p className="text-sm text-[var(--muted)] leading-relaxed">
                  {t.eras[era.key].desc}
                </p>
                <div className="mt-4 pt-4 border-t border-[var(--line)]">
                  <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[var(--muted)] mb-2">
                    {t.create.rivalsOfEra}
                  </p>
                  <div className="flex flex-wrap gap-x-3 gap-y-1 font-display uppercase tracking-wide text-sm text-[var(--text)]">
                    {era.horses.map((h, i) => (
                      <span key={h}>
                        {h}
                        {i < era.horses.length - 1 && (
                          <span className="ml-3 text-[var(--muted)]/50">·</span>
                        )}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* CTA — full width no mobile, auto no desktop */}
            <div className="mt-10 flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-4">
              <button
                type="button"
                onClick={handleCreate}
                disabled={!canCreate}
                className={`w-full sm:w-auto rounded-sm font-display text-lg sm:text-xl tracking-wide uppercase px-8 sm:px-10 py-3.5 sm:py-4 transition ${
                  canCreate
                    ? "cursor-pointer bg-[var(--green)] text-white hover:brightness-110"
                    : "cursor-not-allowed bg-[var(--line)] text-[var(--muted)]"
                }`}
              >
                {t.create.submit}
              </button>
              {!canCreate && (
                <p className="text-xs text-[var(--muted)] font-mono uppercase tracking-[0.15em]">
                  {t.create.submitHint}
                </p>
              )}
              {created && (
                <p className="text-sm text-[var(--green)] font-semibold create-fade-in-up">
                  {format(t.create.ready, { name })}
                </p>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
