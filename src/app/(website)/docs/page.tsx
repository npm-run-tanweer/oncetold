import { createPageMetadata } from "@/features/sharing/helpers/create-page-metadata";
import { DocumentationView } from "@/features/documentation/components/documentation-view";
import { createStartPage } from "@/features/documentation/content/start-page";
import { getApplication } from "@/server/get-application";

export const metadata = createPageMetadata("documentation");

export default function Page() {
  const { serviceDetails } = getApplication();
  return (
    <DocumentationView
      page={createStartPage(serviceDetails)}
    />
  );
}
