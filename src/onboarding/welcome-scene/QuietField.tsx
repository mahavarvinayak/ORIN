import { useMemo, useSyncExternalStore } from "react";
import { cn } from "@/lib/cn";
import { contourPaths } from "./geometry/contours";
import { seededRandom } from "./geometry/noise";
import "./welcome-scene.css";

const VIEW_WIDTH = 1200;
const VIEW_HEIGHT = 720;

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function reducedMotionQuery(): MediaQueryList | null {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return null;
  return window.matchMedia(REDUCED_MOTION_QUERY);
}

function subscribeReducedMotion(onChange: () => void): () => void {
  const query = reducedMotionQuery();
  if (!query) return () => {};
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function reducedMotionSnapshot(): boolean {
  return reducedMotionQuery()?.matches ?? false;
}

/** `prefers-reduced-motion`, live, and false where there is no window. */
export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(subscribeReducedMotion, reducedMotionSnapshot, () => false);
}

export interface QuietFieldProps {
  /** Same seed, same field: the scene never reshuffles between renders. */
  seed?: number;
  /** Overrides the media query, for stories and tests. */
  reducedMotion?: boolean;
  className?: string;
}

function pointFor(seed: number): { x: number; y: number } {
  const random = seededRandom(seed ^ 0x9e3779b9);
  return { x: VIEW_WIDTH * (0.3 + random() * 0.4), y: VIEW_HEIGHT * (0.32 + random() * 0.36) };
}

/**
 * The welcome scene: a quiet, seeded contour field with one emerald point.
 * Drift is CSS-only and stops under reduced motion.
 */
export function QuietField({ seed = 7, reducedMotion, className }: QuietFieldProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const reduced = reducedMotion ?? prefersReducedMotion;
  const contours = useMemo(() => contourPaths({ width: VIEW_WIDTH, height: VIEW_HEIGHT, seed }), [seed]);
  const point = useMemo(() => pointFor(seed), [seed]);
  const far = useMemo(() => contours.filter((_, index) => index % 2 === 0), [contours]);
  const near = useMemo(() => contours.filter((_, index) => index % 2 === 1), [contours]);

  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
      preserveAspectRatio="xMidYMid slice"
      className={cn("qf-scene h-full w-full text-ink", className)}
      data-quiet-field=""
      data-motion={reduced ? "reduced" : "full"}
    >
      <g className="qf-drift text-ink" stroke="currentColor" strokeOpacity={0.08} strokeWidth={1} fill="none">
        {far.map((contour) => <path key={contour.level} d={contour.d} vectorEffect="non-scaling-stroke" />)}
      </g>
      <g className="qf-drift qf-drift-near text-ink" stroke="currentColor" strokeOpacity={0.14} strokeWidth={1} fill="none">
        {near.map((contour) => <path key={contour.level} d={contour.d} vectorEffect="non-scaling-stroke" />)}
      </g>
      <circle className="qf-point text-accent" data-quiet-point="" cx={point.x} cy={point.y} r={4} fill="currentColor" />
    </svg>
  );
}
