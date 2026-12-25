"use client";

import { useTheme } from "next-themes";

import { useIsMounted } from "@/components/hooks/use-is-mounted";
import { SegmentedChoice } from "@/components/user-interface/segmented-choice";

import { SettingsSection } from "./settings-section";

const THEMES = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "Like this device" },
] as const;

export function ThemeSection() {
  const { theme, setTheme } = useTheme();
  // Only the browser knows which theme was picked.
  const isMounted = useIsMounted();
  const pickedTheme = THEMES.find(
    ({ value }) => isMounted && value === theme,
  );
  return (
    <SettingsSection
      title="Colours"
      text="For this browser only."
    >
      <SegmentedChoice
        label="Colours"
        options={THEMES}
        value={pickedTheme?.value ?? "dark"}
        onValueChange={setTheme}
      />
    </SettingsSection>
  );
}
