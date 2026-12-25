import { useQuery } from "@tanstack/react-query";

import { projectsRequests } from "../requests/projects.requests";

export function useProjects() {
  return useQuery({
    queryKey: ["projects"],
    queryFn: projectsRequests.list,
  });
}

export function useProject(projectId: string) {
  return useQuery({
    queryKey: ["projects", projectId],
    queryFn: () => projectsRequests.read(projectId),
  });
}
