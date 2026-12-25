import { createPageMetadata } from "@/features/sharing/helpers/create-page-metadata";
import { StatusPage } from "@/features/service-status/components/status-page";
import { countUptime } from "@/modules/service-status/domain/count-uptime";
import { getApplication } from "@/server/get-application";

export const metadata = createPageMetadata("status");

export default async function Page() {
  const status = await getApplication().readStatus();
  return (
    <StatusPage
      status={status}
      shareUp={countUptime(status.days)}
    />
  );
}
