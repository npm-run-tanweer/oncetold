/** Who makes a change, as history and activity show it. */
export interface Actor {
  personId: string;
  /** Empty for the person on the website. */
  connectionId: string | null;
  sourceLabel: string;
  timeZone: string;
}
