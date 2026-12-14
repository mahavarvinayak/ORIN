import type { ReactNode } from "react";

export const DESKTOP_VIEW_CLOSE = { pictures: 4415, heldElsewhere: 4409 } as const;

export function BrowserDesktop(_props: {
  botId: string;
  scope: Readonly<Record<string, string>>;
  controlling: boolean;
  label: string;
  onUnavailable: () => void;
  children?: ReactNode;
}) {
  return null;
}
