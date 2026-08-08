"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Anton, Inter, JetBrains_Mono } from "next/font/google";

/**
 * UmaProject — Página "Criar cavalo"
 * Mesma lógica do mock exibido na home, só que em página cheia.
 * Os rivais mostrados mudam de acordo com a época escolhida — a lista
 * de rivais por época já existe aqui (era.horses); essa é a mesma
 * lista usada como campo completo de concorrentes nas corridas de
 * /race, onde todas elas correm juntas com o jogador.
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

const sexes: { label: string; value: "Cavalo" | "Égua" }[] = [
  { label: "Cavalo", value: "Cavalo" },
  { label: "Égua", value: "Égua" },
];

// TODO: quando as corridas forem implementadas, cada nome aqui deve
// virar um oponente de verdade (stats, estilo, etc). Por enquanto é
// só a lista de rivais que representa cada época.
const eras = [
  {
    name: "TTG",
    years: "1976 – 1978",
    status: "Disponível",
    desc: "O trio que definiu os anos 70 do turfe japonês: Tosho Boy, Ten Point e Green Grass, cujas iniciais formam o termo até hoje usado para descrever essa rivalidade histórica.",
    horses: ["Tosho Boy", "Ten Point", "Green Grass"],
  },
  {
    name: "Golden Generation",
    years: "1995 – 1999",
    status: "Disponível",
    desc: "A geração nascida em 1995 que dominou os classicos de 1998 e é considerada, até hoje, a mais forte da história da JRA.",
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
    name: "BNW Generation",
    years: "1992 – 1994",
    status: "Disponível",
    desc: "Biwa Hayahide, Narita Taishin e Winning Ticket — o trio que dividiu a Tríplice Coroa de 1993 entre si e protagonizou uma das rivalidades mais lembradas do turfe japonês.",
    horses: ["Biwa Hayahide", "Narita Taishin", "Winning Ticket"],
  },
  {
    name: "Oguri Boom",
    years: "1987 – 1990",
    status: "Disponível",
    desc: "Oguri Cap surgiu no interior (Kasamatsu, NAR) e explodiu ao chegar à JRA em 1988, criando o 'Oguri Boom' que popularizou o turfe japonês. Duelou com Tamamo Cross, Super Creek e Inari One antes de encerrar a carreira num Arima Kinen épico em 1990 sob a monta de Yutaka Take.",
    horses: ["Oguri Cap", "Tamamo Cross", "Super Creek", "Inari One"],
  },
];

export default function CriarCavalo() {
  const router = useRouter();
  const [sex, setSex] = useState<"Cavalo" | "Égua">("Cavalo");
  const [name, setName] = useState("");
  const [style, setStyle] = useState("Front-Runner");
  const [eraIndex, setEraIndex] = useState(0); // TTG
  const [created, setCreated] = useState(false);

  const era = eras[eraIndex];
  const canCreate = name.trim().length > 0;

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

  function handleCreate() {
    if (!canCreate) return;
    setCreated(true);
    const horse = { sex, name: name.trim(), style, eraIndex, eraName: era.name };
    window.localStorage.setItem("umaproject:horse", JSON.stringify(horse));
    // pequena pausa só pra mostrar a confirmação antes de seguir pra pista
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
          <Link
            href="/"
            className="text-sm font-semibold text-[var(--muted)] hover:text-[var(--text)] transition-colors"
          >
            ← Voltar
          </Link>
        </nav>
      </header>

      <main className="mx-auto max-w-5xl px-4 sm:px-6 py-8 sm:py-14">
        <span className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--green)]">
          Passo 1 de 1
        </span>
        <h1 className="font-display text-3xl sm:text-4xl md:text-5xl tracking-wide uppercase mt-2">
          Crie seu cavalo
        </h1>
        <p className="mt-3 text-[var(--muted)] max-w-xl">
          Escolha o sexo, dê um nome, defina o estilo de corrida e a época em
          que a história dele começa. Os rivais da sua época aparecem ao lado.
        </p>

        <div className="mt-10 grid lg:grid-cols-[1fr_360px] gap-8 items-start">
          {/* FORMULÁRIO */}
          <div className="rounded-xl border border-white/10 bg-[var(--bg-alt)] p-5 sm:p-6 md:p-8">
            {/* sexo */}
            <div>
              <p className="text-[11px] uppercase tracking-widest text-[var(--muted)] mb-2">Sexo</p>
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
              <p className="text-[11px] uppercase tracking-widest text-[var(--muted)] mb-2">Nome</p>
              <div className="rounded border border-white/10 bg-black/20 px-3 py-3 focus-within:border-[var(--green)]/60 transition-colors">
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value.toUpperCase().slice(0, 18))}
                  maxLength={18}
                  placeholder="NOME DO CAVALO"
                  className="w-full bg-transparent font-display text-xl tracking-wide outline-none placeholder:text-[var(--muted)]/60 cursor-text"
                />
              </div>
              <p className="mt-1.5 text-[10px] text-[var(--muted)]">Até 18 caracteres</p>
            </div>

            {/* estilo */}
            <div className="mt-6">
              <p className="text-[11px] uppercase tracking-widest text-[var(--muted)] mb-2">Estilo de corrida</p>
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
              <p className="text-[11px] uppercase tracking-widest text-[var(--muted)] mb-2">Época</p>
              <div className="grid grid-cols-2 gap-2">
                {eras.map((e, i) => (
                  <button
                    key={e.name}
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
                      {e.name}
                    </span>
                    <span className="font-mono text-xs text-[var(--muted)]">{e.years}</span>
                  </button>
                ))}
              </div>
              <p className="mt-3 text-sm text-[var(--muted)] leading-relaxed">{era.desc}</p>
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
              ▶ Criar cavalo
            </button>
            {!canCreate && (
              <p className="mt-2 text-xs text-[var(--muted)]">Dê um nome ao seu cavalo para continuar.</p>
            )}
            {created && (
              <p className="mt-3 text-sm text-[var(--green)] font-semibold">
                {name} está pronto! Indo para a primeira corrida...
              </p>
            )}
          </div>

          {/* RESUMO + RIVAIS DA ÉPOCA */}
          <div className="space-y-5">
            <div className="rounded-xl border border-white/10 bg-[var(--bg-alt)] p-5 sm:p-6">
              <p className="text-[11px] uppercase tracking-widest text-[var(--muted)] mb-4">Resumo</p>
              <p className="font-display text-2xl tracking-wide break-words">
                {name || "SEU CAVALO"}
              </p>
              <div className="mt-3 flex flex-wrap gap-2 text-xs">
                <span className="rounded-full border border-white/10 px-3 py-1 text-[var(--muted)]">{sex}</span>
                <span className="rounded-full border border-white/10 px-3 py-1 text-[var(--muted)]">{style}</span>
                <span className="rounded-full border border-[var(--gold)]/40 px-3 py-1 text-[var(--gold)]">
                  {era.name}
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-[var(--gold)]/30 bg-[var(--bg-alt)] p-5 sm:p-6">
              <p className="text-[11px] uppercase tracking-widest text-[var(--muted)] mb-1">
                Rivais desta época
              </p>
              <p className="text-xs text-[var(--muted)] mb-4">
                Muda automaticamente com a época escolhida — todos eles correm juntos com você.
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