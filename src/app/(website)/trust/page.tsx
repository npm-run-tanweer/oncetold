import { createPageMetadata } from "@/features/sharing/helpers/create-page-metadata";
import { TrustPage } from "@/features/trust/components/trust-page";

export const metadata = createPageMetadata("trust");

export default function Page() {
  return <TrustPage />;
}
