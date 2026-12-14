export const callVoice = {
  say(_text: string): void {},
  hearingChanged(_on: boolean): void {},
  start(_target: unknown, _hooks?: { interrupted?: () => void }): void {},
  stop(): void {},
  speaksFor(_threadId: string): { playbackRate?: number } | null {
    return null;
  },
};
