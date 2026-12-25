import type { Connection } from "@/modules/connections/types/connections.types";

/** An app that has registered to ask for access. */
export interface RegisteredApplication {
  clientId: string;
  name: string | null;
  redirectAddresses: string[];
}

/** What we can say about an app from its web address. */
export interface ApplicationIdentity {
  /** The same for every registration of one app. */
  key: string;
  name: string;
  /** Where the app takes the person after approving. */
  address: string;
  isRecognised: boolean;
  isOnThisComputer: boolean;
}

/** Everything the approval page shows. */
export interface ApprovalRequest {
  application: ApplicationIdentity;
  spaces: { id: string; name: string }[];
  /** Connections of the same app, if there are any. */
  existingConnections: Connection[];
}
