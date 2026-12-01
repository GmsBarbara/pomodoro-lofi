# Sakura · Pomodoro com lofi

App de foco com o método Pomodoro, feito em **React Native + Expo** e **TypeScript**. Uma cerejeira cresce a cada pomodoro do ciclo e floresce na pausa longa. Um player de lofi toca junto com o foco.

**Teste no navegador:** https://gmsbarbara.github.io/pomodoro-lofi/

## O que o app faz

- Ciclo completo: foco, pausas curtas e pausa longa depois de N pomodoros, com durações ajustáveis.
- Cerejeira em SVG que cresce com o ciclo: galhos aparecem durante os focos, flores abrem e as pétalas caem nas pausas.
- Player do YouTube integrado. Por padrão toca a live do canal Lofi Girl, e aceita qualquer link de vídeo, live ou canal.
- O lofi começa sozinho quando o foco começa e para nas pausas. Dá para desligar isso nos ajustes.
- Notificação quando a etapa termina, mesmo com o app em segundo plano, além de vibração e tela acesa durante o foco.
- Resumo do dia: pomodoros concluídos, minutos de foco e dias seguidos. Fica salvo no aparelho.
- Funciona no Android, no iOS e na web.

## Decisões técnicas

- **Regra do timer isolada**: todo o ciclo é um reducer puro (`src/domain/timer.ts`), sem React. É fácil de testar e não tem efeito colateral.
- **Tempo pelo horário de término**: o timer guarda quando a etapa acaba, e não decrementa segundos. Assim ele não atrasa quando o app vai para segundo plano ou o celular trava a tela.
- **Código por plataforma**: o player e os avisos têm uma versão nativa (`.tsx`/`.ts`) e uma web (`.web.tsx`/`.web.ts`). O Metro escolhe a certa no build.
- **Player sem biblioteca extra**: o iframe oficial do YouTube é controlado pela API de mensagens (`postMessage`). No celular ele roda dentro de uma WebView.

## Estrutura

```
src/
  domain/      regras do timer e do histórico (TypeScript puro)
  hooks/       usePomodoro: relógio, persistência, notificações
  components/  cerejeira, anel do timer, trilha do ciclo, player, ajustes
  lib/         armazenamento e avisos (nativo e web)
  screens/     tela principal
tests/         testes de regra e de tela (Jest + Testing Library)
```

## Rodando

```bash
npm install
npx expo start        # abre no Expo Go, emulador ou navegador
npm test              # testes
npm run lint          # ESLint
npm run typecheck     # TypeScript
npm run build:web     # gera a versão web em dist/
```

O GitHub Actions roda lint, tipos e testes a cada push. Na `main`, ele também publica a versão web no GitHub Pages.

## Stack

React Native 0.88 · Expo SDK 58 · TypeScript · react-native-svg · Animated · AsyncStorage · expo-notifications · Jest · Testing Library · GitHub Actions
