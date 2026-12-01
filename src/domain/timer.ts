export type Mode = "foco" | "pausaCurta" | "pausaLonga";

export type Settings = {
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  /** Quantos pomodoros até a pausa longa. */
  rounds: number;
  /** Começa a próxima etapa sozinho quando a atual termina. */
  autoStart: boolean;
  /** Toca o lofi automaticamente durante o foco. */
  lofiOnFocus: boolean;
  lofiUrl: string;
};

export type TimerState = {
  mode: Mode;
  settings: Settings;
  /** Tempo restante em ms enquanto pausado. */
  remaining: number;
  /** Horário (ms) em que a etapa termina, se estiver rodando. */
  endsAt: number | null;
  /** Pomodoros de foco concluídos no ciclo atual. */
  completed: number;
  /** Etapa que acabou de terminar, para quem observa registrar no histórico. */
  finished: { mode: Mode; minutes: number; at: number } | null;
};

export type TimerAction =
  | { type: "start"; now: number }
  | { type: "pause"; now: number }
  | { type: "tick"; now: number }
  | { type: "reset" }
  | { type: "skip"; now: number }
  | { type: "setMode"; mode: Mode }
  | { type: "restartCycle" }
  | { type: "updateSettings"; settings: Partial<Settings> };

/** Live do canal Lofi Girl: o endereço continua valendo mesmo quando a transmissão reinicia. */
export const DEFAULT_LOFI_URL = "https://www.youtube.com/channel/UCSJ4gkVC6NrvII8umztf0Ow/live";

export const defaultSettings: Settings = {
  focusMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  rounds: 4,
  autoStart: false,
  lofiOnFocus: true,
  lofiUrl: DEFAULT_LOFI_URL,
};

const MINUTE = 60_000;

export const modeLabel: Record<Mode, string> = {
  foco: "Foco",
  pausaCurta: "Pausa curta",
  pausaLonga: "Pausa longa",
};

export function durationOf(mode: Mode, settings: Settings): number {
  const minutes =
    mode === "foco"
      ? settings.focusMinutes
      : mode === "pausaCurta"
        ? settings.shortBreakMinutes
        : settings.longBreakMinutes;
  return minutes * MINUTE;
}

export function createTimer(settings: Settings = defaultSettings): TimerState {
  return {
    mode: "foco",
    settings,
    remaining: durationOf("foco", settings),
    endsAt: null,
    completed: 0,
    finished: null,
  };
}

export function isRunning(state: TimerState): boolean {
  return state.endsAt !== null;
}

/** Tempo restante em ms, considerando o relógio quando está rodando. */
export function remainingAt(state: TimerState, now: number): number {
  return state.endsAt === null ? state.remaining : Math.max(0, state.endsAt - now);
}

/** Quanto da etapa atual já passou, de 0 a 1. */
export function progressAt(state: TimerState, now: number): number {
  const total = durationOf(state.mode, state.settings);
  return total === 0 ? 1 : 1 - remainingAt(state, now) / total;
}

/**
 * Quanto a cerejeira cresceu no ciclo, de 0 a 1.
 * Cada pomodoro de foco é uma fatia; na pausa longa ela está completa.
 */
export function growthAt(state: TimerState, now: number): number {
  if (state.mode === "pausaLonga") return 1;
  const current = state.mode === "foco" ? progressAt(state, now) : 0;
  return Math.min(1, (state.completed + current) / state.settings.rounds);
}

export function nextMode(mode: Mode, completed: number, rounds: number): Mode {
  if (mode !== "foco") return "foco";
  return completed > 0 && completed % rounds === 0 ? "pausaLonga" : "pausaCurta";
}

/** Fecha a etapa atual e prepara a próxima. */
function finish(state: TimerState, now: number): TimerState {
  const { mode, settings } = state;
  const completed = mode === "foco" ? state.completed + 1 : mode === "pausaLonga" ? 0 : state.completed;
  const next = nextMode(mode, completed, settings.rounds);
  const duration = durationOf(next, settings);
  return {
    ...state,
    mode: next,
    completed,
    remaining: duration,
    endsAt: settings.autoStart ? now + duration : null,
    finished: { mode, minutes: durationOf(mode, settings) / MINUTE, at: now },
  };
}

export function timerReducer(state: TimerState, action: TimerAction): TimerState {
  switch (action.type) {
    case "start":
      if (isRunning(state)) return state;
      return { ...state, endsAt: action.now + state.remaining, finished: null };

    case "pause":
      if (!isRunning(state)) return state;
      return { ...state, remaining: remainingAt(state, action.now), endsAt: null };

    case "tick":
      if (!isRunning(state) || remainingAt(state, action.now) > 0) return state;
      return finish(state, action.now);

    case "skip":
      return { ...finish(state, action.now), finished: null };

    case "reset":
      return { ...state, remaining: durationOf(state.mode, state.settings), endsAt: null, finished: null };

    case "setMode":
      return {
        ...state,
        mode: action.mode,
        remaining: durationOf(action.mode, state.settings),
        endsAt: null,
        finished: null,
      };

    case "restartCycle":
      return { ...createTimer(state.settings) };

    case "updateSettings": {
      const settings = { ...state.settings, ...action.settings };
      const completed = Math.min(state.completed, settings.rounds - 1);
      // Mudar a duração só reinicia a etapa se ela estiver parada no começo.
      const untouched = !isRunning(state) && state.remaining === durationOf(state.mode, state.settings);
      return {
        ...state,
        settings,
        completed,
        remaining: untouched ? durationOf(state.mode, settings) : state.remaining,
      };
    }
  }
}

export function formatClock(ms: number): string {
  const totalSeconds = Math.ceil(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export type YoutubeSource = { kind: "video" | "channel"; id: string };

/** Entende links do YouTube: watch, youtu.be, embed, live, shorts, canal ou só o id do vídeo. */
export function parseYoutube(input: string): YoutubeSource | null {
  const value = input.trim();
  if (/^[\w-]{11}$/.test(value)) return { kind: "video", id: value };
  const channel = value.match(/(?:channel\/|[?&]channel=)(UC[\w-]{22})/);
  if (channel) return { kind: "channel", id: channel[1] };
  const video = value.match(/(?:[?&]v=|youtu\.be\/|embed\/|live\/|shorts\/)([\w-]{11})(?![\w-])/);
  return video ? { kind: "video", id: video[1] } : null;
}

/** Endereço do player embutido, com a API de comandos ligada (play e pause por mensagem). */
export function embedUrl(source: YoutubeSource): string {
  const params = "enablejsapi=1&rel=0&playsinline=1";
  return source.kind === "channel"
    ? `https://www.youtube.com/embed/live_stream?channel=${source.id}&${params}`
    : `https://www.youtube.com/embed/${source.id}?${params}`;
}
