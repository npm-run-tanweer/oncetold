export const statusTexts = {
  working: "Everything works.",
  notWorking: "Something isn't working.",
  workingText:
    "The website, the connector and the database all answer.",
  notWorkingText:
    "We can't reach our database, so assistants can't read or save facts right now. Your chats go on without us.",
  checkedAt: "Checked at",
  history: "The last 90 days",
  uptime: (share: number) => `${share}% of all minutes`,
  noHistory:
    "Nothing has been measured yet. The first minute shows up here soon.",
  legend: {
    up: "Up all day",
    down: "Down for a while",
    unmeasured: "Not measured yet",
  },
  pickDay: "Point at a day to see its minutes.",
  allDays: "Show as a table",
  columns: ["Day", "Up", "Minutes down"],
  measurement: {
    title: "How we measure this",
    points: [
      "Once a minute, the service checks that it can read and write in its database, and notes the minute. A minute without a note counts as down, whatever the reason.",
      "It measures itself. If the way between you and us is broken, this page won't know. For your own check from outside, use the health address in the API reference.",
      "Days run from midnight to midnight in UTC. Restarts for an update count as down when they take longer than a minute.",
    ],
    link: "Read about the health check",
  },
  outage: {
    title: "What happens when we're down",
    points: [
      "Your assistant gets a short message, and the chat goes on.",
      "A save that fails says so. Nothing is stored halfway.",
      "Claude Code and Codex wait three seconds at most, and then start without the facts.",
    ],
  },
};
