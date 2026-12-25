import { createPageMetadata } from "@/features/sharing/helpers/create-page-metadata";
import { DocumentationView } from "@/features/documentation/components/documentation-view";
import { createConnectorPage } from "@/features/documentation/content/connector-page";
import { describeTools } from "@/modules/connector/helpers/describe-tools";
import { getApplication } from "@/server/get-application";

export const metadata = createPageMetadata("connectorReference");

export default function Page() {
  const { connectorUrl } = getApplication().serviceDetails;
  return (
    <DocumentationView
      page={createConnectorPage({
        connectorUrl,
        tools: describeTools(),
      })}
    />
  );
}
