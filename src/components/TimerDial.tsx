import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { colors, fonts } from "../theme";
import { CherryTree } from "./CherryTree";
import { FallingPetals } from "./FallingPetals";

type Props = {
  size: number;
  progress: number;
  growth: number;
  clock: string;
  resting: boolean;
};

const STROKE = 12;

/** Anel de progresso com a cerejeira dentro e o tempo por cima. */
export function TimerDial({ size, progress, growth, clock, resting }: Props) {
  const radius = (size - STROKE) / 2;
  const circumference = 2 * Math.PI * radius;
  const treeSize = size * 0.84;

  return (
    <View style={styles.wrap} accessibilityRole="timer" accessibilityLabel={`Tempo restante ${clock}`}>
      <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle cx={size / 2} cy={size / 2} r={radius} stroke={colors.line} strokeWidth={STROKE} fill={colors.panel} />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={resting ? colors.petal : colors.blush}
          strokeWidth={STROKE}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={circumference * (1 - Math.min(1, Math.max(0, progress)))}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      <View style={[styles.tree, { left: (size - treeSize) / 2, top: (size - treeSize) / 2 - size * 0.02 }]}>
        <CherryTree growth={growth} size={treeSize} />
        {resting && <FallingPetals count={9} width={treeSize} height={treeSize} />}
      </View>
      </View>
      <Text style={[styles.clock, { fontSize: size * 0.2 }]}>{clock}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tree: {
    position: "absolute",
    opacity: 0.95,
  },
  wrap: { alignItems: "center", gap: 4 },
  clock: {
    textAlign: "center",
    color: colors.heading,
    fontFamily: fonts.bold,
    fontVariant: ["tabular-nums"],
    letterSpacing: 2,
  },
});
