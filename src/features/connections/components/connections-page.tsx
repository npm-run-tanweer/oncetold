"use client";

import { useServiceDetails } from "@/browser/service-details";
import { CopyField } from "@/components/copy/copy-field";
import { PageBody } from "@/components/page/page-body";
import { PageHeader } from "@/components/page/page-header";

import { AssistantLinks } from "./assistant-links";
import { ConnectionList } from "./connection-list";

/** Who can use the facts, and how to add someone. */
export function ConnectionsPage() {
  const { connectorUrl } = useServiceDetails();
  return (
    <PageBody>
      <PageHeader
        title="Connections"
        text="Everything that can use your facts. You decide which spaces each one may open."
      />
      <ConnectionList />
      <section className="grid gap-6">
        <h2 className="text-4xl tracking-[-0.035em]">
          Connect an assistant
        </h2>
        <AssistantLinks />
      </section>
      <section className="grid gap-x-12 gap-y-4 lg:grid-cols-2">
        <div className="grid content-start gap-1.5">
          <h2 className="text-lg">
            Another tool that speaks MCP?
          </h2>
          <p className="leading-relaxed text-muted-foreground">
            Give it this address. It sends you here to sign
            in and to pick the spaces it may open.
          </p>
        </div>
        <CopyField
          text={connectorUrl}
          label="Copy the address"
        />
      </section>
    </PageBody>
  );
}
