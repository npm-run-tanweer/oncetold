"use client";

import {
  QueryClientProvider,
  useQuery,
} from "@tanstack/react-query";
import { useState } from "react";

import { createQueryClient } from "@/browser/create-query-client";
import { SinglePageFrame } from "@/components/layout/single-page-frame";
import { LoadProblem } from "@/components/page/load-problem";
import { Skeleton } from "@/components/user-interface/skeleton";

import { approvalsRequests } from "../requests/approvals.requests";
import { ApprovalForm } from "./approval-form";

/** Asks the person what an assistant may open. */
export function ApprovalPage({
  signedRequest,
}: {
  signedRequest: string;
}) {
  const [queryClient] = useState(createQueryClient);
  return (
    <QueryClientProvider client={queryClient}>
      <RequestedApproval signedRequest={signedRequest} />
    </QueryClientProvider>
  );
}

function RequestedApproval({
  signedRequest,
}: {
  signedRequest: string;
}) {
  const {
    data: request,
    error,
    refetch,
  } = useQuery({
    queryKey: ["approvals", signedRequest],
    queryFn: () =>
      approvalsRequests.describe(signedRequest),
    // The choices on the page must not start again.
    refetchOnWindowFocus: false,
    staleTime: Infinity,
  });
  if (request) {
    return (
      <ApprovalForm
        request={request}
        signedRequest={signedRequest}
      />
    );
  }
  return (
    <SinglePageFrame title="Connect an assistant">
      {error ? (
        <LoadProblem
          message={error.message}
          onRetry={() => void refetch()}
        />
      ) : (
        <div className="grid gap-4">
          <Skeleton className="h-5 w-4/5" />
          <Skeleton className="h-32" />
        </div>
      )}
    </SinglePageFrame>
  );
}
