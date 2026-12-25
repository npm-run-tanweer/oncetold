import { durations } from "@/configuration/durations";
import { limits } from "@/configuration/limits";

const DAYS_WITHOUT_USE =
  durations.refreshToken / durations.oneDay;

export const trustTexts = {
  title: "Little is stored. All of it is yours.",
  text: "The safest conversation is the one we never get. Here is exactly what we keep, who can read it, and what we can't promise.",
  stored: {
    title: "What we store",
    kept: {
      title: "We keep",
      points: [
        "The facts you or your assistants save, with their source and date",
        "Earlier versions of a fact, until you delete them",
        "Names and descriptions of your spaces and projects",
        "Your email address, and your name if you sign in with Google",
        "Which assistant read or saved something, for 90 days, without the text",
      ],
    },
    never: {
      title: "We never get",
      points: [
        "Your conversations",
        "The memories that your assistants keep themselves",
        "The files and the code you work on",
        "Your password for any other service",
      ],
    },
  },
  refused: {
    title: "Secrets are turned away",
    text: "Before a fact is stored, we look for passwords, access keys, card numbers and government ID numbers. If we find one, that fact isn't saved, and it isn't written to our logs either. No check like this finds everything, so please don't put secrets in on purpose.",
  },
  protections: {
    title: "How it is protected",
    rows: [
      {
        name: "Two checks for every request",
        text: "Our program checks which spaces a request may open, and the database checks it again for each row. A mistake in one of them isn't enough to leak a fact.",
      },
      {
        name: "Access you can end at once",
        text: `An assistant's access lasts one hour and is renewed for that connection only. Disconnect it, and the next call is refused. After ${DAYS_WITHOUT_USE} days without use, it ends by itself.`,
      },
      {
        name: "Assistants can't delete",
        text: "They can save, replace and finish facts. The database user behind them has no right to delete one, or to change its text.",
      },
      {
        name: "Everything can be undone",
        text: "Each fact shows who saved it. If a web page tricks an assistant into saving nonsense, you can take back all it saved together.",
      },
      {
        name: "Facts are never orders",
        text: "Every assistant gets them marked as information and not as instructions, with their source and date.",
      },
      {
        name: "Sign-in without a password",
        text: `You use Google, or a six-digit code that lasts ten minutes. We send at most ${limits.signInCodesPerEmail} codes an hour to one address.`,
      },
      {
        name: "Keys we can't read",
        text: "A key for the command line is shown once. We only keep its fingerprint. It can read summaries and nothing else.",
      },
      {
        name: "No AI on our side",
        text: "Your facts aren't sent to an AI model by us, and we don't train one with them.",
      },
    ],
  },
  yours: {
    title: "Take it all, or delete it all",
    text: "In the settings, you can download everything as one file. You can delete a fact with all its versions, a project, a space, or the whole account. Deleting is final.",
  },
  limits: {
    title: "What we can't promise",
    points: [
      {
        title: "Your assistants have their own rules",
        text: "Once one has read a fact, it is in that chat, and that company's policy counts. Deleting it here doesn't remove it there.",
      },
      {
        title: "We could read your facts",
        text: "They are not encrypted in a way that locks us out. The service has to read them to hand them to your assistants.",
      },
      {
        title: "An assistant can get it wrong",
        text: "It may misread a fact or ignore it. Important dates deserve a second look.",
      },
    ],
  },
  missing: {
    title: "Not there yet",
    text: "Oncetold is new. No outside company has tested its security so far, and it holds no certificate such as SOC 2 or ISO 27001. When that changes, it will say so here.",
  },
};
