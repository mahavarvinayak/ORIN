export interface CloudSendCounts {
  bots: number;
  settings: number;
}
export interface CloudSendFailure {
  error?: string;
}
export interface CloudSendNotice {
  at: number;
}
export type CloudSendTold = { at: number; reason: string; failed: number; seen: boolean; sent: CloudSendCounts; final?: boolean } & CloudSendFailure;
export interface CloudSendArrived extends CloudSendCounts {
  chats: { conversations: number; messages: number };
}
export interface CloudSendPageBridge {
  state?: () => Promise<unknown>;
  openMyCloud?: (id?: string) => Promise<unknown>;
  [key: string]: any;
}
export interface BotMoveView {
  bot: { id: string; name: string };
  team: { id: string; name: string };
  phase: "moving" | "failed" | "done";
  bots?: number;
}
export interface BotMoveState {
  available: boolean;
  moving: string[];
}
export interface KeepHereState {
  shown: boolean;
  on: boolean;
  moved: boolean;
  coming: boolean;
}
