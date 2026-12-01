/**
 * Halican DSP のロゴ。オシロスコープの XY 表示に描かれるバラ曲線 r = cos 5θ を 1 本の軌跡として描く。
 * - 線の太さはビームの速さに反比例する（実機と同じく、遅い花びらの先端ほど太く、中心を横切る所は細い）。
 * - 描き始めから先端に向けて濃くなり、先端にビームの点を置く。
 * 座標は 64×64 の viewBox。
 */
interface TraceOptions {
  segments: number;
  widthMin: number;
  widthMax: number;
  opacityMin: number;
  opacityCurve: number;
  headRadius: number;
}

export const LOGO_VARIANTS = {
  /** 大きく見せる場所（About の冒頭など）。 */
  hero: { segments: 100, widthMin: 0.45, widthMax: 2.8, opacityMin: 0.05, opacityCurve: 1.6, headRadius: 2.2 },
  /** ヘッダーなど 32〜40px 程度。細部が潰れないよう線を太く、軌跡の最も薄い所を濃くする。 */
  small: { segments: 60, widthMin: 1.3, widthMax: 4.9, opacityMin: 0.16, opacityCurve: 1.5, headRadius: 3.4 },
  /** ファビコン。16〜32px では軌跡の濃淡が見えないため、太さの抑揚だけを残す。 */
  icon: { segments: 60, widthMin: 2.6, widthMax: 6.6, opacityMin: 1, opacityCurve: 1, headRadius: 3.8 },
} satisfies Record<string, TraceOptions>;

export type LogoVariant = keyof typeof LOGO_VARIANTS;

const RADIUS = 27;
const PETALS = 5;
const CENTER = 32;

function point(t: number): [number, number] {
  const r = RADIUS * Math.cos(PETALS * t);
  return [CENTER + r * Math.cos(t), CENTER + r * Math.sin(t)];
}

function speed(t: number): number {
  return RADIUS * Math.sqrt(PETALS ** 2 * Math.sin(PETALS * t) ** 2 + Math.cos(PETALS * t) ** 2);
}

const fixed = (n: number) => n.toFixed(1);

export interface LogoTrace {
  segments: { d: string; width: number; opacity: number }[];
  head: { x: number; y: number; r: number };
}

export function roseTrace(variant: LogoVariant): LogoTrace {
  const o: TraceOptions = LOGO_VARIANTS[variant];
  const segments: LogoTrace['segments'] = [];
  for (let i = 0; i < o.segments; i++) {
    const a = (Math.PI * i) / o.segments;
    const b = (Math.PI * (i + 1)) / o.segments;
    const [x1, y1] = point(a);
    const [x2, y2] = point(b);
    // 1 = 花びらの先端（最も遅い）、1/PETALS = 中心（最も速い）
    const slowness = RADIUS / speed((a + b) / 2);
    const width = o.widthMin + ((o.widthMax - o.widthMin) * (slowness - 1 / PETALS)) / (1 - 1 / PETALS);
    const opacity = o.opacityMin + (1 - o.opacityMin) * ((i + 1) / o.segments) ** o.opacityCurve;
    segments.push({ d: `M${fixed(x1)} ${fixed(y1)}L${fixed(x2)} ${fixed(y2)}`, width: +width.toFixed(2), opacity: +opacity.toFixed(2) });
  }
  const [hx, hy] = point(Math.PI);
  return { segments, head: { x: +hx.toFixed(1), y: +hy.toFixed(1), r: o.headRadius } };
}

/** currentColor で塗る SVG の中身。色は親要素の color で決まる。 */
export function logoInnerSvg(variant: LogoVariant): string {
  const { segments, head } = roseTrace(variant);
  const paths = segments
    .map((s) => `<path d="${s.d}" stroke-width="${s.width}"${s.opacity < 1 ? ` stroke-opacity="${s.opacity}"` : ''}/>`)
    .join('');
  return `<g fill="none" stroke="currentColor" stroke-linecap="round">${paths}</g><circle cx="${head.x}" cy="${head.y}" r="${head.r}" fill="currentColor"/>`;
}

/** 単体の SVG ファイル（ファビコン用）。ダークモードのタブでは白で描く。 */
export function logoSvgDocument(variant: LogoVariant): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><style>svg{color:#000}@media (prefers-color-scheme:dark){svg{color:#fff}}</style>${logoInnerSvg(variant)}</svg>`;
}
