import { useEffect, useMemo, useState } from "react";
import { Animated, Easing, Platform, StyleSheet, View } from "react-native";
import { colors } from "../theme";

const useNativeDriver = Platform.OS !== "web";

type Props = { count: number; width: number; height: number };

/** Pétalas caindo devagar, usadas nas pausas. */
export function FallingPetals({ count, width, height }: Props) {
  const petals = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        left: ((i * 53) % 100) / 100,
        delay: (i * 900) % 5200,
        duration: 5200 + ((i * 731) % 2600),
        drift: i % 2 === 0 ? 22 : -18,
        size: 7 + (i % 3) * 2,
        color: i % 3 === 0 ? colors.petalLight : colors.petal,
      })),
    [count],
  );

  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { width, height }]}>
      {petals.map((petal, i) => (
        <Petal key={i} {...petal} width={width} height={height} />
      ))}
    </View>
  );
}

type PetalProps = {
  left: number;
  delay: number;
  duration: number;
  drift: number;
  size: number;
  color: string;
  width: number;
  height: number;
};

function Petal({ left, delay, duration, drift, size, color, width, height }: PetalProps) {
  const [fall] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(fall, { toValue: 1, duration, easing: Easing.linear, useNativeDriver }),
        Animated.timing(fall, { toValue: 0, duration: 0, useNativeDriver }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [delay, duration, fall]);

  const translateY = fall.interpolate({ inputRange: [0, 1], outputRange: [height * 0.15, height * 0.92] });
  const translateX = fall.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, drift, drift * 0.4] });
  const rotate = fall.interpolate({ inputRange: [0, 1], outputRange: ["0deg", `${drift * 12}deg`] });
  const opacity = fall.interpolate({ inputRange: [0, 0.1, 0.85, 1], outputRange: [0, 1, 1, 0] });

  return (
    <Animated.View
      style={{
        position: "absolute",
        left: width * (0.18 + left * 0.64),
        width: size,
        height: size * 0.7,
        borderTopLeftRadius: size,
        borderBottomRightRadius: size,
        backgroundColor: color,
        opacity,
        transform: [{ translateY }, { translateX }, { rotate }],
      }}
    />
  );
}
