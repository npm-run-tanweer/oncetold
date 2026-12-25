import activityDark from "../images/activity-dark.webp";
import activityLight from "../images/activity-light.webp";
import connectionsDark from "../images/connections-dark.webp";
import connectionsLight from "../images/connections-light.webp";
import homeDark from "../images/home-dark.webp";
import homeLight from "../images/home-light.webp";
import projectDark from "../images/project-dark.webp";
import projectLight from "../images/project-light.webp";

export const dashboardTexts = {
  title: "See what they all know.",
  choiceLabel: "Pages of the website",
  note: "These are pictures of the real website, with a made-up project.",
};

/** Pictures of our own pages, each in both themes. */
export const dashboardViews = [
  {
    key: "project",
    label: "A project",
    text: "Every fact with its source and date. Pin it, edit it, finish it or undo it.",
    light: projectLight,
    dark: projectDark,
  },
  {
    key: "home",
    label: "Overview",
    text: "All your projects, and how often each assistant reads them.",
    light: homeLight,
    dark: homeDark,
  },
  {
    key: "connections",
    label: "Connections",
    text: "What each assistant may open, and whether it may save. Disconnect one and its access ends at once.",
    light: connectionsLight,
    dark: connectionsDark,
  },
  {
    key: "activity",
    label: "Activity",
    text: "Who read or saved something, and when, for the last 90 days.",
    light: activityLight,
    dark: activityDark,
  },
] as const;

export type DashboardViewKey =
  (typeof dashboardViews)[number]["key"];
