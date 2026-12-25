"use client";

import { useMutation } from "@tanstack/react-query";
import { ChevronDown } from "runeicons-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { combineClassNames } from "@/components/helpers/combine-class-names";
import { useTimeZone } from "@/components/dates/time-zone";
import { Icon } from "@/components/icons/icon";
import { Button } from "@/components/user-interface/button";
import { textFieldStyle } from "@/components/user-interface/input";

import { accountsRequests } from "../requests/accounts.requests";
import { SettingsSection } from "./settings-section";

export function TimeZoneSection() {
  const router = useRouter();
  const timeZone = useTimeZone();
  const [chosen, setChosen] = useState(timeZone);
  const change = useMutation({
    mutationFn: accountsRequests.setTimeZone,
    onSuccess: () => {
      toast("Time zone saved.");
      router.refresh();
    },
  });
  // A few zones have two names, and browsers list one.
  const timeZones = [
    ...new Set([
      timeZone,
      ...Intl.supportedValuesOf("timeZone"),
    ]),
  ].toSorted((first, second) =>
    first.localeCompare(second),
  );
  return (
    <SettingsSection
      title="Time zone"
      text="Dates are shown in it, here and in your assistants."
    >
      <div className="grid w-full justify-items-start gap-3 md:max-w-72">
        <div className="relative w-full">
          <select
            aria-label="Time zone"
            className={combineClassNames(
              textFieldStyle,
              "h-11 cursor-pointer appearance-none pr-10",
            )}
            value={chosen}
            onChange={(event) =>
              setChosen(event.target.value)
            }
          >
            {timeZones.map((name) => (
              <option key={name} value={name}>
                {name.replaceAll("_", " ")}
              </option>
            ))}
          </select>
          <Icon
            of={ChevronDown}
            size={16}
            className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-muted-foreground"
          />
        </div>
        <Button
          variant="outline"
          disabled={chosen === timeZone}
          isBusy={change.isPending}
          onClick={() => change.mutate(chosen)}
        >
          {change.isPending ? "Saving…" : "Save"}
        </Button>
      </div>
    </SettingsSection>
  );
}
