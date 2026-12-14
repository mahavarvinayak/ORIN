export interface ChromeRailState {
  hidden?: boolean;
  beside?: boolean;
}

export function useChromeRail(): ChromeRailState | null {
  return null;
}

export function useBesideFramed(): boolean {
  return false;
}

export function sayFrameDrawn(_drawn = true): void {}

export function setChromeRailHidden(_hidden: boolean): void {}
