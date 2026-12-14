export const RUN_CARD_KEY = "omb-show-run-card";
export interface DraftChoices { [key: string]: unknown }
export interface DraftView { [key: string]: unknown }
export interface SavedWorkflow { name: string; sha256: string; botId?: string }
export function runBurgerIn(_dispatch: unknown, _bot: { id: string; threadId: string }, _name: string, _inputs: Record<string, string> = {}): void {}
export function useSavedBurgers(): { skills: SavedWorkflow[] | null; error: boolean; refresh: () => void } {
  return { skills: [], error: false, refresh: () => {} };
}
