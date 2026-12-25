/** One value that a tool takes, for the reference page. */
export interface ToolParameter {
  name: string;
  /** For example "text" or "list of up to 5 texts". */
  type: string;
  isRequired: boolean;
  text: string;
  /** What each entry of a list consists of. */
  parts?: ToolParameter[];
}

export interface ToolDescription {
  name: string;
  title: string;
  text: string;
  isReadOnly: boolean;
  parameters: ToolParameter[];
}
