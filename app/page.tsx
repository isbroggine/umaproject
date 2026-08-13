"use client";

import { useEffect } from "react";
import Image from "next/image";
import { Anton, Inter, JetBrains_Mono } from "next/font/google";
import { useI18n } from "./i18n/context";
import { LanguageSwitcher } from "./i18n/LanguageSwitcher";
import type { EraKey, LegendKey } from "./i18n/types";
import heroImage from "./assets/image.png";

/**
 * UmaProject — Landing Page (Game Hub)
 * Jogo 100% offline, direto no navegador. Criação simplificada: sexo do
 * cavalo, nome, estilo de corrida e época/geração em que ele nasce.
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

/* ---------------------------------------------------------
   Conteúdo
--------------------------------------------------------- */

const legends: {
  key: LegendKey;
  era: EraKey;
  style: string;
  accent: string;
}[] = [
  { key: "Special Week", era: "Golden Generation", style: "Front-Runner", accent: "var(--blue)" },
  { key: "El Condor Pasa", era: "Golden Generation", style: "Pace-Chaser", accent: "var(--crimson)" },
  { key: "Tosho Boy", era: "TTG", style: "Late-Surger", accent: "var(--gold)" },
  { key: "Ten Point", era: "TTG", style: "End-Closer", accent: "var(--green)" },
  { key: "Biwa Hayahide", era: "BNW Generation", style: "Late-Surger", accent: "var(--blue)" },
  { key: "Oguri Cap", era: "Oguri Boom", style: "Late-Surger", accent: "var(--crimson)" },
];

const eras: { key: EraKey; years: string; horses: string[] }[] = [
  {
    key: "TTG",
    years: "1976 – 1978",
    horses: ["Tosho Boy", "Ten Point", "Green Grass"],
  },
  {
    key: "Oguri Boom",
    years: "1987 – 1990",
    horses: ["Oguri Cap", "Tamamo Cross", "Super Creek", "Inari One"],
  },
  {
    key: "BNW Generation",
    years: "1992 – 1994",
    horses: ["Biwa Hayahide", "Narita Taishin", "Winning Ticket"],
  },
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
];

const races = [
  { name: "Satsuki Sho", place: "Nakayama · 2.000m", tag: "G1" },
  { name: "Tokyo Yushun", place: "Tóquio · 2.400m", tag: "G1" },
  { name: "Japan Cup", place: "Tóquio · 2.400m", tag: "G1" },
  { name: "Arima Kinen", place: "Nakayama · 2.500m", tag: "G1" },
];

/* ---------------------------------------------------------
   Página
--------------------------------------------------------- */

export default function Home() {
  const { t } = useI18n();

  const steps = [
    { title: t.home.howSection.step1Title, desc: t.home.howSection.step1Desc },
    { title: t.home.howSection.step2Title, desc: t.home.howSection.step2Desc },
  ];

  useEffect(() => {
    const prev = document.documentElement.style.colorScheme;
    document.documentElement.style.colorScheme = "light";
    return () => {
      document.documentElement.style.colorScheme = prev;
    };
  }, []);

  return (
    <div
      className={`${display.variable} ${body.variable} ${mono.variable} font-body bg-[var(--bg)] text-[var(--text)] overflow-x-hidden`}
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
      <header className="fixed top-0 z-50 w-full bg-[var(--bg)]/80 backdrop-blur border-b border-[var(--line)]">
        <nav className="mx-auto max-w-6xl grid grid-cols-[1fr_auto_1fr] items-center gap-4 px-4 sm:px-6 py-4 sm:py-5">
          <a href="#" className="shrink-0 justify-self-start" aria-label="UmaProject">
            <span className="font-display text-xl sm:text-2xl tracking-[0.02em] leading-none text-[var(--text)]">
              UMAPROJECT
            </span>
          </a>
          <div className="hidden md:flex items-center gap-7 text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--muted)] justify-self-center">
            <a href="#epocas" className="hover:text-[var(--text)] transition-colors">{t.nav.eras}</a>
            <a href="#como-jogar" className="hover:text-[var(--text)] transition-colors">{t.nav.howToPlay}</a>
            <a href="#provas" className="hover:text-[var(--text)] transition-colors">{t.nav.bigRaces}</a>
          </div>
          <div className="flex items-center gap-2 sm:gap-3 justify-self-end">
            <LanguageSwitcher />
            <a
              href="/create"
              className="rounded-sm bg-[var(--text)] text-[var(--bg)] px-3 sm:px-5 py-2 text-xs sm:text-sm font-bold tracking-wide hover:bg-[var(--green)] transition-colors shrink-0"
            >
              {t.nav.playNow}
            </a>
          </div>
        </nav>
      </header>

      {/* HERO — imagem fullscreen, apenas os dois botões no centro */}
      <section className="relative h-svh min-h-[560px] w-full overflow-hidden">
        <Image
          src={heroImage}
          alt="Cavalo de corrida cruzando a pista sob o sol"
          fill
          priority
          placeholder="blur"
          sizes="100vw"
          className="object-cover"
        />
        {/* leve escurecida geral só pra dar contraste nos botões */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-black/25"
        />
        {/* fade pra emendar com o cream da próxima seção */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[var(--bg)] to-transparent"
        />

        <div className="relative z-10 flex h-full items-center justify-center px-6">
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            <a
              id="jogar"
              href="/create"
              className="rounded-sm bg-[var(--green)] text-white px-8 sm:px-10 py-3.5 sm:py-4 font-display text-lg sm:text-xl tracking-wide uppercase shadow-[0_12px_40px_rgba(0,0,0,0.35)] hover:brightness-110 transition"
            >
              {t.home.hero.playCta}
            </a>
            <a
              href="#como-jogar"
              className="rounded-sm border-2 border-white/80 bg-white/10 backdrop-blur-sm px-8 sm:px-10 py-3.5 sm:py-4 font-display text-lg sm:text-xl tracking-wide uppercase text-white hover:bg-white/20 hover:border-white transition"
            >
              {t.nav.howToPlay}
            </a>
          </div>
        </div>

        {/* pequeno indicador de scroll */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 text-white/80 font-mono text-[10px] uppercase tracking-[0.35em] flex flex-col items-center gap-1.5">
          <span>Scroll</span>
          <span className="block h-6 w-px bg-white/60" />
        </div>
      </section>

      {/* ÉPOCAS — grid editorial 2x2 */}
      <section id="epocas" className="mx-auto max-w-6xl px-4 sm:px-6 py-20 sm:py-28">
        <div className="max-w-2xl mb-12">
          <span className="font-mono text-[11px] uppercase tracking-[0.28em] text-[var(--muted)]">
            {t.home.erasSection.eyebrow}
          </span>
          <h2 className="font-display text-4xl sm:text-5xl md:text-6xl tracking-wide uppercase mt-3 text-[var(--text)] leading-[0.95]">
            {t.home.erasSection.title}
          </h2>
          <p className="mt-5 text-[var(--muted)] max-w-lg leading-relaxed">
            {t.home.erasSection.description}
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-px bg-[var(--line)] border border-[var(--line)]">
          {eras.map((era) => (
            <article
              key={era.key}
              className="bg-[var(--bg-alt)] p-6 sm:p-8 flex flex-col"
            >
              <div className="flex items-baseline justify-between gap-3 mb-4">
                <p className="font-mono text-xs tracking-[0.2em] text-[var(--muted)]">{era.years}</p>
                <span className="font-mono text-[10px] font-bold text-[var(--muted)] uppercase tracking-[0.2em]">
                  {t.common.status.available}
                </span>
              </div>
              <h3 className="font-display text-3xl sm:text-4xl tracking-wide uppercase text-[var(--text)]">
                {era.key}
              </h3>
              <p className="mt-4 text-[var(--muted)] leading-relaxed flex-1">
                {t.eras[era.key].desc}
              </p>
              <div className="mt-6 pt-5 border-t border-[var(--line)] flex flex-wrap gap-x-3 gap-y-1.5 text-sm text-[var(--text)]">
                {era.horses.map((h, i) => (
                  <span key={h} className="uppercase tracking-wide">
                    {h}
                    {i < era.horses.length - 1 && (
                      <span className="ml-3 text-[var(--muted)]/50">·</span>
                    )}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>

        <p className="mt-6 text-sm text-[var(--muted)] font-mono">
          {t.home.erasSection.moreSoon}
        </p>
      </section>

      {/* HALL DA FAMA — cards editoriais com sotaque de cor */}
      <section className="bg-[var(--bg-alt)] border-y border-[var(--line)]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-20 sm:py-28">
          <div className="max-w-2xl mb-12">
            <span className="font-mono text-[11px] uppercase tracking-[0.28em] text-[var(--muted)]">
              {t.home.hall.eyebrow}
            </span>
            <h2 className="font-display text-4xl sm:text-5xl md:text-6xl tracking-wide uppercase mt-3 text-[var(--text)] leading-[0.95]">
              {t.home.hall.title}
            </h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10">
            {legends.map((h) => {
              const meta = t.legends[h.key];
              return (
                <article key={h.key} className="group">
                  <span
                    aria-hidden="true"
                    className="block h-px w-10 mb-5 transition-all group-hover:w-16"
                    style={{ background: h.accent }}
                  />
                  <p
                    className="font-display text-xl sm:text-2xl italic leading-tight tracking-wide"
                    style={{ color: h.accent }}
                  >
                    “{meta.nickname}”
                  </p>
                  <p className="mt-3 font-display text-2xl tracking-wide uppercase text-[var(--text)]">
                    {h.key}
                  </p>
                  <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.15em] text-[var(--muted)]">
                    {h.style} · {h.era}
                  </p>
                  <p className="mt-4 text-sm text-[var(--muted)] leading-relaxed">
                    {meta.achievement}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* COMO JOGAR — passos numerados grandes */}
      <section id="como-jogar" className="mx-auto max-w-6xl px-4 sm:px-6 py-20 sm:py-28">
        <div className="max-w-2xl mb-14">
          <span className="font-mono text-[11px] uppercase tracking-[0.28em] text-[var(--muted)]">
            {t.home.howSection.eyebrow}
          </span>
          <h2 className="font-display text-4xl sm:text-5xl md:text-6xl tracking-wide uppercase mt-3 text-[var(--text)] leading-[0.95]">
            {t.home.howSection.title}
          </h2>
        </div>
        <div className="grid md:grid-cols-2 gap-10 md:gap-16">
          {steps.map((s, i) => (
            <div key={s.title} className="flex gap-5 sm:gap-6">
              <span className="font-display text-5xl sm:text-6xl leading-none text-[var(--green)] shrink-0 tabular-nums">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="pt-1">
                <h3 className="font-display text-xl sm:text-2xl tracking-wide uppercase text-[var(--text)]">
                  {s.title}
                </h3>
                <p className="mt-3 text-[var(--muted)] leading-relaxed">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* GRANDES PROVAS — lista editorial minimalista */}
      <section id="provas" className="bg-[var(--bg-alt)] border-y border-[var(--line)]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-20 sm:py-28">
          <div className="max-w-2xl mb-12">
            <span className="font-mono text-[11px] uppercase tracking-[0.28em] text-[var(--muted)]">
              {t.home.racesSection.eyebrow}
            </span>
            <h2 className="font-display text-4xl sm:text-5xl md:text-6xl tracking-wide uppercase mt-3 text-[var(--text)] leading-[0.95]">
              {t.home.racesSection.title}
            </h2>
          </div>
          <ul className="border-t border-[var(--line)]">
            {races.map((r) => (
              <li
                key={r.name}
                className="flex items-center justify-between gap-4 py-5 sm:py-6 border-b border-[var(--line)] group"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-display text-2xl sm:text-3xl tracking-wide uppercase text-[var(--text)] truncate">
                    {r.name}
                  </p>
                  <p className="mt-1 font-mono text-xs tracking-[0.15em] text-[var(--muted)] uppercase">
                    {r.place}
                  </p>
                </div>
                <span className="shrink-0 font-mono text-xs font-bold text-[var(--text)] border border-[var(--text)] rounded-sm px-2.5 py-1 tracking-wider">
                  {r.tag}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-[var(--line)] bg-[var(--bg-alt)]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-[var(--muted)] text-center sm:text-left">
          <span>{t.home.footer.copyright}</span>
          <div className="flex gap-6">
            <a href="https://x.com/UmayonBrasil" target="_blank" className="hover:text-[var(--text)] transition-colors">Twitter (X)</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
