import type { Metadata } from "next";

import { ApprovalGate } from "@/features/approvals/components/approval-gate";

export const metadata: Metadata = {
  title: "Connect an assistant",
};

export default function Page() {
  return <ApprovalGate />;
}
