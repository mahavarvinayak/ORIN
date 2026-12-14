import { fbm2D } from "./noise";

/** One contour level of the field, as an SVG path. */
export interface ContourPath {
  level: number;
  d: string;
}

export interface ContourFieldOptions {
  width: number;
  height: number;
  seed?: number;
  /** Grid resolution. Finer grids read smoother and cost more samples. */
  columns?: number;
  rows?: number;
  /** How many contour lines to draw. */
  levels?: number;
  octaves?: number;
  /** Noise cycles across the short edge of the field. */
  frequency?: number;
}

interface Point {
  x: number;
  y: number;
}

const DEFAULTS = {
  seed: 7,
  columns: 48,
  rows: 28,
  levels: 7,
  octaves: 4,
  frequency: 3.2,
};

const cache = new Map<string, readonly ContourPath[]>();

const round = (value: number): number => Math.round(value * 10) / 10;

function crossing(a: number, b: number, level: number, from: Point, to: Point): Point {
  const t = (level - a) / (b - a);
  return { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t };
}

/** Marching squares over one cell, returning the line segments where the field crosses `level`. */
function cellSegments(corners: readonly [number, number, number, number], level: number, points: readonly [Point, Point, Point, Point]): [Point, Point][] {
  const [topLeft, topRight, bottomRight, bottomLeft] = corners;
  const [top, right, bottom, left] = points;
  const crossings: Point[] = [];
  if ((topLeft < level) !== (topRight < level)) crossings.push(top);
  if ((topRight < level) !== (bottomRight < level)) crossings.push(right);
  if ((bottomRight < level) !== (bottomLeft < level)) crossings.push(bottom);
  if ((bottomLeft < level) !== (topLeft < level)) crossings.push(left);
  if (crossings.length === 2) return [[crossings[0], crossings[1]]];
  if (crossings.length === 4) {
    const center = (topLeft + topRight + bottomRight + bottomLeft) / 4;
    return center >= level
      ? [[crossings[0], crossings[1]], [crossings[2], crossings[3]]]
      : [[crossings[0], crossings[3]], [crossings[1], crossings[2]]];
  }
  return [];
}

/**
 * Contour lines of a seeded fbm field, one SVG path per level. Deterministic and
 * memoised: identical options return the identical path strings.
 */
export function contourPaths(options: ContourFieldOptions): readonly ContourPath[] {
  const width = options.width;
  const height = options.height;
  const seed = options.seed ?? DEFAULTS.seed;
  const columns = Math.max(2, Math.floor(options.columns ?? DEFAULTS.columns));
  const rows = Math.max(2, Math.floor(options.rows ?? DEFAULTS.rows));
  const levels = Math.max(1, Math.floor(options.levels ?? DEFAULTS.levels));
  const octaves = options.octaves ?? DEFAULTS.octaves;
  const frequency = options.frequency ?? DEFAULTS.frequency;
  const key = `${width}x${height}:${columns}x${rows}:${seed}:${levels}:${octaves}:${frequency}`;
  const cached = cache.get(key);
  if (cached) return cached;

  const stepX = width / columns;
  const stepY = height / rows;
  const values: number[][] = [];
  let min = Infinity;
  let max = -Infinity;
  for (let row = 0; row <= rows; row += 1) {
    const line: number[] = [];
    for (let column = 0; column <= columns; column += 1) {
      const value = fbm2D((column * stepX) / width * frequency, (row * stepY) / height * frequency, { seed, octaves });
      line.push(value);
      if (value < min) min = value;
      if (value > max) max = value;
    }
    values.push(line);
  }

  const span = max - min;
  const result: ContourPath[] = [];
  for (let index = 1; index <= levels; index += 1) {
    const level = span === 0 ? min : min + span * (index / (levels + 1));
    const segments: string[] = [];
    for (let row = 0; row < rows; row += 1) {
      for (let column = 0; column < columns; column += 1) {
        const x0 = column * stepX;
        const y0 = row * stepY;
        const x1 = x0 + stepX;
        const y1 = y0 + stepY;
        const topLeft = values[row][column];
        const topRight = values[row][column + 1];
        const bottomRight = values[row + 1][column + 1];
        const bottomLeft = values[row + 1][column];
        const points: [Point, Point, Point, Point] = [
          crossing(topLeft, topRight, level, { x: x0, y: y0 }, { x: x1, y: y0 }),
          crossing(topRight, bottomRight, level, { x: x1, y: y0 }, { x: x1, y: y1 }),
          crossing(bottomRight, bottomLeft, level, { x: x1, y: y1 }, { x: x0, y: y1 }),
          crossing(bottomLeft, topLeft, level, { x: x0, y: y1 }, { x: x0, y: y0 }),
        ];
        for (const [from, to] of cellSegments([topLeft, topRight, bottomRight, bottomLeft], level, points)) {
          segments.push(`M ${round(from.x)} ${round(from.y)} L ${round(to.x)} ${round(to.y)}`);
        }
      }
    }
    result.push({ level: index, d: segments.join(" ") });
  }

  cache.set(key, result);
  return result;
}
