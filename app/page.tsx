"use client";

import { useEffect, useState } from "react";
import { Anton, Inter, JetBrains_Mono } from "next/font/google";
import { useI18n } from "./i18n/context";
import { LanguageSwitcher } from "./i18n/LanguageSwitcher";
import type { EraKey, LegendKey } from "./i18n/types";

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

const styles = ["Front-Runner", "Pace-Chaser", "Late-Surger", "End-Closer"];

type SexValue = "male" | "female";

// Cavalos reais que marcaram época no turfe japonês — usados como
// referência de rivalidade e ambientação. Nickname e achievement vêm do
// dicionário (traduzidos), o resto (nome, era, estilo, cor) fica fixo.
const legends: {
  key: LegendKey;
  era: EraKey;
  style: string;
  color: string;
}[] = [
  { key: "Special Week", era: "Golden Generation", style: "Front-Runner", color: "var(--blue)" },
  { key: "El Condor Pasa", era: "Golden Generation", style: "Pace-Chaser", color: "var(--crimson)" },
  { key: "Tosho Boy", era: "TTG", style: "Late-Surger", color: "var(--gold)" },
  { key: "Ten Point", era: "TTG", style: "End-Closer", color: "var(--green)" },
  { key: "Biwa Hayahide", era: "BNW Generation", style: "Late-Surger", color: "var(--blue)" },
  { key: "Oguri Cap", era: "Oguri Boom", style: "Late-Surger", color: "var(--crimson)" },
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
  const sexes: { label: string; value: SexValue }[] = [
    { label: t.common.male, value: "male" },
    { label: t.common.female, value: "female" },
  ];

  const steps = [
    {
      icon: <path d="M12 2 4 6v6c0 5 3.4 8.7 8 10 4.6-1.3 8-5 8-10V6l-8-4Z" />,
      title: t.home.howSection.step1Title,
      desc: t.home.howSection.step1Desc,
    },
    {
      icon: <path d="M4 21V3h2v18H4Zm4-2 12-7-12-7v14Z" />,
      title: t.home.howSection.step2Title,
      desc: t.home.howSection.step2Desc,
    },
  ];

  // Estado só para dar uma prévia da criação de cavalo no hero — não
  // conecta a nenhuma lógica de jogo real.
  const [previewSex, setPreviewSex] = useState<SexValue>("female");
  const [previewName, setPreviewName] = useState("HARU NO KAZE");
  const [previewStyle, setPreviewStyle] = useState("Late-Surger");
  const [previewEraIndex, setPreviewEraIndex] = useState(3); // Golden Generation

  const previewEra = eras[previewEraIndex];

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

  return (
    <div
      className={`${display.variable} ${body.variable} ${mono.variable} font-body bg-[var(--bg)] text-[var(--text)] overflow-x-hidden`}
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
      <header className="fixed top-0 z-50 w-full bg-[var(--bg)]/80 backdrop-blur border-b border-white/5">
        <nav className="mx-auto max-w-6xl flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4">
          <a href="#" className="flex items-center gap-2 shrink-0">
            <span className="h-8 w-8 rounded bg-[var(--green)] flex items-center justify-center shadow-[0_0_14px_rgba(22,193,114,0.6)] shrink-0">
              <span className="font-display text-[var(--bg)] text-sm">馬</span>
            </span>
            <span className="font-display text-lg sm:text-xl tracking-wide">
              UMA<span className="text-[var(--green)]">PROJECT</span>
            </span>
          </a>
          <div className="hidden md:flex items-center gap-8 text-sm font-semibold text-[var(--muted)]">
            <a href="#epocas" className="hover:text-[var(--text)] transition-colors">{t.nav.eras}</a>
            <a href="#como-jogar" className="hover:text-[var(--text)] transition-colors">{t.nav.howToPlay}</a>
            <a href="#provas" className="hover:text-[var(--text)] transition-colors">{t.nav.bigRaces}</a>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <LanguageSwitcher />
            <a
              href="/create"
              className="rounded bg-[var(--green)] text-[var(--bg)] px-3 sm:px-5 py-2 text-xs sm:text-sm font-bold tracking-wide shadow-[0_0_18px_rgba(22,193,114,0.45)] hover:brightness-110 transition shrink-0"
            >
              {t.nav.playNow}
            </a>
          </div>
        </nav>
      </header>

      {/* HERO */}
      <section className="relative min-h-[100svh] flex items-center pt-24 sm:pt-20 overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-[0.15]"
          style={{
            backgroundImage:
              "repeating-linear-gradient(115deg, var(--green) 0px, var(--green) 2px, transparent 2px, transparent 90px)",
            animation: "speedlines 6s linear infinite",
          }}
        />
        <div
          aria-hidden="true"
          className="absolute -top-1/3 right-[-10%] h-[140%] w-[70%] rounded-full blur-3xl opacity-25"
          style={{ background: "radial-gradient(circle, var(--green), transparent 65%)" }}
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-1/3 left-[-10%] h-[120%] w-[60%] rounded-full blur-3xl opacity-20"
          style={{ background: "radial-gradient(circle, var(--crimson), transparent 65%)" }}
        />

        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 py-10 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <h1 className="font-display text-5xl sm:text-6xl md:text-7xl leading-[0.95] tracking-wide uppercase">
              {t.home.hero.title1}
              <br />
              <span className="text-[var(--green)]">{t.home.hero.titleGreen}</span> {t.home.hero.title3}
            </h1>
            <p className="mt-6 text-base sm:text-lg text-[var(--muted)] max-w-md">
              {t.home.hero.subtitle}
            </p>
            <div className="mt-9 flex flex-wrap gap-3 sm:gap-4">
              <a
                id="jogar"
                href="/create"
                className="rounded bg-[var(--green)] text-[var(--bg)] px-6 sm:px-8 py-3.5 sm:py-4 font-display text-base sm:text-lg tracking-wide uppercase shadow-[0_0_30px_rgba(22,193,114,0.5)] hover:brightness-110 transition"
              >
                {t.home.hero.playCta}
              </a>
              <a
                href="#como-jogar"
                className="rounded border-2 border-white/15 px-6 sm:px-8 py-3.5 sm:py-4 font-display text-base sm:text-lg tracking-wide uppercase hover:border-white/40 transition"
              >
                {t.home.hero.howCta}
              </a>
            </div>
            <p className="mt-4 text-xs text-[var(--muted)] font-mono">
              {t.home.hero.badge}
            </p>
          </div>

          {/* mock interativo da tela de criação de cavalo — apenas uma prévia,
              não altera nada no jogo em si */}
          <div className="relative">
            <div className="rounded-xl border border-white/10 bg-[var(--bg-alt)] p-5 sm:p-6 shadow-2xl">
              <div className="flex items-center justify-between text-xs font-mono uppercase tracking-widest text-[var(--muted)]">
                <span>{t.home.preview.title}</span>
                <span className="text-[var(--green)]">{t.home.preview.previewTag}</span>
              </div>

              {/* sexo */}
              <div className="mt-5">
                <p className="text-[11px] uppercase tracking-widest text-[var(--muted)] mb-2">{t.home.preview.sex}</p>
                <div className="flex gap-2">
                  {sexes.map((s) => (
                    <button
                      key={s.value}
                      type="button"
                      onClick={() => setPreviewSex(s.value)}
                      className={`flex-1 text-center rounded border py-2 text-sm transition-colors cursor-pointer ${
                        previewSex === s.value
                          ? "border-[var(--green)] bg-[var(--green)]/10 font-semibold text-[var(--green)]"
                          : "border-white/10 text-[var(--muted)] hover:border-white/25"
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* nome */}
              <div className="mt-4">
                <p className="text-[11px] uppercase tracking-widest text-[var(--muted)] mb-2">{t.home.preview.name}</p>
                <div className="rounded border border-white/10 bg-black/20 px-3 py-2 focus-within:border-[var(--green)]/60 transition-colors">
                  <input
                    value={previewName}
                    onChange={(e) => setPreviewName(e.target.value.toUpperCase().slice(0, 18))}
                    maxLength={18}
                    placeholder={t.home.preview.namePlaceholder}
                    className="w-full bg-transparent font-display text-lg tracking-wide outline-none placeholder:text-[var(--muted)]/60 cursor-text"
                  />
                </div>
              </div>

              {/* estilo */}
              <div className="mt-4">
                <p className="text-[11px] uppercase tracking-widest text-[var(--muted)] mb-2">{t.home.preview.style}</p>
                <div className="grid grid-cols-2 gap-2">
                  {styles.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setPreviewStyle(s)}
                      className={`text-center rounded border py-1.5 text-xs transition-colors cursor-pointer ${
                        s === previewStyle
                          ? "border-[var(--green)] bg-[var(--green)]/10 text-[var(--green)] font-semibold"
                          : "border-white/10 text-[var(--muted)] hover:border-white/25"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              {/* época */}
              <div className="mt-4">
                <p className="text-[11px] uppercase tracking-widest text-[var(--muted)] mb-2">{t.home.preview.era}</p>
                <button
                  type="button"
                  onClick={() => setPreviewEraIndex((i) => (i + 1) % eras.length)}
                  className="w-full flex items-center justify-between rounded border border-[var(--gold)]/50 bg-[var(--gold)]/10 px-3 py-2 hover:border-[var(--gold)]/80 transition-colors cursor-pointer"
                >
                  <span className="text-sm font-semibold text-[var(--gold)]">{previewEra.key}</span>
                  <span className="font-mono text-xs text-[var(--gold)]">{previewEra.years}</span>
                </button>
                <p className="mt-1.5 text-[10px] text-[var(--muted)]">{t.home.preview.eraHint}</p>
              </div>
            </div>
            <div
              aria-hidden="true"
              className="absolute -inset-2 -z-10 rounded-xl blur-2xl opacity-30"
              style={{ background: "var(--green)" }}
            />
          </div>
        </div>

        <style>{`
          @keyframes speedlines {
            from { background-position: 0 0; }
            to { background-position: 300px 0; }
          }
        `}</style>
      </section>

      {/* ÉPOCAS */}
      <section id="epocas" className="mx-auto max-w-6xl px-4 sm:px-6 py-16 sm:py-24">
        <div className="flex items-end justify-between flex-wrap gap-4 mb-10">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--green)]">
              {t.home.erasSection.eyebrow}
            </span>
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl tracking-wide uppercase mt-2">
              {t.home.erasSection.title}
            </h2>
          </div>
          <p className="text-[var(--muted)] max-w-sm">
            {t.home.erasSection.description}
          </p>
        </div>

        {eras.map((era) => (
          <div
            key={era.key}
            className="rounded-xl border border-[var(--gold)]/30 bg-[var(--bg-alt)] p-5 sm:p-8 mt-6 hover:border-[var(--gold)]/60 transition-colors"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-2xl sm:text-3xl tracking-wide uppercase text-[var(--gold)]">
                  {era.key}
                </h3>
                <p className="font-mono text-sm text-[var(--muted)] mt-1">{era.years}</p>
              </div>
              <span className="font-mono text-xs font-bold text-[var(--bg)] bg-[var(--gold)] rounded px-2.5 py-1 uppercase">
                {t.common.status.available}
              </span>
            </div>
            <p className="mt-4 text-[var(--muted)] max-w-2xl">{t.eras[era.key].desc}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {era.horses.map((h) => (
                <span
                  key={h}
                  className="rounded-full border border-white/10 bg-black/20 px-3 py-1.5 text-sm text-[var(--text)] uppercase"
                >
                  {h}
                </span>
              ))}
            </div>
          </div>
        ))}

        <p className="mt-6 text-sm text-[var(--muted)] font-mono">
          {t.home.erasSection.moreSoon}
        </p>
      </section>

      {/* HALL DA FAMA */}
      <section className="bg-[var(--bg-alt)] border-y border-white/5">
        <div className="mx-auto max-w-6xl px-6 py-24">
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--green)]">
            {t.home.hall.eyebrow}
          </span>
          <h2 className="font-display text-4xl md:text-5xl tracking-wide uppercase mt-2 mb-10">
            {t.home.hall.title}
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {legends.map((h) => {
              const meta = t.legends[h.key];
              return (
                <div
                  key={h.key}
                  className="group rounded-xl border border-white/10 bg-[var(--bg)] p-5 hover:border-white/30 transition-colors flex flex-col"
                >
                  <div
                    className="rounded-lg flex items-center justify-center text-center px-3 py-3 mb-4 h-24 shrink-0 transition-transform group-hover:scale-[1.02]"
                    style={{
                      background: `linear-gradient(135deg, ${h.color}22, transparent)`,
                      border: `1px solid ${h.color}55`,
                    }}
                  >
                    <p
                      className="font-display text-lg leading-tight tracking-wide line-clamp-2"
                      style={{ color: h.color }}
                    >
                      “{meta.nickname}”
                    </p>
                  </div>
                  <p className="font-display text-lg tracking-wide">{h.key}</p>
                  <div className="mt-1 flex items-center gap-2 text-xs">
                    <span className="text-[var(--muted)]">{h.style}</span>
                    <span className="text-[var(--muted)]/40">·</span>
                    <span className="font-mono text-[var(--muted)]">{h.era}</span>
                  </div>
                  <p className="mt-3 text-sm text-[var(--muted)] leading-relaxed">
                    {meta.achievement}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* COMO JOGAR */}
      <section id="como-jogar" className="mx-auto max-w-6xl px-4 sm:px-6 py-16 sm:py-24">
        <span className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--green)]">
          {t.home.howSection.eyebrow}
        </span>
        <h2 className="font-display text-3xl sm:text-4xl md:text-5xl tracking-wide uppercase mt-2 mb-12">
          {t.home.howSection.title}
        </h2>
        <div className="grid md:grid-cols-2 gap-8">
          {steps.map((s, i) => (
            <div key={s.title} className="relative">
              <svg
                viewBox="0 0 24 24"
                className="h-10 w-10 fill-[var(--green)] mb-4 drop-shadow-[0_0_10px_rgba(22,193,114,0.4)]"
              >
                {s.icon}
              </svg>
              <h3 className="font-display text-xl sm:text-2xl tracking-wide uppercase">
                {s.title}
              </h3>
              <p className="mt-3 text-[var(--muted)] leading-relaxed">{s.desc}</p>
              {i < steps.length - 1 && (
                <span className="hidden md:block absolute top-5 -right-4 text-white/10 text-2xl">›</span>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* GRANDES PROVAS */}
      <section id="provas" className="bg-[var(--bg-alt)] border-y border-white/5">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-16 sm:py-24">
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--green)]">
            {t.home.racesSection.eyebrow}
          </span>
          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl tracking-wide uppercase mt-2 mb-10">
            {t.home.racesSection.title}
          </h2>
          <div className="grid sm:grid-cols-2 gap-5">
            {races.map((r) => (
              <div
                key={r.name}
                className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[var(--bg)] px-5 sm:px-6 py-4 sm:py-5 hover:border-[var(--green)]/40 transition-colors"
              >
                <div className="min-w-0">
                  <p className="font-display text-xl sm:text-2xl tracking-wide truncate">{r.name}</p>
                  <p className="text-sm text-[var(--muted)] mt-1">{r.place}</p>
                </div>
                <span className="shrink-0 font-mono text-xs font-bold text-[var(--bg)] bg-[var(--gold)] rounded px-2.5 py-1">
                  {r.tag}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA FINAL */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "repeating-linear-gradient(115deg, var(--green) 0px, var(--green) 2px, transparent 2px, transparent 90px)",
          }}
        />
        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 py-16 sm:py-24 text-center">
          <h2 className="font-display text-3xl sm:text-4xl md:text-6xl tracking-wide uppercase">
            {t.home.finalCta.title}
          </h2>
          <p className="mt-4 text-[var(--muted)] max-w-md mx-auto">
            {t.home.finalCta.desc}
          </p>
          <a
            href="/create"
            className="inline-block mt-8 rounded bg-[var(--green)] text-[var(--bg)] px-8 sm:px-10 py-3.5 sm:py-4 font-display text-lg sm:text-xl tracking-wide uppercase shadow-[0_0_30px_rgba(22,193,114,0.5)] hover:brightness-110 transition"
          >
            {t.home.finalCta.cta}
          </a>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/5">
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
