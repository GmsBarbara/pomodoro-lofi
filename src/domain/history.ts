export type Session = {
  /** Horário em ISO de quando o foco terminou. */
  at: string;
  minutes: number;
};

/** Data local no formato AAAA-MM-DD. */
export function dayKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function summarizeDay(sessions: Session[], day: Date) {
  const key = dayKey(day);
  const today = sessions.filter((s) => dayKey(new Date(s.at)) === key);
  return {
    count: today.length,
    minutes: today.reduce((total, s) => total + s.minutes, 0),
  };
}

/** Dias seguidos com pelo menos um foco, contando até hoje (ou ontem, se hoje ainda não teve). */
export function streak(sessions: Session[], today: Date): number {
  const days = new Set(sessions.map((s) => dayKey(new Date(s.at))));
  const cursor = new Date(today);
  if (!days.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let count = 0;
  while (days.has(dayKey(cursor))) {
    count += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return count;
}

/** Mantém só os últimos 90 dias para o armazenamento não crescer sem limite. */
export function prune(sessions: Session[], today: Date): Session[] {
  const limit = new Date(today);
  limit.setDate(limit.getDate() - 90);
  return sessions.filter((s) => new Date(s.at) >= limit);
}

export function formatMinutes(total: number): string {
  if (total < 60) return `${total} min`;
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  return minutes === 0 ? `${hours} h` : `${hours} h ${minutes} min`;
}
