import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { AppState } from "react-native";
import { prune, type Session } from "../domain/history";
import {
  createTimer,
  durationOf,
  isRunning,
  type Mode,
  remainingAt,
  type Settings,
  type TimerState,
  timerReducer,
} from "../domain/timer";
import { cancelEndAlert, celebrate, keepScreenOn, scheduleEndAlert } from "../lib/alerts";
import { loadSessions, loadSettings, saveSessions, saveSettings } from "../lib/storage";

const ALERT_TEXT: Record<Mode, [string, string]> = {
  foco: ["Foco concluído", "Hora de uma pausa."],
  pausaCurta: ["Pausa encerrada", "Bora voltar ao foco."],
  pausaLonga: ["Ciclo completo", "Sua cerejeira floresceu. Pronta para o próximo?"],
};

export function usePomodoro() {
  const [state, dispatch] = useReducer(timerReducer, undefined, () => createTimer());
  const [now, setNow] = useState(() => Date.now());
  const [sessions, setSessions] = useState<Session[]>([]);
  const [ready, setReady] = useState(false);
  const running = isRunning(state);

  // O relógio lê o estado mais recente sem recriar o intervalo a cada segundo.
  const latest = useRef<TimerState>(state);
  const recordedEnd = useRef<number | null>(null);
  useEffect(() => {
    latest.current = state;
  }, [state]);

  // Carrega ajustes e histórico salvos.
  useEffect(() => {
    let alive = true;
    Promise.all([loadSettings(), loadSessions()]).then(([settings, saved]) => {
      if (!alive) return;
      dispatch({ type: "updateSettings", settings });
      setSessions(prune(saved, new Date()));
      setReady(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (ready) saveSettings(state.settings);
  }, [ready, state.settings]);

  // Relógio: o tempo vem do horário de término, então não atrasa em segundo plano.
  // Parado, só atualiza de vez em quando para o resumo do dia virar à meia-noite.
  useEffect(() => {
    const tick = () => {
      const t = Date.now();
      const current = latest.current;
      if (isRunning(current) && remainingAt(current, t) === 0 && recordedEnd.current !== current.endsAt) {
        recordedEnd.current = current.endsAt;
        celebrate();
        if (current.mode === "foco") {
          const session = { at: new Date(current.endsAt!).toISOString(), minutes: durationOf("foco", current.settings) / 60_000 };
          setSessions((previous) => {
            const next = prune([...previous, session], new Date(t));
            saveSessions(next);
            return next;
          });
        }
      }
      setNow(t);
      dispatch({ type: "tick", now: t });
    };
    const id = setInterval(tick, running ? 250 : 30_000);
    const sub = AppState.addEventListener("change", (status) => status === "active" && tick());
    return () => {
      clearInterval(id);
      sub.remove();
    };
  }, [running]);

  // Aviso de fim da etapa e tela acesa enquanto roda.
  useEffect(() => {
    if (state.endsAt === null) {
      cancelEndAlert();
    } else {
      const [title, body] = ALERT_TEXT[state.mode];
      scheduleEndAlert(state.endsAt, title, body);
    }
  }, [state.endsAt, state.mode]);

  useEffect(() => {
    keepScreenOn(running);
    return () => keepScreenOn(false);
  }, [running]);

  const act = useCallback((build: (t: number) => Parameters<typeof dispatch>[0]) => {
    const t = Date.now();
    setNow(t);
    dispatch(build(t));
  }, []);

  return {
    state,
    now,
    running,
    sessions,
    ready,
    start: useCallback(() => act((t) => ({ type: "start", now: t })), [act]),
    pause: useCallback(() => act((t) => ({ type: "pause", now: t })), [act]),
    reset: useCallback(() => act(() => ({ type: "reset" })), [act]),
    skip: useCallback(() => act((t) => ({ type: "skip", now: t })), [act]),
    setMode: useCallback((mode: Mode) => act(() => ({ type: "setMode", mode })), [act]),
    restartCycle: useCallback(() => act(() => ({ type: "restartCycle" })), [act]),
    updateSettings: useCallback((settings: Partial<Settings>) => dispatch({ type: "updateSettings", settings }), []),
  };
}
