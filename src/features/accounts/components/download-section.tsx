"use client";

import { useMutation } from "@tanstack/react-query";
import { FileDown } from "runeicons-react";
import { toast } from "sonner";

import { hasErrorCode } from "@/browser/request-error";
import { Icon } from "@/components/icons/icon";
import { Button } from "@/components/user-interface/button";
import { product } from "@/configuration/product";

import { saveFile } from "../helpers/save-file";
import {
  accountsRequests,
  type ExportFormat,
} from "../requests/accounts.requests";
import { SettingsSection } from "./settings-section";

const FILE_ENDINGS: Record<ExportFormat, string> = {
  markdown: "md",
  json: "json",
};

export function DownloadSection({
  onSignInNeeded,
}: {
  onSignInNeeded: (action: () => void) => void;
}) {
  const download = useMutation({
    mutationFn: accountsRequests.download,
    meta: { isErrorShownInPlace: true },
    onSuccess: (content, format) =>
      saveFile(
        content,
        `${product.serverName}.${FILE_ENDINGS[format]}`,
      ),
    onError: (error, format) => {
      if (hasErrorCode(error, "fresh_sign_in_needed")) {
        onSignInNeeded(() => download.mutate(format));
      } else {
        toast.error(error.message);
      }
    },
  });
  return (
    <SettingsSection
      title="Your data"
      text="Everything you have stored, with the history. Markdown is easy to read, JSON is easy for other programs."
    >
      <Button
        variant="outline"
        disabled={download.isPending}
        onClick={() => download.mutate("markdown")}
      >
        <Icon of={FileDown} size={16} />
        Download Markdown
      </Button>
      <Button
        variant="outline"
        disabled={download.isPending}
        onClick={() => download.mutate("json")}
      >
        <Icon of={FileDown} size={16} />
        Download JSON
      </Button>
    </SettingsSection>
  );
}
