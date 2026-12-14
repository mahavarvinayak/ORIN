export const listOf = (parts: string[]) => new Intl.ListFormat(undefined, { type: "conjunction" }).format(parts);
export function countedList(): string[] { return []; }
export function arrivedList(): string[] { return []; }
export const MOVE_QUIET_MS = 5 * 60_000;
export function moveQuietUntil(): number { return 0; }
export function moveLine(): null { return null; }
export const CHOOSER_PAGE = 200;
export function filterBots<T extends { name: string }>(bots: readonly T[], query: string): readonly T[] {
  const q = query.trim().toLowerCase();
  return q ? bots.filter((b) => b.name.toLowerCase().includes(q)) : bots;
}
export function botMoveLine(move: { bot: { name: string } }): { kind: "sending" | "failed" | "done"; text: string } {
  return { kind: "done", text: move.bot.name };
}
export function teamMoveLine(): { kind: "sending" | "failed" | "done"; text: string } {
  return { kind: "done", text: "" };
}
export function teamMoveRefusalText(refused: unknown): string {
  return String(refused ?? "");
}
