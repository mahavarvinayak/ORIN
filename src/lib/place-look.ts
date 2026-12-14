export interface PlaceLook {
  color?: string | null;
}

export async function refreshPlaceLook(): Promise<void> {}

export function usePlaceLook(): PlaceLook | null {
  return null;
}

export async function choosePlaceColor(_swatch: unknown): Promise<string> {
  return "saved";
}

export function placeTint(_color: unknown): { "--place-tint": string } | null {
  return null;
}
