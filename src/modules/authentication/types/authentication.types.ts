/** The person who is signed in on the website. */
export interface SignedInPerson {
  id: string;
  email: string;
  name: string;
  /** Empty until the website has read it from a browser. */
  timeZone: string | null;
  sessionId: string;
  signedInAt: Date;
}

export interface EmailMessage {
  recipient: string;
  subject: string;
  text: string;
  html?: string;
}

export interface EmailSender {
  send(message: EmailMessage): Promise<void>;
}
