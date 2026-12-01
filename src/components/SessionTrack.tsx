import { Ionicons } from "@expo/vector-icons";
import { Fragment } from "react";
import { StyleSheet, View } from "react-native";
import type { Mode } from "../domain/timer";
import { colors } from "../theme";
import { SakuraIcon } from "./SakuraIcon";

type Props = { rounds: number; completed: number; mode: Mode };

type NodeState = "done" | "current" | "pending";

/** Etapas do ciclo: um nó por pomodoro e um para a pausa longa no fim. */
export function SessionTrack({ rounds, completed, mode }: Props) {
  const focusNodes: NodeState[] = Array.from({ length: rounds }, (_, i) =>
    i < completed || mode === "pausaLonga" ? "done" : i === completed && mode === "foco" ? "current" : "pending",
  );
  const longBreak: NodeState = mode === "pausaLonga" ? "current" : "pending";

  return (
    <View
      style={styles.track}
      accessibilityLabel={`${Math.min(completed, rounds)} de ${rounds} pomodoros concluídos no ciclo`}
    >
      {focusNodes.map((state, i) => (
        <Fragment key={i}>
          <Node state={state} />
          <View
            style={[
              styles.line,
              i < completed - 1 || mode === "pausaLonga" ? styles.lineDone : null,
              mode === "pausaCurta" && i === completed - 1 ? styles.lineResting : null,
            ]}
          />
        </Fragment>
      ))}
      <Node state={longBreak} icon="cafe-outline" />
    </View>
  );
}

function Node({ state, icon }: { state: NodeState; icon?: keyof typeof Ionicons.glyphMap }) {
  return (
    <View style={[styles.node, styles[state]]}>
      {icon ? (
        <Ionicons name={icon} size={18} color={state === "done" ? colors.bg : colors.blush} />
      ) : state === "done" ? (
        <SakuraIcon size={24} color={colors.petalDeep} center={colors.wine} />
      ) : (
        <SakuraIcon size={22} color={state === "current" ? colors.petal : colors.lineStrong} center={colors.bg} outline />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 22,
    backgroundColor: colors.card,
  },
  node: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
  },
  done: { backgroundColor: colors.blush, borderColor: colors.blush },
  current: { backgroundColor: colors.bg, borderColor: colors.petal, transform: [{ scale: 1.12 }] },
  pending: { borderColor: colors.lineStrong },
  line: { flex: 1, height: 3, marginHorizontal: 6, borderRadius: 2, backgroundColor: colors.line },
  lineDone: { backgroundColor: colors.blush },
  lineResting: { backgroundColor: colors.petal },
});
