import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from "react-native";
import { DEFAULT_LOFI_URL, type Settings, parseYoutube } from "../domain/timer";
import { colors, fonts } from "../theme";

type Props = {
  visible: boolean;
  settings: Settings;
  onChange: (settings: Partial<Settings>) => void;
  onClose: () => void;
};

export function SettingsSheet({ visible, settings, onChange, onClose }: Props) {
  const [link, setLink] = useState(settings.lofiUrl);
  const linkValid = parseYoutube(link) !== null;

  function close() {
    if (linkValid && link !== settings.lofiUrl) onChange({ lofiUrl: link.trim() });
    onClose();
  }

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={close}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>Ajustes</Text>
            <Pressable onPress={close} accessibilityRole="button" accessibilityLabel="Fechar ajustes" hitSlop={12}>
              <Ionicons name="close" size={26} color={colors.blush} />
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={styles.content}>
            <Text style={styles.section}>Durações</Text>
            <Stepper
              label="Foco"
              unit="min"
              value={settings.focusMinutes}
              min={5}
              max={90}
              step={5}
              onChange={(v) => onChange({ focusMinutes: v })}
            />
            <Stepper
              label="Pausa curta"
              unit="min"
              value={settings.shortBreakMinutes}
              min={1}
              max={30}
              step={1}
              onChange={(v) => onChange({ shortBreakMinutes: v })}
            />
            <Stepper
              label="Pausa longa"
              unit="min"
              value={settings.longBreakMinutes}
              min={5}
              max={60}
              step={5}
              onChange={(v) => onChange({ longBreakMinutes: v })}
            />
            <Stepper
              label="Pomodoros até a pausa longa"
              value={settings.rounds}
              min={2}
              max={8}
              step={1}
              onChange={(v) => onChange({ rounds: v })}
            />

            <Text style={styles.section}>Comportamento</Text>
            <Toggle
              label="Começar a próxima etapa sozinho"
              value={settings.autoStart}
              onChange={(v) => onChange({ autoStart: v })}
            />
            <Toggle
              label="Tocar lofi quando o foco começar"
              value={settings.lofiOnFocus}
              onChange={(v) => onChange({ lofiOnFocus: v })}
            />

            <Text style={styles.section}>Música</Text>
            <Text style={styles.label}>Link do YouTube</Text>
            <TextInput
              value={link}
              onChangeText={setLink}
              autoCapitalize="none"
              autoCorrect={false}
              placeholder={DEFAULT_LOFI_URL}
              placeholderTextColor={colors.muted}
              style={[styles.input, !linkValid && styles.inputError]}
              accessibilityLabel="Link do YouTube"
            />
            {!linkValid && <Text style={styles.error}>Cole o link de um vídeo ou de uma live do YouTube.</Text>}
            <Pressable onPress={() => setLink(DEFAULT_LOFI_URL)} accessibilityRole="button">
              <Text style={styles.link}>Voltar para a rádio lofi padrão</Text>
            </Pressable>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

type StepperProps = {
  label: string;
  unit?: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
};

function Stepper({ label, unit, value, min, max, step, onChange }: StepperProps) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <View style={styles.stepper}>
        <RoundButton icon="remove" label={`Diminuir ${label}`} disabled={value <= min} onPress={() => onChange(Math.max(min, value - step))} />
        <Text style={styles.value} accessibilityLabel={`${label}: ${value}${unit ? ` ${unit}` : ""}`}>
          {value}
          {unit ? ` ${unit}` : ""}
        </Text>
        <RoundButton icon="add" label={`Aumentar ${label}`} disabled={value >= max} onPress={() => onChange(Math.min(max, value + step))} />
      </View>
    </View>
  );
}

function RoundButton(props: { icon: "add" | "remove"; label: string; disabled: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={props.onPress}
      disabled={props.disabled}
      accessibilityRole="button"
      accessibilityLabel={props.label}
      style={[styles.round, props.disabled && { opacity: 0.35 }]}
    >
      <Ionicons name={props.icon} size={18} color={colors.blush} />
    </Pressable>
  );
}

function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <View style={styles.row}>
      <Text style={[styles.rowLabel, { flex: 1 }]}>{label}</Text>
      <Switch
        value={value}
        onValueChange={onChange}
        accessibilityLabel={label}
        trackColor={{ false: colors.line, true: colors.rose }}
        thumbColor={value ? colors.blush : colors.muted}
        // No navegador a cor do botão ligado vem desta propriedade.
        {...({ activeThumbColor: colors.blush } as object)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.55)", justifyContent: "flex-end", alignItems: "center" },
  sheet: {
    width: "100%",
    maxWidth: 520,
    maxHeight: "88%",
    backgroundColor: colors.bg,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1,
    borderColor: colors.line,
  },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 24, paddingBottom: 8 },
  title: { fontFamily: "BodoniModa_500Medium", fontSize: 30, color: colors.heading },
  content: { paddingHorizontal: 24, paddingBottom: 40, gap: 6 },
  section: { fontFamily: fonts.semibold, color: colors.rose, fontSize: 14, marginTop: 18, marginBottom: 4 },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 8, gap: 12 },
  rowLabel: { fontFamily: fonts.regular, color: colors.text, fontSize: 15, flexShrink: 1 },
  stepper: { flexDirection: "row", alignItems: "center", gap: 10 },
  value: { fontFamily: fonts.bold, color: colors.heading, fontSize: 15, minWidth: 58, textAlign: "center" },
  round: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: colors.lineStrong,
    alignItems: "center",
    justifyContent: "center",
  },
  label: { fontFamily: fonts.regular, color: colors.text, fontSize: 14 },
  input: {
    marginTop: 6,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.lineStrong,
    color: colors.heading,
    fontFamily: fonts.regular,
    fontSize: 14,
  },
  inputError: { borderColor: colors.petalDeep },
  error: { fontFamily: fonts.regular, color: colors.petalDeep, fontSize: 13 },
  link: { fontFamily: fonts.semibold, color: colors.blush, fontSize: 14, marginTop: 8, textDecorationLine: "underline" },
});
