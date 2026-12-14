export type PlanSlide = "pro" | "team";
export type WhatsNewSlide = PlanSlide | "server" | "modelgo" | "together";
export type WhatsNewAudience = "none" | "own" | "team" | "other";
export const WHATS_NEW_SOURCES = { pro: "app_whats_new_pro", team: "app_whats_new_team" } as const;
export const newCloudUrl = (_staging = false) => "";
export const startTeamUrl = (_staging = false) => "";
export function whatsNewAudience(_account: unknown): WhatsNewAudience | null { return null; }
export function whatsNewSlides(_audience: WhatsNewAudience | null): PlanSlide[] { return []; }
export type WhatsNewTeam = { kind: "invite"; url: string } | { kind: "start"; inApp: boolean };
export interface WhatsNewView { audience: WhatsNewAudience; signedIn: boolean; team: boolean; }
export function whatsNewView(_account: unknown, _offer?: unknown): WhatsNewView | "loading" | "none" { return "none"; }
export function togetherSlideDue(_input: { here: boolean; due: boolean | null; drawn: boolean; kept: boolean }): boolean | null { return false; }
export const serverSetupHere = (_local: boolean) => false;
export function whatsNewCarousel(_input: Record<string, unknown>): unknown[] { return []; }
export type WhatsNewAction = "seen" | "next" | "back" | "got_it" | "get_pro" | "see_cloud" | "start_team" | "invite" | "set_up_server" | "get_key" | "add_key";
export function reportWhatsNew(_action: WhatsNewAction, _slide: WhatsNewSlide, _view: Pick<WhatsNewView, "audience" | "signedIn" | "team">, _campaign?: string): void {}
