import {
  MutationCache,
  QueryCache,
  QueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";

import { websitePages } from "@/configuration/website-pages";

import {
  hasErrorCode,
  RequestError,
} from "./request-error";

declare module "@tanstack/react-query" {
  interface Register {
    mutationMeta: {
      /** The page shows the error next to the form. */
      isErrorShownInPlace?: boolean;
      /** Afterwards there is nothing left to read. */
      isEndOfSignIn?: boolean;
    };
  }
}

const TIME_BEFORE_READING_AGAIN = 5000;
const ATTEMPTS_AFTER_A_FAILURE = 2;

export function createQueryClient(): QueryClient {
  const queryClient = new QueryClient({
    queryCache: new QueryCache({
      onError: leaveWhenSignedOut,
    }),
    mutationCache: new MutationCache({
      // One change can show up in several lists, so
      // everything on the page is read again.
      onSuccess: async (
        _data,
        _variables,
        _result,
        mutation,
      ): Promise<void> => {
        if (!mutation.meta?.isEndOfSignIn) {
          await queryClient.invalidateQueries();
        }
      },
      onError: (error, _variables, _result, mutation) => {
        leaveWhenSignedOut(error);
        if (!mutation.meta?.isErrorShownInPlace) {
          toast.error(error.message);
        }
      },
    }),
    defaultOptions: {
      queries: {
        staleTime: TIME_BEFORE_READING_AGAIN,
        retry: (failureCount, error) =>
          failureCount < ATTEMPTS_AFTER_A_FAILURE &&
          canHelpToTryAgain(error),
      },
    },
  });
  return queryClient;
}

function leaveWhenSignedOut(error: Error): void {
  if (!hasErrorCode(error, "not_signed_in")) return;
  const { pathname, search } = location;
  // An assistant's request goes on after signing in.
  location.assign(
    pathname === websitePages.approval
      ? `${websitePages.signIn}${search}`
      : websitePages.signIn,
  );
}

function canHelpToTryAgain(error: Error): boolean {
  return (
    !(error instanceof RequestError) ||
    error.code === "unreachable" ||
    error.code === "unexpected"
  );
}
