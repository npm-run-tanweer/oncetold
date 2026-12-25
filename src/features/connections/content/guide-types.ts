/** How to connect one assistant, step by step. */
export interface AssistantGuide {
  /** Who can use it, in a few words. */
  availability: string;
  /** The same as a full sentence or two. */
  requirement: string;
  steps: GuideStep[];
  /** What is different in an account of a company. */
  companyNote?: string;
  /** For people whose plan doesn't allow a connection. */
  alternative?: string;
}

export interface GuideStep {
  title: string;
  text?: string;
  /** The page outside where the step happens. */
  link?: { label: string; address: string };
  /** What has to be pasted there, in this order. */
  pastes?: GuidePaste[];
  /** The step is done on our own page. */
  hasKeyForm?: boolean;
}

export interface GuidePaste {
  text: string;
  /** Names the copy button. */
  label: string;
  /** A sentence, and not a command or an address. */
  isProse?: boolean;
}
