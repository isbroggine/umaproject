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
 * Mesma lógica do mock exibido na home, só que em página cheia.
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

// Épocas: chave estável (usada no dicionário e no localStorage) + ano + campo real.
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

export default function CriarCavalo() {
  const router = useRouter();
  const { t, format } = useI18n();
  const [sex, setSex] = useState<SexValue>("male");
  const [name, setName] = useState("");
  const [style, setStyle] = useState("Front-Runner");
  const [eraIndex, setEraIndex] = useState(0);
  const [created, setCreated] = useState(false);

  const era = eras[eraIndex];
  const canCreate = name.trim().length > 0;

  const sexes: { label: string; value: SexValue }[] = [
    { label: t.common.male, value: "male" },
    { label: t.common.female, value: "female" },
  ];

  useEffect(() => {
    const prev = document.documentElement.style.colorScheme;
    document.documentElement.style.colorScheme = "dark";
    return () => {
      document.documentElement.style.colorScheme = prev;
    };
  }, []);

  function handleCreate() {
    if (!canCreate) return;
    setCreated(true);
    const horse = { sex, name: name.trim(), style, eraIndex, eraName: era.key };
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
        <nav className="mx-auto max-w-5xl flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4">
          <Link href="/" className="flex items-center gap-2">
            <span className="h-8 w-8 rounded bg-[var(--green)] flex items-center justify-center shadow-[0_0_14px_rgba(22,193,114,0.6)] shrink-0">
              <span className="font-display text-[var(--bg)] text-sm">馬</span>
            </span>
            <span className="font-display text-lg sm:text-xl tracking-wide">
              UMA<span className="text-[var(--green)]">PROJECT</span>
            </span>
          </Link>
          <div className="flex items-center gap-3">
            <LanguageSwitcher />
            <Link
              href="/"
              className="text-sm font-semibold text-[var(--muted)] hover:text-[var(--text)] transition-colors"
            >
              {t.nav.back}
            </Link>
          </div>
        </nav>
      </header>

      <main className="mx-auto max-w-5xl px-4 sm:px-6 py-8 sm:py-14">
        <span className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--green)]">
          {t.create.step}
        </span>
        <h1 className="font-display text-3xl sm:text-4xl md:text-5xl tracking-wide uppercase mt-2">
          {t.create.title}
        </h1>
        <p className="mt-3 text-[var(--muted)] max-w-xl">
          {t.create.subtitle}
        </p>

        <div className="mt-10 grid lg:grid-cols-[1fr_360px] gap-8 items-start">
          {/* FORMULÁRIO */}
          <div className="rounded-xl border border-white/10 bg-[var(--bg-alt)] p-5 sm:p-6 md:p-8">
            {/* sexo */}
            <div>
              <p className="text-[11px] uppercase tracking-widest text-[var(--muted)] mb-2">{t.create.sex}</p>
              <div className="flex gap-2">
                {sexes.map((s) => (
                  <button
                    key={s.value}
                    type="button"
                    onClick={() => setSex(s.value)}
                    className={`flex-1 text-center rounded border py-3 text-sm transition-colors cursor-pointer ${
                      sex === s.value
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
            <div className="mt-6">
              <p className="text-[11px] uppercase tracking-widest text-[var(--muted)] mb-2">{t.create.name}</p>
              <div className="rounded border border-white/10 bg-black/20 px-3 py-3 focus-within:border-[var(--green)]/60 transition-colors">
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value.toUpperCase().slice(0, 18))}
                  maxLength={18}
                  placeholder={t.create.namePlaceholder}
                  className="w-full bg-transparent font-display text-xl tracking-wide outline-none placeholder:text-[var(--muted)]/60 cursor-text"
                />
              </div>
              <p className="mt-1.5 text-[10px] text-[var(--muted)]">{t.create.nameHint}</p>
            </div>

            {/* estilo */}
            <div className="mt-6">
              <p className="text-[11px] uppercase tracking-widest text-[var(--muted)] mb-2">{t.create.style}</p>
              <div className="grid grid-cols-2 gap-2">
                {styles.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setStyle(s)}
                    className={`text-center rounded border py-2.5 text-sm transition-colors cursor-pointer ${
                      s === style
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
            <div className="mt-6">
              <p className="text-[11px] uppercase tracking-widest text-[var(--muted)] mb-2">{t.create.era}</p>
              <div className="grid grid-cols-2 gap-2">
                {eras.map((e, i) => (
                  <button
                    key={e.key}
                    type="button"
                    onClick={() => setEraIndex(i)}
                    className={`flex items-center justify-between rounded border px-3 py-3 transition-colors cursor-pointer ${
                      i === eraIndex
                        ? "border-[var(--gold)]/70 bg-[var(--gold)]/10"
                        : "border-white/10 hover:border-white/25"
                    }`}
                  >
                    <span
                      className={`text-sm font-semibold ${
                        i === eraIndex ? "text-[var(--gold)]" : "text-[var(--text)]"
                      }`}
                    >
                      {e.key}
                    </span>
                    <span className="font-mono text-xs text-[var(--muted)]">{e.years}</span>
                  </button>
                ))}
              </div>
              <p className="mt-3 text-sm text-[var(--muted)] leading-relaxed">{t.eras[era.key].desc}</p>
            </div>

            <button
              type="button"
              onClick={handleCreate}
              disabled={!canCreate}
              className={`mt-8 w-full rounded font-display text-lg tracking-wide uppercase py-4 transition ${
                canCreate
                  ? "cursor-pointer bg-[var(--green)] text-[var(--bg)] shadow-[0_0_30px_rgba(22,193,114,0.5)] hover:brightness-110"
                  : "cursor-not-allowed bg-white/5 text-[var(--muted)]"
              }`}
            >
              {t.create.submit}
            </button>
            {!canCreate && (
              <p className="mt-2 text-xs text-[var(--muted)]">{t.create.submitHint}</p>
            )}
            {created && (
              <p className="mt-3 text-sm text-[var(--green)] font-semibold">
                {format(t.create.ready, { name })}
              </p>
            )}
          </div>

          {/* RESUMO + RIVAIS DA ÉPOCA */}
          <div className="space-y-5">
            <div className="rounded-xl border border-white/10 bg-[var(--bg-alt)] p-5 sm:p-6">
              <p className="text-[11px] uppercase tracking-widest text-[var(--muted)] mb-4">{t.create.summary}</p>
              <p className="font-display text-2xl tracking-wide break-words">
                {name || t.create.yourHorse}
              </p>
              <div className="mt-3 flex flex-wrap gap-2 text-xs">
                <span className="rounded-full border border-white/10 px-3 py-1 text-[var(--muted)]">
                  {sex === "male" ? t.common.male : t.common.female}
                </span>
                <span className="rounded-full border border-white/10 px-3 py-1 text-[var(--muted)]">{style}</span>
                <span className="rounded-full border border-[var(--gold)]/40 px-3 py-1 text-[var(--gold)]">
                  {era.key}
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-[var(--gold)]/30 bg-[var(--bg-alt)] p-5 sm:p-6">
              <p className="text-[11px] uppercase tracking-widest text-[var(--muted)] mb-1">
                {t.create.rivalsOfEra}
              </p>
              <p className="text-xs text-[var(--muted)] mb-4">
                {t.create.rivalsHint}
              </p>
              <div className="flex flex-wrap gap-2">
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
          </div>
        </div>
      </main>
    </div>
  );
}
