/** What a fact is about: a project, or the person. */
export interface FactSubject {
  spaceId: string;
  projectId: string | null;
  aboutPerson: string | null;
}
