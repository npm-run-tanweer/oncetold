export interface Space {
  id: string;
  name: string;
  createdAt: string;
  projectCount: number;
  currentFactCount: number;
}

/** A space as an assistant's request can use it. */
export interface OpenSpace {
  id: string;
  name: string;
  isOpenForSaving: boolean;
}
