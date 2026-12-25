import { useQuery } from "@tanstack/react-query";

import { spacesRequests } from "../requests/spaces.requests";

export function useSpaces() {
  return useQuery({
    queryKey: ["spaces"],
    queryFn: spacesRequests.list,
  });
}
