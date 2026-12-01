import AsyncStorage from "@react-native-async-storage/async-storage";
import type { Session } from "../domain/history";
import { defaultSettings, parseYoutube, type Settings } from "../domain/timer";

const SETTINGS_KEY = "pomodoro:settings";
const SESSIONS_KEY = "pomodoro:sessions";

async function readJson<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export async function loadSettings(): Promise<Settings> {
  const saved = await readJson<Partial<Settings>>(SETTINGS_KEY, {});
  // Um link salvo que não é mais aceito volta para a rádio padrão.
  if (saved.lofiUrl !== undefined && !parseYoutube(saved.lofiUrl)) delete saved.lofiUrl;
  return { ...defaultSettings, ...saved };
}

export function saveSettings(settings: Settings) {
  return AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)).catch(() => {});
}

export function loadSessions(): Promise<Session[]> {
  return readJson<Session[]>(SESSIONS_KEY, []);
}

export function saveSessions(sessions: Session[]) {
  return AsyncStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions)).catch(() => {});
}
