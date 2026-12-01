import { dayKey, formatMinutes, prune, streak, summarizeDay, type Session } from "../src/domain/history";

const at = (y: number, m: number, d: number, h = 10) => new Date(y, m - 1, d, h).toISOString();

describe("histórico", () => {
  const sessions: Session[] = [
    { at: at(2026, 12, 1, 9), minutes: 25 },
    { at: at(2026, 12, 1, 10), minutes: 25 },
    { at: at(2026, 11, 30), minutes: 50 },
    { at: at(2026, 11, 28), minutes: 25 },
  ];

  it("resume os focos do dia", () => {
    expect(summarizeDay(sessions, new Date(2026, 11, 1, 18))).toEqual({ count: 2, minutes: 50 });
    expect(summarizeDay(sessions, new Date(2026, 11, 2))).toEqual({ count: 0, minutes: 0 });
  });

  it("conta dias seguidos até hoje", () => {
    expect(streak(sessions, new Date(2026, 11, 1, 18))).toBe(2);
  });

  it("um dia sem foco ainda não quebra a sequência de ontem", () => {
    expect(streak(sessions, new Date(2026, 11, 2, 8))).toBe(2);
    expect(streak(sessions, new Date(2026, 11, 3, 8))).toBe(0);
  });

  it("descarta sessões com mais de 90 dias", () => {
    const old = { at: at(2026, 8, 1), minutes: 25 };
    expect(prune([old, ...sessions], new Date(2026, 11, 1))).toEqual(sessions);
  });

  it("usa a data local", () => {
    expect(dayKey(new Date(2026, 0, 5, 23, 59))).toBe("2026-01-05");
  });

  it("formata minutos e horas", () => {
    expect(formatMinutes(45)).toBe("45 min");
    expect(formatMinutes(60)).toBe("1 h");
    expect(formatMinutes(95)).toBe("1 h 35 min");
  });
});
