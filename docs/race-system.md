# Sistema de Corridas — UmaProject

Documentação completa do simulador de corridas do jogo. Este documento cobre
o modelo de dados, o loop de fases da corrida, a matemática por trás da
simulação (curvas de ritmo, pesos Plackett-Luce, bônus por estilo), o
balanceamento de dificuldade e a camada visual.

> Toda a lógica descrita aqui vive em `app/race/page.tsx`. Os efeitos
> visuais (shimmer, confetes, animações de pista) estão em
> `app/globals.css`. Este documento é o mapa mental do arquivo.

---

## Sumário

1. [Visão geral](#visão-geral)
2. [Modelo de dados](#modelo-de-dados)
3. [Fases da corrida](#fases-da-corrida)
4. [Estilos de corrida (front / pace / late / end)](#estilos-de-corrida)
5. [Curvas de ritmo (`PACE_KEYFRAMES`)](#curvas-de-ritmo)
6. [Amostragem Plackett-Luce](#amostragem-plackett-luce)
7. [Cálculo de pesos (jogador, rival, IA)](#cálculo-de-pesos)
8. [Bônus por estilo (`styleWeightBonus`)](#bônus-por-estilo)
9. [Determinação da colocação final + `finalProgress`](#determinação-da-colocação-final)
10. [Balanceamento e dificuldade](#balanceamento-e-dificuldade)
11. [Roleta do rival](#roleta-do-rival)
12. [Confrontos diretos (V-E-D)](#confrontos-diretos)
13. [Fidelidade histórica](#fidelidade-histórica)
14. [Camada visual](#camada-visual)
15. [Mapa de arquivos](#mapa-de-arquivos)

---

## Visão geral

O jogo simula corridas de turfe do JRA (Japan Racing Association),
recriando quatro eras clássicas do hipismo japonês:

| Era | Anos | Cavalos-símbolo |
|-----|------|-----------------|
| **TTG** | 1976-1978 | Tosho Boy, Ten Point, Green Grass |
| **Oguri Boom** | 1987-1990 | Oguri Cap, Tamamo Cross, Super Creek, Inari One |
| **BNW Generation** | 1992-1994 | Biwa Hayahide, Narita Taishin, Winning Ticket |
| **Golden Generation** | 1997-1999 | Special Week, Seiun Sky, El Condor Pasa, Grass Wonder |

Cada era tem um calendário de 7-10 corridas reais, com o hipódromo
**COMPLETO** de rivais reais em cada prova — de 5 até 21 cavalos —
e o vencedor real da vida real registrado. Todo o hipódromo corre
junto: cada cavalo tem sua própria barra de progresso e pode
ultrapassar ou ser ultrapassado durante a corrida.

O jogador escolhe (em `/create`) um cavalo com nome, sexo, estilo de
corrida e era. Depois em `/race`, disputa as provas do calendário
em ordem, uma de cada vez, contra os concorrentes históricos reais.

---

## Modelo de dados

### Tipos principais

```typescript
type StyleKey = "front" | "pace" | "late" | "end";

type FieldHorse = { name: string; style: StyleKey };

type Race = {
  name: string;         // "Satsuki Sho", "Tokyo Yushun (Derby)", ...
  year: number;         // 1976, 1993, 1998
  place: string;        // "Nakayama · 2.000m"
  tag: string;          // "G1", "G2", "Maiden"
  field: FieldHorse[];  // TODOS os concorrentes reais (nomes + estilos)
  winner: string;       // Quem realmente venceu na vida real
};

type Horse = {           // O cavalo do jogador (localStorage)
  sex: "Cavalo" | "Égua";
  name: string;
  style: string;         // texto livre, normalizado pra StyleKey
  eraIndex: number;      // índice do calendário (0=TTG, 1=Golden, 2=BNW, 3=Oguri Boom)
  eraName: string;
};
```

### Estrutura do calendário

```typescript
const calendars: Race[][] = [
  [ /* TTG (1976-1978) — 7 corridas */ ],
  [ /* Golden Generation (1997-1999) — 9 corridas */ ],
  [ /* BNW Generation (1992-1994) — 8 corridas */ ],
  [ /* Oguri Boom (1987-1990) — 10 corridas */ ],
];
```

`calendars[horse.eraIndex]` seleciona o calendário da era do cavalo.
`calendar[raceIndex]` é a prova atual. `raceIndex` avança de 0 até
`calendar.length - 1` conforme o jogador termina cada corrida.

---

## Fases da corrida

O estado da tela é controlado por um `Phase`:

```typescript
type Phase = "loading" | "intro" | "roulette" | "countdown"
           | "racing"  | "result" | "career";
```

Fluxo linear:

1. **`loading`** — Carrega `Horse` do `localStorage`. Se não achar,
   redireciona pra `/create`.
2. **`intro`** — Mostra a próxima prova (nome, ano, hipódromo,
   distância, tag G1/G2/Maiden). Botão "Sortear rival" muda pra
   `roulette`.
3. **`roulette`** — Sorteia o rival em destaque entre os cavalos do
   hipódromo real (24 passos com desaceleração exponencial). Os pesos
   da roleta favorecem quem realmente venceu a corrida na vida real
   (peso 3.0 vs 1.0), gerando resultados "sabidos" com folga pra
   surpresas.
4. **`countdown`** — Contagem 3 → 2 → 1 → GO com animação `race-countdown-pop`
   e overlay em tela cheia. 750ms por passo.
5. **`racing`** — Loop de `requestAnimationFrame` por 6600ms
   (`RACE_DURATION_MS`). A cada frame, atualiza a posição de cada cavalo
   em função de `t = elapsed / RACE_DURATION_MS` e da curva de ritmo do
   seu estilo. HUD ao vivo mostra a colocação atual do jogador.
6. **`result`** — Mostra a classificação final. Se o jogador venceu,
   dispara chuva de confete (80 partículas) e burst dourado. Botão
   "Próxima corrida" ou (na última prova) "Ver carreira".
7. **`career`** — Resumo de toda a carreira: vitórias/pódios, títulos
   G1 conquistados, confrontos diretos por rival (V-E-D).

Cleanup de timers/animations em `useEffect` cleanup pra evitar leaks
quando o componente desmonta durante uma corrida.

---

## Estilos de corrida

Os quatro estilos são adaptados dos termos reais do turfe japonês:

| Chave interna | Termo japonês | Estratégia real |
|---------------|---------------|-----------------|
| `front` | **逃げ** (Nige) | Toma a ponta na largada e briga pra segurar. Explode no início e "morre" na reta final quando os fechadores chegam. |
| `pace` | **先行** (Senko) | Cola atrás do líder (2-3 corpos), guarda um pouco de energia, dispara nos últimos 400m. Estilo mais versátil. |
| `late` | **差し** (Sashi) | Fica no meio do pelotão (7-9 posições atrás), começa a se mover na terceira curva, varre por fora na reta. |
| `end` | **追込** (Oikomi) | Bem lá atrás (12-15 corpos), solta o maior sprint de todos só nos últimos 300m. Alto risco, alta recompensa em provas longas. |

### Normalização de input

`normalizeStyle(raw)` aceita qualquer string (inclusive vinda do
`/create` em inglês ou português) e mapeia pra uma das 4 chaves:

```typescript
function normalizeStyle(raw) {
  const s = (raw ?? "").toLowerCase();
  if (s.includes("front") || s.includes("nige") || s.includes("ponta") || s.includes("fugit")) return "front";
  if (s.includes("late")  || s.includes("sashi") || s.includes("sustent") || s.includes("surg")) return "late";
  if (s.includes("end")   || s.includes("closer") || s.includes("oikomi") || s.includes("fecha")) return "end";
  return "pace"; // default
}
```

---

## Curvas de ritmo

O coração da simulação. Cada estilo tem uma **curva de multiplicador de
velocidade ao longo do tempo** (`t` de 0 a 1). Valores > 1 = correndo
acima do ritmo médio; valores < 1 = guardando energia.

```typescript
const PACE_KEYFRAMES: Record<StyleKey, [number, number][]> = {
  front: [
    [0,    1.60],   // explode na largada
    [0.20, 1.28],
    [0.50, 1.05],
    [0.75, 0.90],
    [0.88, 0.72],
    [0.95, 0.62],
    [1,    0.55],   // legs are gone
  ],
  pace: [
    [0,    1.22],   // pressiona a ponta
    [0.30, 1.14],
    [0.55, 1.00],
    [0.75, 1.02],
    [0.88, 1.20],   // kick sustentado
    [1,    1.12],
  ],
  late: [
    [0,    0.70],   // paciente
    [0.35, 0.80],
    [0.55, 0.98],
    [0.72, 1.35],   // move na 3ª curva
    [0.88, 1.55],
    [0.95, 1.40],
    [1,    1.15],
  ],
  end: [
    [0,    0.50],   // lá atrás observando
    [0.50, 0.60],
    [0.70, 0.95],
    [0.85, 1.75],   // SPRINT MÁXIMO
    [0.94, 1.95],
    [1,    1.40],
  ],
};
```

### Progresso normalizado por estilo

Simulando a integração dessas curvas, temos o **percentual de pista
percorrido** em cada momento por estilo:

| t | front | pace | late | end |
|---|-------|------|------|-----|
| 0.30 | 0.388 | 0.320 | 0.215 | 0.176 |
| 0.50 | 0.600 | 0.515 | 0.379 | 0.305 |
| 0.70 | 0.787 | 0.697 | 0.591 | 0.478 |
| 0.85 | 0.908 | 0.842 | 0.797 | 0.707 |
| 0.90 | 0.942 | 0.896 | 0.871 | 0.807 |
| 0.95 | 0.973 | 0.949 | 0.940 | 0.912 |
| 1.00 | 1.000 | 1.000 | 1.000 | 1.000 |

Observações:

- **No meio da corrida (t=0.5)**, um front está a 60% da pista enquanto
  um end mal passou de 30%. Diferença gigante — o front runner "parece"
  estar ganhando de lavada.
- **No topo da reta (t=0.85)**, o front ainda lidera com 91% vs 71% do
  end. Mas o gap começa a diminuir.
- **Reta final (t=0.85 → t=1.00)**, o front cobre só 9% do que falta,
  enquanto o end cobre 29%. **É aqui que acontecem as ultrapassagens.**

### `buildPaceCurve(style, jitter)`

Integra os keyframes num array de 101 amostras (0.01 de resolução),
depois normaliza pra que o último valor seja exatamente 1.0. Isso
garante que **todos os cavalos chegam a 1.0 em t=1.0** — a curva
determina o *caminho*, não o *destino* (o destino é `finalProgress`).

```typescript
function buildPaceCurve(style, jitter) {
  const kf = PACE_KEYFRAMES[style];
  const raw = [0]; let acc = 0;
  const dt = 1 / (CURVE_SAMPLES - 1);
  for (let i = 1; i < CURVE_SAMPLES; i++) {
    const t = i * dt;
    // wobble adiciona variação individual por cavalo (jitter ∈ [-0.16, 0.16])
    // pra que dois cavalos do mesmo estilo não corram idênticos
    const wobble = 1 + jitter * Math.sin(t * Math.PI * (1.6 + jitter));
    const speed = Math.max(0.15, sampleKeyframes(kf, t) * wobble);
    acc += speed * dt;
    raw.push(acc);
  }
  const total = raw[raw.length - 1] || 1;
  return raw.map(v => v / total); // normaliza pra ∈ [0, 1]
}
```

O `jitter` é sorteado por cavalo em `(Math.random() - 0.5) * 0.32`.
Amplitude alta o suficiente pra que dois `pace` chasers façam trajetórias
visivelmente diferentes.

### `progressFromCurve(curve, t)`

Retorna a posição normalizada em `t`, interpolando linearmente entre
as duas amostras mais próximas do array de 101 pontos. É chamado a
cada frame de `requestAnimationFrame` pra atualizar `progressMap`.

---

## Amostragem Plackett-Luce

A ordem de chegada é decidida por **amostragem ponderada sem
reposição** (algoritmo Plackett-Luce). Cada cavalo tem um `weight`
(força); a probabilidade de chegar em 1º é proporcional ao peso; a
probabilidade de chegar em 2º (dado quem foi 1º) é proporcional ao peso
entre os restantes; e assim por diante.

```typescript
function plackettLuceOrder<T extends { weight: number }>(items: T[]): T[] {
  const pool = [...items];
  const order: T[] = [];
  while (pool.length) {
    const total = pool.reduce((s, x) => s + x.weight, 0);
    let r = Math.random() * total;
    let idx = pool.length - 1;
    for (let i = 0; i < pool.length; i++) {
      r -= pool[i].weight;
      if (r <= 0) { idx = i; break; }
    }
    order.push(pool[idx]);
    pool.splice(idx, 1);
  }
  return order;
}
```

Propriedades importantes:

- **Determinístico dado os pesos + sorte**. O resultado NÃO é fixo — o
  favorito não vence sempre; e o azarão pode virar upset se der uma
  sequência favorável de números.
- **Chance de vitória** = `weight / Σ weights`. Se player tem peso 5.0
  num páreo com soma 20, tem 25% de chance de vencer.
- **A ordem de chegada é determinada em t=0** — as posições finais já
  estão decididas antes do primeiro frame da animação. A curva de ritmo
  só decide o *caminho* visual até o resultado pré-sorteado.

---

## Cálculo de pesos

### Jogador

```typescript
// Curva de força ao longo da carreira:
// começa competitivo (0.48) e sobe até 0.75 nas provas tardias.
const winChance = Math.min(0.48 + raceIndex * 0.045, 0.75);

playerWeight = Math.max(0.2,
  1.8                                      // base sólida
  + winChance * 5.0                        // curva de força da carreira
  + styleWeightBonus(playerStyle, ..., meters)
);
```

Progressão:
| `raceIndex` | `winChance` | Peso base + curva (sem estilo) |
|------|------|------|
| 0 | 0.48 | 4.20 |
| 3 | 0.615 | 4.88 |
| 6 | 0.75 (cap) | 5.55 |

### Rival em destaque

```typescript
rivalWeight = Math.max(0.2,
  2.0                                      // base mais forte que outros
  + Math.min(raceIndex * 0.09, 0.6)        // ganha força com a carreira
  + styleWeightBonus(rivalStyle, ..., meters)
);
```

O rival é sempre um dos concorrentes do hipódromo real (escolhido pela
roleta). Peso ~2.5-2.8 em média — abaixo do jogador, mas o suficiente
pra ser ameaça real.

### Outros concorrentes (IA de fundo)

```typescript
otherWeight = Math.max(0.2,
  0.55 + Math.random() * 0.3               // base ~0.55-0.85
  + styleWeightBonus(f.style, ..., meters)
);
```

Base intencionalmente mais baixa que jogador/rival pra concentrar a
briga na dupla protagonista + rivais com boa relação estilo/distância.

---

## Bônus por estilo

`styleWeightBonus(style, styleCounts, fieldSize, meters)` aplica
**estratégia real do turfe** ao peso de cada cavalo. Cada estilo tem
seu terreno favorito e sofre em condições contrárias.

### Front (逃げ)

```typescript
case "front": {
  const contested = styleCounts.front - 1;
  const base = contested === 0 ? 0.32 : -0.16 * contested;
  const dist = meters <= 1800 ? 0.10 : meters >= 3000 ? -0.20 : 0;
  return base + dist;
}
```

- **+0.32** se é o único ponta do páreo (comando total)
- **−0.16 por cada outro ponta** disputando a liderança (morte por briga)
- **+0.10** em provas curtas (≤1800m) — ponta segura bem
- **−0.20** em provas de 3000m+ — no Kikuka Sho a ponta sempre paga o preço

### Pace (先行)

```typescript
case "pace":
  return 0.22 + (meters >= 2200 && meters <= 2600 ? 0.06 : 0);
```

- **+0.22** de base — estilo estável, consistente
- **+0.06** extra nas clássicas de 2200-2600m (Derby, Arima)

### Late (差し)

```typescript
case "late": {
  const fieldBonus = Math.min(0.028 * fieldSize, 0.28);
  const distBonus = meters >= 2000 && meters <= 3000 ? 0.10 : -0.06;
  return 0.06 + fieldBonus + distBonus;
}
```

- **+0.06** base
- **+0.028 por concorrente** (até +0.28) — quanto mais gente na frente,
  mais alvos pra ultrapassar
- **+0.10** em 2000-3000m; **−0.06** fora disso

### End (追込)

```typescript
case "end": {
  if (meters >= 2800) return 0.50;
  if (meters >= 2400) return 0.36;
  if (meters >= 2000) return 0.16;
  if (meters >= 1800) return -0.06;
  return -0.32;
}
```

Escala dramática por distância:

| Distância | Bônus | Interpretação |
|-----------|-------|---------------|
| ≥ 2800m | **+0.50** | Kikuka Sho, Tenno Sho — território do closer |
| 2400-2799m | **+0.36** | Derby, Arima Kinen — muito bom |
| 2000-2399m | **+0.16** | Satsuki Sho — ok |
| 1800-1999m | **−0.06** | Yayoi Sho — arranca de longe |
| < 1800m | **−0.32** | Milha do Asahi Hai — sem pista pra converter |

---

## Determinação da colocação final

Após o Plackett-Luce decidir a ordem, cada cavalo recebe um
`finalProgress` — a posição normalizada onde ele "termina" na barra
visual no momento t=1.0.

```typescript
finalProgress = 1 - Math.pow(Math.max(0, rank - 1), 0.9) * 0.010;
```

Progressão:

| Rank | `finalProgress` | Distância do 1º |
|------|-----------------|-----------------|
| 1 | 1.000 | — |
| 2 | 0.990 | 1.0% |
| 3 | 0.981 | 1.9% |
| 5 | 0.965 | 3.5% |
| 10 | 0.928 | 7.2% |
| 15 | 0.892 | 10.8% |
| 21 | 0.852 | 14.8% |

**Por que comprimir?** No sistema antigo (`1 - (rank-1) * 0.02`), o
21º cavalo terminava a 40% do primeiro — parecia que nem tinha
completado a corrida. Com a compressão, o pelotão fica agrupado no
final, e as **ultrapassagens acontecem perto do wire**, como em
corridas reais.

### Cálculo do progresso a cada frame

```typescript
next[e.id] = e.finalProgress * progressFromCurve(e.curve, t);
```

- Em t=0.0, todos estão em 0
- Em t=1.0, cada um está em seu `finalProgress`
- Entre isso, a curva do estilo determina o caminho

### Exemplo de ultrapassagem no wire

Cenário: **rank 1 é um end closer**, **rank 2 é um front runner**.

| t | End (rank 1) | Front (rank 2) | Líder |
|---|--------------|----------------|-------|
| 0.50 | 0.305 | 0.594 | FRONT (por 29 corpos) |
| 0.70 | 0.478 | 0.779 | FRONT (por 30 corpos) |
| 0.85 | 0.707 | 0.899 | FRONT (por 19 corpos) |
| 0.90 | 0.807 | 0.933 | FRONT (por 13 corpos) |
| 0.95 | 0.912 | 0.963 | FRONT (por 5 corpos) |
| 0.98 | 0.968 | 0.980 | FRONT (por 1 corpo) |
| **1.00** | **1.000** | **0.990** | **END** — passou no wire! |

O front runner lidera 98% da corrida. O end closer ultrapassa nos
últimos 132ms (t=0.98 → t=1.00 em 6600ms). É dessa dinâmica que vem
o clima de "reta final elétrica".

---

## Balanceamento e dificuldade

### Chances de vitória por cenário

Simulando com estilo `pace` do jogador e distribuição média de estilos
no páreo, os pesos calculados dão as seguintes chances:

| Corrida | Field | Distância | Player% | Rival% | Combinado |
|---------|-------|-----------|---------|--------|-----------|
| Maiden (raceIdx=0) | 5 | 1.800m | 53.0% | 26.6% | **79.6%** |
| Asahi Hai (raceIdx=0) | 12 | 1.600m | 30.4% | 15.3% | **45.7%** |
| Yayoi Sho (raceIdx=1) | 11 | 2.000m | 30.9% | 15.4% | **46.3%** |
| Satsuki Sho (raceIdx=2) | 18 | 2.000m | 22.4% | 11.0% | **33.4%** |
| Derby (raceIdx=3) | 18 | 2.400m | 22.2% | 10.7% | **32.9%** |
| Kikuka Sho (raceIdx=4) | 18 | 3.000m | 23.5% | 11.4% | **34.8%** |
| Arima Kinen (raceIdx=5) | 14 | 2.500m | 28.1% | 13.4% | **41.6%** |
| Tenno Sho Spring (raceIdx=6) | 11 | 3.200m | 34.9% | 16.7% | **51.5%** |
| Takarazuka Kinen (raceIdx=7) | 14 | 2.200m | 29.3% | 14.2% | **43.5%** |

Diretrizes de design:

- **Pequenos hipódromos (Maiden, 4-6 cavalos)**: chance combinada ~75%
  — jogador é favorito, mas não garantido
- **Hipódromos médios (10-12 cavalos)**: chance combinada ~45% — briga
  boa
- **Grandes hipódromos (18-21 cavalos)**: chance combinada ~33% —
  cada corrida é um desafio
- **G1s tardios**: chance combinada 40-52% — clímax competitivo

O jogador tem em média **~2x a chance do rival** — clara vantagem, sem
garantir vitória. Foi calibrado assim de propósito: o usuário sente que
pode vencer, mas cada corrida grande vira uma comemoração.

### Alavancas de tuning

Se algum dia for necessário rebalancear:

| Alavanca | O que mexe | Efeito |
|----------|------------|--------|
| `winChance` base (0.48) | força inicial do jogador | ↑ = Maiden mais fácil |
| `winChance` teto (0.75) | força máxima do jogador | ↑ = G1s tardios mais fáceis |
| `winChance` multiplier (5.0) | escala do bônus por prova | ↑ = jogador domina progressivamente |
| Rival base (2.0) | força inicial do rival | ↑ = rival mais competitivo desde o começo |
| Rival cap (0.6) | força máxima ganha na carreira | ↑ = rival final mais duro |
| Outros base (0.55) | força de IA de fundo | ↓ = mais foco em player x rival |
| Outros random (0.3) | variância da IA de fundo | ↑ = mais upsets aleatórios |
| Style bonuses | matchup estilo × distância | ajusta quem prospera onde |

---

## Roleta do rival

Antes da corrida, uma "roleta" cicla pelos nomes do hipódromo real e
para em um deles — esse é o **rival em destaque** que ganha a cor
dourada e um peso extra na simulação.

```typescript
// 24 passos com desaceleração exponencial
const totalSteps = 24;
for (let step = 1; step <= totalSteps; step++) {
  const t = step / totalSteps;
  const delay = 35 + Math.pow(t, 2.2) * 340;  // acelera → freia
  // ... spinTimeout
}
```

**Pesos da roleta**: o vencedor real da corrida tem peso 3.0, os demais
peso 1.0. Isso não é determinístico, mas concentra o rival dourado nos
"cavalos históricos" — em geral, o rival sorteado terá sido o vencedor
real. Ainda assim, há chance real de o rival ser outro cavalo, o que
permite:

- **Cumprir a expectativa** (ganhar do vencedor real = feito histórico)
- **Criar narrativas alternativas** (jogador vs Ten Point em vez de vs
  Tosho Boy no Satsuki Sho 1976)

---

## Confrontos diretos

Ao final da carreira, o resumo mostra o histórico de **head-to-head**
por rival — quantas vezes o jogador venceu, empatou e perdeu contra
cada adversário.

```typescript
const headToHead = new Map<string, { faced: number; wins: number; draws: number }>();

for (const h of history) {
  const cur = headToHead.get(h.rival) ?? { faced: 0, wins: 0, draws: 0 };
  cur.faced += 1;
  const rivalStanding = h.standings.find(s => s.name === h.rival);
  const playerWon = h.position === 1;
  const rivalWon  = rivalStanding?.position === 1;

  if (playerWon)      cur.wins  += 1;  // Vitória: jogador chegou em 1º
  else if (!rivalWon) cur.draws += 1;  // Empate: nenhum dos dois venceu
  // (senão) Derrota: rival chegou em 1º e jogador não
  headToHead.set(h.rival, cur);
}
```

**Regras finais**:

- **V** (vitória): o jogador terminou em 1º
- **E** (empate): nem jogador nem rival terminaram em 1º (algum
  terceiro venceu)
- **D** (derrota): o rival terminou em 1º e o jogador não

Contabilizar empate corrige o falso-positivo antigo em que "chegar na
frente do rival mas sem vencer" era contado como vitória — o que não
correspondia a batê-lo na corrida.

Display: `{wins}V - {draws}E - {faced - wins - draws}D`

---

## Fidelidade histórica

Cada corrida do calendário tem o **hipódromo completo real** — todos os
cavalos que efetivamente correram na vida real, com o vencedor histórico
registrado no campo `winner`.

### Fontes

- **JBIS-Search** (www.jbis.jp) — versão inglesa do banco oficial do
  turfe japonês. Fonte primária pra hipódromos completos das eras
  Golden Generation e BNW.
- **Wikipedia** (versão japonesa) — pra corridas dos anos 70 (TTG),
  cujos dados a JBIS-Search não tem ("No results found" pra qualquer
  data pré-1980).
- **Registros da JRA** — pra estilos de corrida e resultados.

### Fatos curiosos capturados

- **Satsuki Sho 1976** — foi disputado em Tóquio (não em Nakayama)
  por causa de uma greve dos funcionários dos hipódromos. O `place`
  no calendário reflete isso.
- **Yayoi Sho 1993** — Biwa Hayahide **não** correu, apesar de ter
  competido com Winning Ticket e Narita Taishin em quase todas as
  outras provas do ano. Fica corretamente ausente do `field`.
- **Tenno Sho Spring 1994** — Foi em Hanshin (não em Kyoto) por causa
  de reforma no hipódromo de Kyoto. `place: "Hanshin · 3.200m"`.
- **Tenno Sho Spring 1978** — Ten Point não corre porque sofreu lesão
  fatal no Nihon Keizai Shinshun Hai em Jan/1978 e não voltou a
  competir. O `field` reflete a corrida sem ele.

### Distribuição de tamanhos

| Corrida | Field | Notas |
|---------|-------|-------|
| Kikuka Sho 1976 (TTG) | 21 | Maior hipódromo do jogo — a corrida onde o azarão Green Grass ganhou |
| Kikuka Sho 1993 (BNW) | 18 | Biwa Hayahide vence; Narita Taishin chega em 17º |
| Satsuki Sho 1993 (BNW) | 18 | Narita Taishin, Biwa Hayahide, Cyclennon Sheriff |
| Tokyo Yushun 1993 (BNW) | 18 | Vitória de Winning Ticket sobre Biwa Hayahide e Narita Taishin |
| Tenno Sho Spring 1978 (TTG) | 16 | Green Grass vence sem Ten Point |
| Arima Kinen 1976 (TTG) | 14 | Retorno de Tosho Boy |
| Arima Kinen 1993 (BNW) | 14 | Retorno épico de Tokai Teio após 364 dias parado |
| Takarazuka Kinen 1994 (BNW) | 14 | Biwa Hayahide em pleno auge |
| Tenno Sho Spring 1977 (TTG) | 13 | Ten Point conquista o primeiro G1 |
| Asahi Hai Sansai 1992 (BNW) | 12 | L-Way Win derrota Biwa Hayahide (única derrota da carreira dele) |
| Yayoi Sho 1993 (BNW) | 11 | Winning Ticket vence |
| Tenno Sho Spring 1994 (BNW) | 11 | Biwa Hayahide sobre Narita Taishin |
| Arima Kinen 1977 (TTG) | 8 | Grande final TTG — Ten Point vence, Tosho Boy 2º, Green Grass 3º |
| Takarazuka Kinen 1977 (TTG) | 6 | Tosho Boy 1, Ten Point 2, Green Grass 3 |
| Three-Year-Old Maiden (Golden) | 2 | Tsurumaru Tsuyoshi vs T.M. Tiger |

---

## Camada visual

### Layout adaptativo do Leaderboard

Com hipódromos variando de 2 a 21 cavalos, o Leaderboard usa altura de
linha (`rowH`) dinâmica pra caber tudo na viewport sem scroll:

```typescript
const trackBudget = Math.min(TRACK_MAX_PX, viewportH * TRACK_MAX_VH);
const rowH = Math.max(
  ROW_H_MIN,
  Math.min(ROW_H_MAX, Math.floor(trackBudget / count))
);
const compact = rowH < 46;
const ultraCompact = rowH < 34;
```

Constantes:
- `TRACK_MAX_VH = 0.60` — pista ocupa no máximo 60vh
- `TRACK_MAX_PX = 620` — hard cap em desktop
- `ROW_H_MAX = 68px` — hipódromos pequenos ganham lanes generosas
- `ROW_H_MIN = 26px` — cabe mesmo com 21 cavalos

Três modos de layout:

1. **Normal** (`rowH ≥ 46`) — duas linhas por lane: nome+meters em cima,
   barra de progresso embaixo. Usado com ≤ 8-10 cavalos.
2. **Compacto** (`rowH < 46`) — linha única: `[pos] [nome] [barra + emoji]`.
   Usado com 12-15 cavalos.
3. **Ultra-compacto** (`rowH < 34`) — mesma linha única, mas com texto e
   barra ainda menores. Usado com 18-21 cavalos.

Viewport é rastreada por `useState + resize listener`, então o layout
responde a rotação de tela e mudanças de tamanho.

### Efeitos CSS (em `app/globals.css`)

Todas as animações da tela de corrida estão nas keyframes:

| Animação | Uso |
|----------|-----|
| `race-shimmer` | Brilho movendo na barra de progresso |
| `race-track-bg` | Fundo animado da pista (linhas passando) |
| `race-pulse-glow` (verde) | Glow pulsante na barra do jogador |
| `race-pulse-gold` | Glow pulsante na barra do rival |
| `race-horse-runner` | Bobbing do emoji do cavalo (subindo/descendo) |
| `race-countdown-pop` | Números 3/2/1 aparecendo e desaparecendo |
| `race-countdown-go` | "GO!" com burst final |
| `race-finish-line` | Linha de chegada piscando |
| `race-finish-line-pattern` | Xadrez da linha de chegada |
| `race-scanline` | Linha verde escaneando a pista (efeito "scanner") |
| `race-confetti-fall` | Partículas de confete caindo (80 em vitória) |
| `race-victory-burst` | Círculo dourado expandindo na vitória |
| `race-roulette-flash` | Brilho do nome na roleta ao acelerar |

Confetes: 80 partículas em cores variadas (`CONFETTI_COLORS`), com
`delay` e `duration` aleatórios pra visual orgânico. Só dispara se o
jogador terminar em 1º.

### Cores do sistema

Do design da página:

- `--green: #16C172` — jogador, "correndo", HUD ao vivo
- `--gold: #FFC542` — rival, vitória, líder da corrida
- `--crimson: #FF4D5E` — indicador "AO VIVO"
- `--text: #F3F6FA` — texto principal
- `--muted: #8890A0` — texto secundário

---

## Mapa de arquivos

```
app/
├── race/
│   └── page.tsx          ← TODA a lógica de corrida vive aqui
│                           (~1600 linhas: tipos, calendars, simulação,
│                           componentes React, efeitos, resultados)
├── create/
│   └── page.tsx          ← Criação do cavalo (nome, sexo, estilo, era)
├── layout.tsx            ← Root layout (fontes, html/body)
├── globals.css           ← Animações CSS (race-*, keyframes, patterns)
└── page.tsx              ← Landing page

docs/
└── sistema-de-corridas.md  ← Este documento
```

### Onde mexer no que

- **Adicionar corrida nova a um calendário** → `calendars` em
  `app/race/page.tsx` (linhas ~240-790)
- **Rebalancear dificuldade** → função `actuallyStartRace()` (pesos do
  player/rival/outros) e `winChance` (linha ~1014)
- **Mudar curvas de estilo** → `PACE_KEYFRAMES` (linha ~100)
- **Mudar bônus por estilo × distância** → `styleWeightBonus()` (linha ~166)
- **Mudar compressão do finish** → cálculo de `finalProgress` (linha ~1067)
- **Mudar animações/efeitos visuais** → `app/globals.css`
- **Mudar layout do leaderboard** → função `Leaderboard()` em
  `app/race/page.tsx` (linha ~1234)
- **Mudar duração da corrida** → constante `RACE_DURATION_MS` (linha ~808)
