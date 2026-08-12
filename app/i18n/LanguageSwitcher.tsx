"use client";

import { useEffect, useRef, useState } from "react";
import { useI18n } from "./context";
import { LOCALES, type Locale } from "./types";

type FlagProps = { className?: string };

// Bandeiras estilizadas em SVG — simples o suficiente pra ficarem nítidas
// no tamanho de um chip de nav, mas reconhecíveis.

function BrazilFlag({ className }: FlagProps) {
  return (
    <svg viewBox="0 0 20 14" className={className} aria-hidden="true">
      <rect width="20" height="14" fill="#009c3b" />
      <polygon points="10,1.5 18.5,7 10,12.5 1.5,7" fill="#ffdf00" />
      <circle cx="10" cy="7" r="2.4" fill="#002776" />
      <path d="M7.7,6.7 Q10,5.9 12.3,6.7" stroke="#ffffff" strokeWidth="0.35" fill="none" />
    </svg>
  );
}

function USFlag({ className }: FlagProps) {
  return (
    <svg viewBox="0 0 20 14" className={className} aria-hidden="true">
      <rect width="20" height="14" fill="#b22234" />
      {[1, 3, 5, 7, 9, 11].map((y) => (
        <rect key={y} x="0" y={y} width="20" height="1.08" fill="#ffffff" />
      ))}
      <rect width="9" height="7.56" fill="#3c3b6e" />
      <g fill="#ffffff">
        {[0, 1, 2, 3].map((row) =>
          [0, 1, 2, 3, 4].map((col) => (
            <circle
              key={`${row}-${col}`}
              cx={0.9 + col * 1.7}
              cy={0.95 + row * 1.85}
              r="0.35"
            />
          ))
        )}
      </g>
    </svg>
  );
}

function MexicoFlag({ className }: FlagProps) {
  return (
    <svg viewBox="0 0 20 14" className={className} aria-hidden="true">
      <rect x="0" width="6.67" height="14" fill="#006847" />
      <rect x="6.67" width="6.67" height="14" fill="#ffffff" />
      <rect x="13.33" width="6.67" height="14" fill="#ce1126" />
      {/* Simplificação do brasão: um pequeno anel marrom com uma silhueta */}
      <circle cx="10" cy="7" r="1.9" fill="none" stroke="#6c3b1a" strokeWidth="0.35" />
      <path
        d="M8.4,7.2 Q10,5.4 11.6,7.2 Q10.6,7.9 10,7.5 Q9.4,7.9 8.4,7.2 Z"
        fill="#6c3b1a"
      />
      <path d="M9.9,8.4 Q10,9 10.4,9.2" stroke="#006847" strokeWidth="0.35" fill="none" />
    </svg>
  );
}

function FranceFlag({ className }: FlagProps) {
  return (
    <svg viewBox="0 0 20 14" className={className} aria-hidden="true">
      <rect x="0" width="6.67" height="14" fill="#0055a4" />
      <rect x="6.67" width="6.67" height="14" fill="#ffffff" />
      <rect x="13.33" width="6.67" height="14" fill="#ef4135" />
    </svg>
  );
}

function GermanyFlag({ className }: FlagProps) {
  return (
    <svg viewBox="0 0 20 14" className={className} aria-hidden="true">
      <rect y="0" width="20" height="4.67" fill="#000000" />
      <rect y="4.67" width="20" height="4.67" fill="#dd0000" />
      <rect y="9.33" width="20" height="4.67" fill="#ffce00" />
    </svg>
  );
}

function ItalyFlag({ className }: FlagProps) {
  return (
    <svg viewBox="0 0 20 14" className={className} aria-hidden="true">
      <rect x="0" width="6.67" height="14" fill="#008c45" />
      <rect x="6.67" width="6.67" height="14" fill="#f4f5f0" />
      <rect x="13.33" width="6.67" height="14" fill="#cd212a" />
    </svg>
  );
}

type LocaleMeta = { code: Locale; label: string; Flag: (p: FlagProps) => React.JSX.Element };

const LOCALE_META: LocaleMeta[] = [
  { code: "pt-BR", label: "Português (BR)", Flag: BrazilFlag },
  { code: "en", label: "English", Flag: USFlag },
  { code: "es", label: "Español", Flag: MexicoFlag },
  { code: "fr", label: "Français", Flag: FranceFlag },
  { code: "de", label: "Deutsch", Flag: GermanyFlag },
  { code: "it", label: "Italiano", Flag: ItalyFlag },
];

export function LanguageSwitcher({ align = "right" }: { align?: "left" | "right" }) {
  const { locale, setLocale, t } = useI18n();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const current = LOCALE_META.find((l) => l.code === locale) ?? LOCALE_META[0];
  const Current = current.Flag;

  useEffect(() => {
    if (!open) return;
    function onDoc(e: MouseEvent) {
      if (!rootRef.current) return;
      if (e.target instanceof Node && !rootRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t.language.label}
        className="inline-flex items-center gap-1.5 rounded border border-white/10 bg-white/[0.03] px-2 py-1.5 text-xs font-mono uppercase tracking-widest text-[var(--muted)] hover:border-white/25 hover:text-[var(--text)] transition-colors cursor-pointer"
      >
        <Current className="h-3.5 w-5 rounded-[2px] shadow-[0_0_0_1px_rgba(0,0,0,0.35)]" />
        <span className="hidden sm:inline">{current.code.split("-")[0]}</span>
        <svg width="10" height="10" viewBox="0 0 12 12" aria-hidden="true" className="opacity-60">
          <path d="M2 4 L6 8 L10 4" stroke="currentColor" strokeWidth="1.5" fill="none" />
        </svg>
      </button>

      {open && (
        <ul
          role="listbox"
          className={`absolute z-[9999] mt-2 min-w-[190px] rounded-lg border border-white/10 bg-[var(--bg-alt,#12161D)] p-1 shadow-[0_10px_40px_rgba(0,0,0,0.6)] ${
            align === "right" ? "right-0" : "left-0"
          }`}
        >
          {LOCALE_META.map(({ code, label, Flag }) => {
            const selected = code === locale;
            return (
              <li key={code}>
                <button
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => {
                    setLocale(code);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center gap-2.5 rounded px-2.5 py-2 text-left text-sm transition-colors cursor-pointer ${
                    selected
                      ? "bg-[var(--green,#16C172)]/10 text-[var(--green,#16C172)]"
                      : "text-[var(--text,#F3F6FA)] hover:bg-white/5"
                  }`}
                >
                  <Flag className="h-4 w-6 rounded-[2px] shadow-[0_0_0_1px_rgba(0,0,0,0.35)] shrink-0" />
                  <span className="flex-1">{label}</span>
                  {selected && (
                    <span
                      aria-hidden="true"
                      className="text-[var(--green,#16C172)] text-xs font-bold"
                    >
                      ✓
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
