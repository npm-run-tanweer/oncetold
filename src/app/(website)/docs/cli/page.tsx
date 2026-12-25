import { createPageMetadata } from "@/features/sharing/helpers/create-page-metadata";
import { DocumentationView } from "@/features/documentation/components/documentation-view";
import { createCommandLinePage } from "@/features/documentation/content/command-line-page";
import { getApplication } from "@/server/get-application";

export const metadata = createPageMetadata("commandLine");

export default function Page() {
  const { serviceDetails } = getApplication();
  return (
    <DocumentationView
      page={createCommandLinePage(serviceDetails)}
    />
  );
}
