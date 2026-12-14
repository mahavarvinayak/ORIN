export interface UpdateAllRow {
  id: string;
  name?: string;
  phase?: string;
  [key: string]: unknown;
}
export interface UpdateAllView {
  rows?: UpdateAllRow[];
  running?: boolean;
  [key: string]: unknown;
}
export interface UpdateAllLine {
  text: string;
  tone?: "danger";
}
export interface UpdateAllPlan {
  rows: UpdateAllRow[];
}
export const whyText = (why: string): string => why;
export function planUpdateAll(_input: Record<string, unknown>): UpdateAllPlan {
  return { rows: [] };
}
export function failureText(): string {
  return "";
}
export function progressText(): { text: string; tone?: "danger"; busy: boolean } {
  return { text: "", busy: false };
}
export function rowFor(): null {
  return null;
}
export function useUpdateAll(_enabled: boolean, _servers: string) {
  return { view: null as UpdateAllView | null, start: async () => {}, retry: async () => {} };
}
