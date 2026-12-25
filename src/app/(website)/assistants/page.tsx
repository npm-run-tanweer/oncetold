import { createPageMetadata } from "@/features/sharing/helpers/create-page-metadata";
import { PublicAssistantsPage } from "@/features/connections/components/public-assistants-page";

export const metadata = createPageMetadata("assistants");

export default function Page() {
  return <PublicAssistantsPage />;
}
