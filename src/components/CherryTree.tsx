import { memo } from "react";
import Svg, { Circle, Ellipse, G, Path } from "react-native-svg";
import { colors } from "../theme";

type Point = [number, number];
type Branch = { from: Point; control: Point; to: Point; width: number; start: number };
type Blossom = { x: number; y: number; r: number; start: number; tone: 0 | 1 | 2 };

/** Tronco e galhos como curvas; `start` é o crescimento em que cada um começa a aparecer. */
const BRANCHES: Branch[] = [
  { from: [120, 214], control: [113, 172], to: [122, 140], width: 10, start: 0 },
  { from: [122, 140], control: [100, 120], to: [78, 112], width: 6.5, start: 0.16 },
  { from: [122, 140], control: [142, 118], to: [166, 108], width: 6.5, start: 0.2 },
  { from: [122, 140], control: [125, 110], to: [118, 84], width: 6, start: 0.28 },
  { from: [78, 112], control: [60, 105], to: [50, 88], width: 4.2, start: 0.4 },
  { from: [78, 112], control: [83, 93], to: [92, 78], width: 3.6, start: 0.44 },
  { from: [166, 108], control: [184, 99], to: [192, 82], width: 4.2, start: 0.48 },
  { from: [166, 108], control: [160, 89], to: [150, 76], width: 3.6, start: 0.52 },
  { from: [118, 84], control: [108, 67], to: [100, 56], width: 3.2, start: 0.58 },
  { from: [118, 84], control: [132, 67], to: [140, 54], width: 3.2, start: 0.6 },
  { from: [50, 88], control: [42, 80], to: [38, 70], width: 2.4, start: 0.68 },
  { from: [192, 82], control: [200, 74], to: [204, 64], width: 2.4, start: 0.7 },
];

const BLOSSOMS: Blossom[] = [
  { x: 122, y: 140, r: 5, start: 0, tone: 1 },
  { x: 78, y: 110, r: 7, start: 0.34, tone: 0 },
  { x: 166, y: 106, r: 7, start: 0.38, tone: 1 },
  { x: 118, y: 86, r: 7, start: 0.42, tone: 2 },
  { x: 52, y: 90, r: 8, start: 0.5, tone: 1 },
  { x: 92, y: 78, r: 8, start: 0.54, tone: 0 },
  { x: 190, y: 84, r: 8, start: 0.58, tone: 2 },
  { x: 150, y: 76, r: 8, start: 0.62, tone: 0 },
  { x: 100, y: 56, r: 9, start: 0.68, tone: 1 },
  { x: 140, y: 54, r: 9, start: 0.7, tone: 2 },
  { x: 64, y: 100, r: 6, start: 0.72, tone: 2 },
  { x: 178, y: 96, r: 6, start: 0.74, tone: 0 },
  { x: 38, y: 70, r: 8, start: 0.78, tone: 0 },
  { x: 204, y: 64, r: 8, start: 0.8, tone: 1 },
  { x: 120, y: 64, r: 8, start: 0.82, tone: 0 },
  { x: 84, y: 64, r: 7, start: 0.84, tone: 2 },
  { x: 160, y: 62, r: 7, start: 0.86, tone: 1 },
  { x: 112, y: 44, r: 8, start: 0.88, tone: 2 },
  { x: 130, y: 40, r: 7, start: 0.9, tone: 0 },
  { x: 46, y: 78, r: 6, start: 0.92, tone: 2 },
  { x: 198, y: 74, r: 6, start: 0.93, tone: 2 },
  { x: 70, y: 84, r: 7, start: 0.95, tone: 1 },
  { x: 176, y: 72, r: 7, start: 0.96, tone: 1 },
  { x: 140, y: 88, r: 6, start: 0.98, tone: 0 },
  { x: 98, y: 96, r: 6, start: 0.99, tone: 2 },
];

const TONES = [colors.petal, colors.petalLight, colors.petalDeep];

function curveLength({ from, control, to }: Branch): number {
  let length = 0;
  let [px, py] = from;
  for (let i = 1; i <= 24; i++) {
    const t = i / 24;
    const x = (1 - t) ** 2 * from[0] + 2 * (1 - t) * t * control[0] + t ** 2 * to[0];
    const y = (1 - t) ** 2 * from[1] + 2 * (1 - t) * t * control[1] + t ** 2 * to[1];
    length += Math.hypot(x - px, y - py);
    px = x;
    py = y;
  }
  return length;
}

const LENGTHS = BRANCHES.map(curveLength);

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** Quanto um elemento que começa em `start` já apareceu, para um crescimento `growth`. */
export function reveal(growth: number, start: number, span = 0.16): number {
  return clamp((growth - start) / span);
}

/** Quantas flores estão abertas (mesmo que parcialmente) para um crescimento. */
export function openBlossoms(growth: number): number {
  return BLOSSOMS.filter((b) => reveal(growth, b.start, 0.08) > 0).length;
}

function Flower({ x, y, r, tone, scale }: Blossom & { scale: number }) {
  const size = r * scale;
  const petals = [0, 72, 144, 216, 288].map((deg) => {
    const rad = (deg * Math.PI) / 180;
    return [x + Math.sin(rad) * size * 0.55, y - Math.cos(rad) * size * 0.55] as Point;
  });
  return (
    <G opacity={0.35 + 0.65 * scale}>
      {petals.map(([px, py], i) => (
        <Circle key={i} cx={px} cy={py} r={size * 0.5} fill={TONES[tone]} />
      ))}
      <Circle cx={x} cy={y} r={size * 0.22} fill={colors.wine} />
    </G>
  );
}

type Props = {
  /** Crescimento da árvore no ciclo, de 0 a 1. */
  growth: number;
  size: number;
};

function CherryTreeBase({ growth, size }: Props) {
  // Mesmo no começo do ciclo aparece uma mudinha.
  const g = Math.max(growth, 0.06);
  return (
    <Svg width={size} height={size} viewBox="0 0 240 240" accessibilityLabel="Cerejeira">
      <Ellipse cx={120} cy={216} rx={74} ry={9} fill={colors.wine} opacity={0.55} />
      {BRANCHES.map((branch, i) => {
        const shown = i === 0 ? clamp(g / 0.06) : reveal(g, branch.start);
        if (shown === 0) return null;
        const length = LENGTHS[i];
        const { from, control, to } = branch;
        return (
          <Path
            key={i}
            d={`M${from[0]} ${from[1]} Q${control[0]} ${control[1]} ${to[0]} ${to[1]}`}
            stroke={colors.bark}
            strokeWidth={branch.width}
            strokeLinecap="round"
            fill="none"
            strokeDasharray={`${length} ${length}`}
            strokeDashoffset={length * (1 - shown)}
          />
        );
      })}
      {BLOSSOMS.map((blossom, i) => {
        const scale = reveal(g, blossom.start, 0.08);
        return scale > 0 ? <Flower key={i} {...blossom} scale={scale} /> : null;
      })}
    </Svg>
  );
}

export const CherryTree = memo(CherryTreeBase);
