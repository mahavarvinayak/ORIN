import { useMemo } from "react";
import { appVersion } from "@/lib/app-links";
import { savedStepsHere, skillsLibraryEnabled } from "@/lib/feature-flags";
import { useAdvancedMode } from "@/lib/interface-mode";
import { useStoreSelector } from "@/state/store-select";
import type { SettingsContext } from "./settings-index";

export { useSettingsPlace, type PlaceKind, type SettingsPlace } from "./settings-place";

export function useSettingsContext(): SettingsContext {
  const config = useStoreSelector((state) => state.config);
  const advanced = useAdvancedMode();
  const desktop = typeof window !== "undefined" && Boolean(window.ogb);
  const skills = skillsLibraryEnabled(config);
  const savedSteps = savedStepsHere(config);
  return useMemo(
    () => ({
      desktop,
      here: true,
      home: true,
      cloud: false,
      team: false,
      client: false,
      admin: true,
      places: false,
      organization: false,
      environments: false,
      installations: false,
      skills,
      advanced,
      storage: true,
      savedSteps,
    }),
    [desktop, skills, savedSteps, advanced],
  );
}

export function useOtherPlaces(_page?: unknown): Array<{ kind: string; name: string; open?: () => void }> {
  return [];
}

export function versionLine(v = appVersion()): string {
  return v ? `v${v}` : "0.1.0";
}
