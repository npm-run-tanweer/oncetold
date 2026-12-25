import {
  sendChange,
  sendRequest,
} from "@/browser/send-request";
import type {
  NewProject,
  Project,
  ProjectCreation,
} from "@/modules/projects/types/projects.types";

export interface NewProjectRequest extends NewProject {
  spaceId: string;
  /** The person has seen the similar ones already. */
  isSimilarAllowed: boolean;
}

export const projectsRequests = {
  list: () => sendRequest<Project[]>("/projects"),

  read: (projectId: string) =>
    sendRequest<Project>(`/projects/${projectId}`),

  create: (request: NewProjectRequest) =>
    sendRequest<ProjectCreation>("/projects", {
      method: "POST",
      body: request,
    }),

  update: (projectId: string, details: NewProject) =>
    sendRequest<Project>(`/projects/${projectId}`, {
      method: "PUT",
      body: details,
    }),

  setArchived: (projectId: string, isArchived: boolean) =>
    sendChange(`/projects/${projectId}/archiving`, {
      method: "PUT",
      body: { isArchived },
    }),

  move: (projectId: string, spaceId: string) =>
    sendRequest<Project>(`/projects/${projectId}/space`, {
      method: "PUT",
      body: { spaceId },
    }),

  merge: (projectId: string, remainingProjectId: string) =>
    sendRequest<Project>("/project-merges", {
      method: "POST",
      body: { projectId, remainingProjectId },
    }),

  remove: (projectId: string) =>
    sendChange(`/projects/${projectId}`, {
      method: "DELETE",
    }),
};
