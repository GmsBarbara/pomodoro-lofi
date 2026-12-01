import Svg, { Circle, G, Path } from "react-native-svg";

type Props = { size: number; color: string; center: string; outline?: boolean };

/** Flor de cerejeira: cinco pétalas com o entalhe na ponta. */
export function SakuraIcon({ size, color, center, outline = false }: Props) {
  const petal = "M0 -2 C-5 -6 -6 -12 -3.2 -15.5 L0 -13.2 L3.2 -15.5 C6 -12 5 -6 0 -2 Z";
  return (
    <Svg width={size} height={size} viewBox="-17 -17 34 34">
      <G>
        {[0, 72, 144, 216, 288].map((deg) => (
          <Path
            key={deg}
            d={petal}
            transform={`rotate(${deg})`}
            fill={outline ? "none" : color}
            stroke={color}
            strokeWidth={outline ? 1.6 : 0}
            strokeLinejoin="round"
          />
        ))}
      </G>
      <Circle r={2.6} fill={center} />
    </Svg>
  );
}
