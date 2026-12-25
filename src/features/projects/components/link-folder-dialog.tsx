"use client";

import Link from "next/link";

import { CopyField } from "@/components/copy/copy-field";
import {
  Dialog,
  DialogContent,
} from "@/components/user-interface/dialog";
import { assistants } from "@/configuration/assistants";
import type { AddOnSource } from "@/configuration/environment";
import { product } from "@/configuration/product";
import { websitePages } from "@/configuration/website-pages";
import type { Project } from "@/modules/projects/types/projects.types";

const CODING_TOOLS = ["claude-code", "codex"] as const;

/** Shows how a folder of code gets this project's facts. */
export function LinkFolderDialog({
  project,
  addOn,
  isOpen,
  onOpenChange,
}: {
  project: Project;
  addOn: AddOnSource;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent
        title="Link a folder"
        description="Run this in the project's folder. Claude Code and Codex then start there with these facts already loaded."
      >
        <CopyField
          text={`${addOn.command} link ${project.id}`}
          label="Copy the command"
        />
        <p className="text-sm leading-relaxed text-muted-foreground">
          It writes one small file, {product.linkFileName},
          which holds the project&apos;s id and nothing
          secret. The add-on has to be set up once for{" "}
          {CODING_TOOLS.map((key, index) => (
            <span key={key}>
              {index > 0 ? " and " : ""}
              <Link
                href={websitePages.connectionGuide(key)}
                className="text-foreground underline decoration-border-strong underline-offset-4 hover:decoration-foreground"
              >
                {assistants[key].name}
              </Link>
            </span>
          ))}
          .
        </p>
      </DialogContent>
    </Dialog>
  );
}
