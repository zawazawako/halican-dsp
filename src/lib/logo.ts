/**
 * Halican DSP のロゴ。オシロスコープの XY 表示に描かれるバラ曲線 r = cos 5θ を 1 本の軌跡として描く。
 * - 線の太さはビームの速さに反比例する（実機と同じく、遅い花びらの先端ほど太く、中心を横切る所は細い）。
 * - 描き始めから先端に向けて濃くなり、先端にビームの点を置く。
 * 軌跡は太さが連続して変わる 1 つの塗りの形にし、濃さはマスクで付ける。
 * 半透明の線を継ぎ足すと、継ぎ目の重なりが二重に濃くなって点々に見えるため。
 * 座標は 64×64 の viewBox。
 */
interface TraceOptions {
  /** 濃さを変える段数（マスクの帯の数）。 */
  shades: number;
  widthMin: number;
  widthMax: number;
  opacityMin: number;
  opacityCurve: number;
  headRadius: number;
  /** 輪郭を折れ線にするときに許すずれ（viewBox 単位）。表示が小さいものほど粗くてよい。 */
  tolerance: number;
}

export const LOGO_VARIANTS = {
  /** 大きく見せる場所（About の冒頭など）。 */
  hero: { shades: 100, widthMin: 0.45, widthMax: 2.8, opacityMin: 0.05, opacityCurve: 1.6, headRadius: 2.2, tolerance: 0.015 },
  /** ヘッダーなど 32〜40px 程度。細部が潰れないよう線を太く、軌跡の最も薄い所を濃くする。 */
  small: { shades: 60, widthMin: 1.3, widthMax: 4.9, opacityMin: 0.16, opacityCurve: 1.5, headRadius: 3.4, tolerance: 0.06 },
  /** ファビコン。16〜32px では軌跡の濃淡が見えないため、太さの抑揚だけを残す。 */
  icon: { shades: 1, widthMin: 2.6, widthMax: 6.6, opacityMin: 1, opacityCurve: 1, headRadius: 3.8, tolerance: 0.1 },
} satisfies Record<string, TraceOptions>;

export type LogoVariant = keyof typeof LOGO_VARIANTS;

const RADIUS = 27;
const PETALS = 5;
const CENTER = 32;

/** マスクの帯を輪郭より少し太くして、縁が欠けないようにする。 */
const SHADE_SPILL = 0.2;

type Point = [number, number];

function point(t: number): Point {
  const r = RADIUS * Math.cos(PETALS * t);
  return [CENTER + r * Math.cos(t), CENTER + r * Math.sin(t)];
}

function velocity(t: number): Point {
  const r = RADIUS * Math.cos(PETALS * t);
  const dr = -PETALS * RADIUS * Math.sin(PETALS * t);
  return [dr * Math.cos(t) - r * Math.sin(t), dr * Math.sin(t) + r * Math.cos(t)];
}

function speed(t: number): number {
  return Math.hypot(...velocity(t));
}

/** 位置 t（0〜π）での線の太さ。 */
export function traceWidth(variant: LogoVariant, t: number): number {
  const o: TraceOptions = LOGO_VARIANTS[variant];
  // 1 = 花びらの先端（最も遅い）、1/PETALS = 中心（最も速い）
  const slowness = RADIUS / speed(t);
  return o.widthMin + ((o.widthMax - o.widthMin) * (slowness - 1 / PETALS)) / (1 - 1 / PETALS);
}

/**
 * 輪郭を取る位置。縁を折れ線にしたときの曲線からのずれが tolerance 以下になるまで区間を半分に分ける。
 * 花びらの先端のように急に曲がる所ほど細かくなり、中心を横切る直線に近い所は粗くなる。
 */
function outlineSamples(variant: LogoVariant): number[] {
  const { tolerance } = LOGO_VARIANTS[variant];
  const ts = [0];
  const split = (a: number, b: number, depth: number) => {
    const m = (a + b) / 2;
    const [ea, eb, em] = [edges(variant, a), edges(variant, b), edges(variant, m)];
    const off = Math.max(distanceToChord(em[0], ea[0], eb[0]), distanceToChord(em[1], ea[1], eb[1]));
    if (depth < 10 && off > tolerance) {
      split(a, m, depth + 1);
      split(m, b, depth + 1);
    } else {
      ts.push(b);
    }
  };
  // 花びら 1 枚を 8 区間に分けてから細かくする
  const start = PETALS * 8;
  for (let i = 0; i < start; i++) split((Math.PI * i) / start, (Math.PI * (i + 1)) / start, 0);
  return ts;
}

/** 太さの変わる線の左右の縁（中心線上を動く円の包絡線）。 */
function edges(variant: LogoVariant, t: number): [Point, Point] {
  const [x, y] = point(t);
  const [vx, vy] = velocity(t);
  const v = Math.hypot(vx, vy);
  const [tx, ty] = [vx / v, vy / v];
  const h = traceWidth(variant, t) / 2;
  const e = 1e-5;
  const dh = (traceWidth(variant, t + e) - traceWidth(variant, t - e)) / (4 * e);
  const a = -dh / v;
  const b = Math.sqrt(Math.max(0, 1 - a * a));
  return [
    [x + h * (a * tx - b * ty), y + h * (a * ty + b * tx)],
    [x + h * (a * tx + b * ty), y + h * (a * ty - b * tx)],
  ];
}

function distanceToChord([px, py]: Point, [ax, ay]: Point, [bx, by]: Point): number {
  const [dx, dy] = [bx - ax, by - ay];
  const k = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - ax - k * dx, py - ay - k * dy);
}

/*
 * パスの数字は小数 2 桁。座標は 100 倍した整数に丸めてから差を取り、相対座標（l / a）で書く。
 * 丸めた座標どうしの差なので、相対座標にしても誤差は積み重ならない。
 */
const quantize = ([x, y]: Point): Point => [Math.round(x * 100), Math.round(y * 100)];
const nums = (...ns: number[]) =>
  ns
    .map((n) => String(n / 100).replace(/^(-?)0\./, '$1.'))
    .join(' ')
    .replaceAll(' -', '-');
const delta = (from: Point, to: Point) => nums(to[0] - from[0], to[1] - from[1]);
const steps = (points: Point[]) =>
  points
    .slice(1)
    .map((p, i) => delta(points[i], p))
    .join(' ')
    .replaceAll(' -', '-');

export interface LogoTrace {
  /** 軌跡全体を 1 つの形にした輪郭（塗りつぶす）。 */
  outline: string;
  /** 濃さの帯。描き始めから順に並び、後の帯ほど濃い。 */
  shades: { d: string; width: number; opacity: number }[];
  head: { x: number; y: number; r: number };
}

export function roseTrace(variant: LogoVariant): LogoTrace {
  const o: TraceOptions = LOGO_VARIANTS[variant];

  const ts = outlineSamples(variant);
  const sides = ts.map((t) => edges(variant, t));
  const left = sides.map(([l]) => quantize(l));
  const right = sides.map(([, r]) => quantize(r)).reverse();
  // 両端は半円でふさぐ（終わりはビームの点に、始まりは薄さに隠れる）
  const capEnd = Math.round(traceWidth(variant, Math.PI) * 50);
  const capStart = Math.round(traceWidth(variant, 0) * 50);
  const outline =
    `M${nums(...left[0])}l${steps(left)}` +
    `a${nums(capEnd, capEnd)} 0 0 0 ${delta(left.at(-1)!, right[0])}l${steps(right)}` +
    `a${nums(capStart, capStart)} 0 0 0 ${delta(right.at(-1)!, left[0])}z`;

  const shades: LogoTrace['shades'] = [];
  for (let i = 0; i < o.shades; i++) {
    const a = (Math.PI * i) / o.shades;
    const b = (Math.PI * (i + 1)) / o.shades;
    const [pa, pb] = [point(a), point(b)];
    // 帯は区間内で最も太い所と、弦が曲線からずれる分を覆う
    let half = 0;
    for (let k = 0; k <= 8; k++) {
      const t = a + ((b - a) * k) / 8;
      half = Math.max(half, traceWidth(variant, t) / 2 + distanceToChord(point(t), pa, pb));
    }
    const opacity = o.opacityMin + (1 - o.opacityMin) * ((i + 1) / o.shades) ** o.opacityCurve;
    shades.push({ d: `M${nums(...quantize(pa))}l${delta(quantize(pa), quantize(pb))}`, width: +(2 * half + SHADE_SPILL).toFixed(2), opacity: +opacity.toFixed(2) });
  }

  const [hx, hy] = point(Math.PI);
  return { outline, shades, head: { x: +hx.toFixed(1), y: +hy.toFixed(1), r: o.headRadius } };
}

const gray = (opacity: number) => `#${Math.round(opacity * 255).toString(16).padStart(2, '0').repeat(3)}`;

/**
 * currentColor で塗る SVG の中身。色は親要素の color で決まる。
 * 濃さは不透明な灰色の帯を順に塗り重ねたマスクで付ける。後の帯が前の帯を上書きするので、重なっても濃くならない。
 */
export function logoInnerSvg(variant: LogoVariant): string {
  const { outline, shades, head } = roseTrace(variant);
  const dot = `<circle cx="${head.x}" cy="${head.y}" r="${head.r}" fill="currentColor"/>`;
  if (shades.every((s) => s.opacity >= 1)) return `<path d="${outline}" fill="currentColor"/>${dot}`;
  const id = `halican-logo-${variant}`;
  const bands = shades.map((s) => `<path d="${s.d}" stroke="${gray(s.opacity)}" stroke-width="${s.width}"/>`).join('');
  return (
    `<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="64" height="64">` +
    `<g fill="none" stroke-linecap="round">${bands}</g></mask>` +
    `<path d="${outline}" fill="currentColor" mask="url(#${id})"/>${dot}`
  );
}

/** 単体の SVG ファイル（ファビコン用）。ダークモードのタブでは白で描く。 */
export function logoSvgDocument(variant: LogoVariant): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><style>svg{color:#000}@media (prefers-color-scheme:dark){svg{color:#fff}}</style>${logoInnerSvg(variant)}</svg>`;
}
