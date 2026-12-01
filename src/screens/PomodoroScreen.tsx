import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LofiPlayer } from "../components/LofiPlayer";
import { SessionTrack } from "../components/SessionTrack";
import { SettingsSheet } from "../components/SettingsSheet";
import { SakuraIcon } from "../components/SakuraIcon";
import { TimerDial } from "../components/TimerDial";
import { formatMinutes, streak, summarizeDay } from "../domain/history";
import {
  DEFAULT_LOFI_URL,
  formatClock,
  growthAt,
  type Mode,
  modeLabel,
  progressAt,
  remainingAt,
  parseYoutube,
} from "../domain/timer";
import { usePomodoro } from "../hooks/usePomodoro";
import { colors, fonts } from "../theme";

const MODES: Mode[] = ["foco", "pausaCurta", "pausaLonga"];
const MAX_WIDTH = 480;

export function PomodoroScreen() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const pomodoro = usePomodoro();
  const { state, now, running } = pomodoro;
  const [settingsOpen, setSettingsOpen] = useState(false);
  // Escolha manual do player; vale até o timer mudar de situação (quando o lofi segue o foco).
  const [manualLofi, setManualLofi] = useState<{ key: string; playing: boolean } | null>(null);

  const contentWidth = Math.min(width, MAX_WIDTH) - 40;
  const clock = formatClock(remainingAt(state, now));
  const resting = state.mode !== "foco";
  const today = summarizeDay(pomodoro.sessions, new Date(now));
  const days = streak(pomodoro.sessions, new Date(now));
  const lofi = parseYoutube(state.settings.lofiUrl) ?? parseYoutube(DEFAULT_LOFI_URL)!;

  const lofiKey = state.settings.lofiOnFocus ? `${running}-${state.mode}` : "manual";
  const lofiAuto = state.settings.lofiOnFocus && running && state.mode === "foco";
  const lofiPlaying = manualLofi?.key === lofiKey ? manualLofi.playing : lofiAuto;

  // No navegador, a aba mostra o tempo restante.
  useEffect(() => {
    if (Platform.OS !== "web") return;
    document.title = running ? `${clock} · ${modeLabel[state.mode]}` : "Sakura · Pomodoro com lofi";
  }, [clock, running, state.mode]);

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 40 }]}
      >
        <View style={[styles.column, { width: contentWidth }]}>
          <View style={styles.header}>
            <View>
              <Text style={styles.brand}>Sakura</Text>
              <Text style={styles.tagline}>pomodoro com lofi</Text>
            </View>
            <Pressable
              onPress={() => setSettingsOpen(true)}
              accessibilityRole="button"
              accessibilityLabel="Abrir ajustes"
              style={styles.iconButton}
            >
              <Ionicons name="settings-outline" size={24} color={colors.blush} />
            </Pressable>
          </View>

          <SessionTrack rounds={state.settings.rounds} completed={state.completed} mode={state.mode} />

          <View style={styles.card}>
            <Text style={styles.modeHint}>
              {state.mode === "foco"
                ? `Pomodoro ${Math.min(state.completed + 1, state.settings.rounds)} de ${state.settings.rounds}`
                : state.mode === "pausaCurta"
                  ? "Respira. A cerejeira descansa com você."
                  : "Ciclo completo. Aproveite a florada."}
            </Text>

            <TimerDial
              size={Math.min(contentWidth - 32, 320)}
              progress={progressAt(state, now)}
              growth={growthAt(state, now)}
              clock={clock}
              resting={resting}
            />

            <View style={styles.controls}>
              <Pressable
                onPress={running ? pomodoro.pause : pomodoro.start}
                accessibilityRole="button"
                style={({ pressed }) => [styles.primary, pressed && styles.pressed]}
              >
                <Ionicons name={running ? "pause" : "play"} size={20} color={colors.bg} />
                <Text style={styles.primaryText}>{running ? "Pausar" : "Iniciar"}</Text>
              </Pressable>
              <Pressable
                onPress={pomodoro.reset}
                accessibilityRole="button"
                style={({ pressed }) => [styles.secondary, pressed && styles.pressed]}
              >
                <Ionicons name="refresh" size={18} color={colors.blush} />
                <Text style={styles.secondaryText}>Reiniciar</Text>
              </Pressable>
            </View>

            <View style={styles.modes} accessibilityRole="tablist">
              {MODES.map((mode) => {
                const selected = state.mode === mode;
                return (
                  <Pressable
                    key={mode}
                    onPress={() => pomodoro.setMode(mode)}
                    accessibilityRole="tab"
                    accessibilityState={{ selected }}
                    style={[styles.chip, selected && styles.chipSelected]}
                  >
                    <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{modeLabel[mode]}</Text>
                  </Pressable>
                );
              })}
            </View>
            <View style={styles.links}>
              <Pressable onPress={pomodoro.skip} accessibilityRole="button" hitSlop={8}>
                <Text style={styles.textButton}>Pular etapa</Text>
              </Pressable>
              <Pressable onPress={pomodoro.restartCycle} accessibilityRole="button" hitSlop={8}>
                <Text style={styles.textButton}>Recomeçar ciclo</Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.card}>
            <View style={styles.rowBetween}>
              <View>
                <Text style={styles.cardTitle}>Lofi</Text>
                <Text style={styles.cardNote}>
                  {state.settings.lofiOnFocus ? "Toca sozinho durante o foco" : "Toque quando quiser"}
                </Text>
              </View>
              <Pressable
                onPress={() => setManualLofi({ key: lofiKey, playing: !lofiPlaying })}
                accessibilityRole="button"
                accessibilityLabel={lofiPlaying ? "Pausar música" : "Tocar música"}
                style={styles.round}
              >
                <Ionicons name={lofiPlaying ? "pause" : "musical-notes"} size={20} color={colors.bg} />
              </Pressable>
            </View>
            <LofiPlayer source={lofi} playing={lofiPlaying} width={contentWidth - 32} />
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Hoje</Text>
            <View style={styles.stats}>
              <Stat value={String(today.count)} label={today.count === 1 ? "pomodoro" : "pomodoros"} />
              <Stat value={formatMinutes(today.minutes)} label="de foco" />
              <Stat value={String(days)} label={days === 1 ? "dia seguido" : "dias seguidos"} />
            </View>
            <View style={styles.garden} accessibilityLabel={`${today.count} flores colhidas hoje`}>
              {today.count === 0 ? (
                <Text style={styles.cardNote}>Cada foco concluído vira uma flor aqui.</Text>
              ) : (
                Array.from({ length: today.count }, (_, i) => (
                  <SakuraIcon key={i} size={24} color={i % 2 ? colors.petal : colors.petalLight} center={colors.wine} />
                ))
              )}
            </View>
          </View>
        </View>
      </ScrollView>

      <SettingsSheet
        visible={settingsOpen}
        settings={state.settings}
        onChange={pomodoro.updateSettings}
        onClose={() => setSettingsOpen(false)}
      />
    </View>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { alignItems: "center", paddingHorizontal: 20 },
  column: { gap: 18 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  brand: { fontFamily: fonts.display, fontSize: 38, color: colors.heading, lineHeight: 44 },
  tagline: { fontFamily: fonts.regular, fontSize: 14, color: colors.muted },
  iconButton: { padding: 8 },
  card: {
    alignItems: "center",
    gap: 18,
    padding: 16,
    paddingVertical: 22,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "rgba(233, 207, 192, 0.03)",
  },
  modeHint: { fontFamily: fonts.semibold, fontSize: 14, color: colors.rose, textAlign: "center" },
  controls: { flexDirection: "row", gap: 10, alignItems: "center" },
  primary: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 999,
    backgroundColor: colors.blush,
  },
  primaryText: { fontFamily: fonts.bold, fontSize: 16, color: colors.bg },
  secondary: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 13,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.lineStrong,
  },
  secondaryText: { fontFamily: fonts.semibold, fontSize: 15, color: colors.blush },
  pressed: { opacity: 0.75, transform: [{ scale: 0.97 }] },
  modes: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, backgroundColor: colors.card },
  chipSelected: { backgroundColor: colors.wine },
  chipText: { fontFamily: fonts.semibold, fontSize: 14, color: colors.muted },
  chipTextSelected: { color: colors.heading },
  links: { flexDirection: "row", gap: 28 },
  textButton: { fontFamily: fonts.semibold, fontSize: 14, color: colors.blush, textDecorationLine: "underline" },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", alignSelf: "stretch" },
  cardTitle: { fontFamily: fonts.display, fontSize: 26, color: colors.heading, alignSelf: "flex-start" },
  cardNote: { fontFamily: fonts.regular, fontSize: 14, color: colors.muted },
  round: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.blush,
    alignItems: "center",
    justifyContent: "center",
  },
  stats: { flexDirection: "row", alignSelf: "stretch", justifyContent: "space-between" },
  stat: { flex: 1, alignItems: "flex-start" },
  statValue: { fontFamily: fonts.bold, fontSize: 22, color: colors.heading },
  statLabel: { fontFamily: fonts.regular, fontSize: 13, color: colors.muted },
  garden: { flexDirection: "row", flexWrap: "wrap", gap: 6, alignSelf: "stretch" },
});
