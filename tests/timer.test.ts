import {
  createTimer,
  defaultSettings,
  embedUrl,
  formatClock,
  growthAt,
  parseYoutube,
  remainingAt,
  type TimerAction,
  type TimerState,
  timerReducer,
} from "../src/domain/timer";

const MIN = 60_000;
const T0 = 1_000_000;

function run(state: TimerState, ...actions: TimerAction[]) {
  return actions.reduce(timerReducer, state);
}

/** Roda a etapa atual até o fim. */
function complete(state: TimerState, at: number) {
  const started = run(state, { type: "start", now: at });
  return run(started, { type: "tick", now: at + started.remaining });
}

describe("timer", () => {
  it("começa no foco com a duração dos ajustes", () => {
    const state = createTimer();
    expect(state.mode).toBe("foco");
    expect(state.remaining).toBe(25 * MIN);
    expect(state.endsAt).toBeNull();
  });

  it("pausa guardando o tempo que faltava", () => {
    const state = run(createTimer(), { type: "start", now: T0 }, { type: "pause", now: T0 + 10 * MIN });
    expect(state.endsAt).toBeNull();
    expect(state.remaining).toBe(15 * MIN);
  });

  it("calcula o restante pelo horário de término, sem depender de ticks", () => {
    const state = run(createTimer(), { type: "start", now: T0 });
    expect(remainingAt(state, T0 + 24 * MIN)).toBe(MIN);
    expect(remainingAt(state, T0 + 99 * MIN)).toBe(0);
  });

  it("tick antes do fim não muda nada", () => {
    const state = run(createTimer(), { type: "start", now: T0 });
    expect(run(state, { type: "tick", now: T0 + MIN })).toBe(state);
  });

  it("foco concluído vira pausa curta e registra o término", () => {
    const state = complete(createTimer(), T0);
    expect(state.mode).toBe("pausaCurta");
    expect(state.completed).toBe(1);
    expect(state.remaining).toBe(5 * MIN);
    expect(state.endsAt).toBeNull();
    expect(state.finished).toEqual({ mode: "foco", minutes: 25, at: T0 + 25 * MIN });
  });

  it("depois do último pomodoro do ciclo vem a pausa longa, e então o ciclo recomeça", () => {
    let state = createTimer();
    let now = T0;
    for (let i = 0; i < 4; i++) {
      state = complete(state, now); // foco
      now += 30 * MIN;
      if (i < 3) {
        expect(state.mode).toBe("pausaCurta");
        state = complete(state, now);
        now += 30 * MIN;
      }
    }
    expect(state.mode).toBe("pausaLonga");
    expect(state.completed).toBe(4);

    state = complete(state, now);
    expect(state.mode).toBe("foco");
    expect(state.completed).toBe(0);
  });

  it("com início automático a próxima etapa já começa rodando", () => {
    const state = complete(createTimer({ ...defaultSettings, autoStart: true }), T0);
    expect(state.endsAt).toBe(T0 + 25 * MIN + 5 * MIN);
  });

  it("pular etapa avança sem registrar término", () => {
    const state = run(createTimer(), { type: "skip", now: T0 });
    expect(state.mode).toBe("pausaCurta");
    expect(state.finished).toBeNull();
  });

  it("mudar a duração atualiza a etapa parada no começo, mas não a que já andou", () => {
    const fresh = run(createTimer(), { type: "updateSettings", settings: { focusMinutes: 50 } });
    expect(fresh.remaining).toBe(50 * MIN);

    const used = run(
      createTimer(),
      { type: "start", now: T0 },
      { type: "pause", now: T0 + MIN },
      { type: "updateSettings", settings: { focusMinutes: 50 } },
    );
    expect(used.remaining).toBe(24 * MIN);
  });

  it("reduzir os pomodoros do ciclo não deixa a contagem passar do novo limite", () => {
    let state = createTimer();
    state = complete(state, T0);
    state = complete(state, T0 + 30 * MIN);
    state = complete(state, T0 + 60 * MIN); // 2 focos feitos, de volta ao foco
    state = run(state, { type: "updateSettings", settings: { rounds: 2 } });
    expect(state.completed).toBe(1);
  });

  it("a cerejeira cresce ao longo do ciclo e fica completa na pausa longa", () => {
    const start = run(createTimer(), { type: "start", now: T0 });
    expect(growthAt(start, T0)).toBe(0);
    expect(growthAt(start, T0 + 12.5 * MIN)).toBeCloseTo(0.125);
    expect(growthAt(run(createTimer(), { type: "setMode", mode: "pausaLonga" }), T0)).toBe(1);
  });
});

describe("formatClock", () => {
  it("mostra minutos e segundos arredondando para cima", () => {
    expect(formatClock(25 * MIN)).toBe("25:00");
    expect(formatClock(61_001)).toBe("01:02");
    expect(formatClock(0)).toBe("00:00");
  });
});

describe("parseYoutube", () => {
  it.each([
    ["https://www.youtube.com/watch?v=dQw4w9WgXcQ", "dQw4w9WgXcQ"],
    ["https://youtu.be/dQw4w9WgXcQ?t=10", "dQw4w9WgXcQ"],
    ["https://www.youtube.com/live/dQw4w9WgXcQ", "dQw4w9WgXcQ"],
    ["https://www.youtube.com/embed/dQw4w9WgXcQ", "dQw4w9WgXcQ"],
    ["dQw4w9WgXcQ", "dQw4w9WgXcQ"],
  ])("aceita %s", (input, id) => {
    expect(parseYoutube(input)).toEqual({ kind: "video", id });
  });

  it("aceita o link da live de um canal", () => {
    expect(parseYoutube("https://www.youtube.com/channel/UCSJ4gkVC6NrvII8umztf0Ow/live")).toEqual({
      kind: "channel",
      id: "UCSJ4gkVC6NrvII8umztf0Ow",
    });
  });

  it.each(["", "https://vimeo.com/123", "não é link"])("recusa %p", (input) => {
    expect(parseYoutube(input)).toBeNull();
  });

  it("monta o endereço do player com a API ligada", () => {
    expect(embedUrl({ kind: "video", id: "dQw4w9WgXcQ" })).toContain("/embed/dQw4w9WgXcQ?enablejsapi=1");
    expect(embedUrl({ kind: "channel", id: "UCSJ4gkVC6NrvII8umztf0Ow" })).toContain(
      "/embed/live_stream?channel=UCSJ4gkVC6NrvII8umztf0Ow&enablejsapi=1",
    );
  });
});
