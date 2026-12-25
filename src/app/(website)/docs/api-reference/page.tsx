import { createPageMetadata } from "@/features/sharing/helpers/create-page-metadata";
import { DocumentationView } from "@/features/documentation/components/documentation-view";
import { createApiPage } from "@/features/documentation/content/api-page";
import { getApplication } from "@/server/get-application";

export const metadata = createPageMetadata("apiReference");

export default function Page() {
  const { connectorUrl } = getApplication().serviceDetails;
  return (
    <DocumentationView page={createApiPage(connectorUrl)} />
  );
}
