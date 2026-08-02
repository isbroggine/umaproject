# 🐎 UmaProject

Um jogo de corrida de cavalos **100% offline**, direto no navegador, inspirado no turfe japonês real da JRA. Crie seu próprio cavalo, escolha uma época histórica e dispute os Grandes Prêmios contra cavalos e resultados reais.

Projeto de fã, sem afiliação com a JRA.

## ✨ Features

- **Criação de cavalo**: escolha sexo (cavalo/égua), nome, estilo de corrida e época em que a história começa.
- **Épocas jogáveis**, cada uma com um calendário de corridas fiel à realidade (hipódromo, distância, concorrentes e vencedor real de cada prova):
  - **TTG** (1976–1978) — Tosho Boy, Ten Point e Green Grass.
  - **Golden Generation** (1995–1999) — Special Week, El Condor Pasa, Seiun Sky, Grass Wonder e cia.
  - **BNW Generation** (1992–1994) — Biwa Hayahide, Narita Taishin e Winning Ticket, o trio que dividiu a Tríplice Coroa de 1993.
- **Roleta de rival em destaque**: antes de cada corrida, sorteia quem será seu principal adversário na pista — com mais chance para quem venceu de verdade, mas upsets do hipódromo real também podem acontecer.
- **Simulação de corrida em tempo real**: todos os concorrentes do hipódromo real correm juntos, cada um com sua própria barra de progresso, gerando ultrapassagens realistas ao longo da prova.
- **Sistema de estilos de corrida** (Front-Runner, Pace-Chaser, Late-Surger, End-Closer): influencia tanto o formato da curva de ritmo de cada cavalo quanto o peso na sorte ponderada que decide a colocação final.
- **Estatísticas de carreira**: vitórias, vices, terceiros lugares, títulos conquistados e histórico de confrontos diretos contra cada rival.
- Sem instalação, sem cadastro, sem backend — todo o progresso fica salvo no `localStorage` do navegador.

## 🛠️ Tecnologias

- [Next.js](https://nextjs.org/) (App Router) + React
- TypeScript
- Tailwind CSS
- `next/font/google` (Anton, Inter, JetBrains Mono)

## 📁 Estrutura

```
app/
├── page.tsx          # Home / landing page (hero, épocas, hall da fama, como jogar)
├── create/
│   └── page.tsx       # Tela de criação de cavalo
└── race/
    └── page.tsx        # Simulador de corridas e tela de fim de carreira
```

## ▶️ Como jogar

1. Acesse a home e clique em **Jogar agora**.
2. Em **Criar cavalo**, escolha sexo, nome, estilo de corrida e época.
3. Em cada corrida do calendário: sorteie o rival em destaque na roleta e clique em **Correr!**.
4. Acompanhe a simulação ao vivo — o ranking se reorganiza conforme os cavalos se ultrapassam.
5. Ao final do calendário da época, veja as estatísticas completas da carreira do seu cavalo.

## 🧠 Sistema de estilos de corrida

Cada cavalo (jogador ou IA) tem um estilo que afeta a simulação de duas formas:

1. **Curva de ritmo** (`buildPaceCurve`): define em que trecho da corrida o cavalo acelera ou guarda energia.
   - `front` (Front-Runner): sai na frente e tenta segurar a ponta.
   - `pace` (Pace-Chaser): ritmo estável, colado no líder o tempo todo.
   - `late` (Late-Surger): guarda energia e dispara na segunda metade.
   - `end` (End-Closer): guarda ainda mais energia e dispara só no trecho final.
2. **Peso na colocação final** (`styleWeightBonus`): bônus/penalidade conforme o contexto do páreo — número de pontas disputando a ponta, tamanho do hipódromo e distância da prova (fechadores são favorecidos em provas de 2.400m+ e penalizados em provas curtas, por exemplo).

A colocação final de todos os concorrentes é decidida por uma amostragem ponderada sem reposição (**Plackett-Luce**), então o resultado da vida real pode se repetir ou não a cada corrida.

## ⚖️ Dificuldade

A força do jogador (`winChance`) cresce ao longo da carreira, começando mais acessível nas primeiras corridas e ficando mais desafiadora nos G1 tardios de cada época — sem nunca virar garantido.

## 🔧 Adicionando uma nova época

Para adicionar uma nova época/geração de cavalos:

1. Adicione a era em `eras` (`app/page.tsx` e `app/create/page.tsx`) com `name`, `years`, `status` e `horses`.
2. Adicione o calendário correspondente em `calendars` (`app/race/page.tsx`), na mesma posição de índice, com `field` (concorrentes reais + estilo) e `winner` (vencedor real) de cada corrida.

## 📄 Licença

Projeto de fã sem fins lucrativos. Todos os nomes de cavalos, provas e hipódromos referem-se a fatos históricos reais do turfe japonês, usados aqui apenas para fins de ambientação.