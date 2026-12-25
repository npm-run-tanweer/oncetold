export const questionsTitle = "Questions people ask";

export const questions: {
  id: string;
  question: string;
  answer: string;
}[] = [
  {
    id: "by-itself",
    question: "Does an assistant check it by itself?",
    answer:
      "In a chat app, the assistant decides when to look. One line in its settings makes that much more likely, and you can always say “check Oncetold”. Claude Code and Codex load the summary by themselves.",
  },
  {
    id: "disagree",
    question: "What if two facts say different things?",
    answer:
      "Both stay until you decide. When a new fact looks like one you already have, the assistant is told at once, and the website shows you the two side by side.",
  },
  {
    id: "delete",
    question: "Can I delete everything?",
    answer:
      "Yes. You can delete one fact with all its earlier versions, a project, a space or your whole account. You can also download everything first.",
  },
  {
    id: "cannot-connect",
    question: "My assistant can't connect. What then?",
    answer:
      "Press “Copy summary” on a project and paste the text into that assistant. To bring news back, ask it to list what you settled, and paste the list into Import.",
  },
  {
    id: "down",
    question: "What if Oncetold is down?",
    answer:
      "Your assistant gets a short message and the chat goes on. Nothing you say in the chat depends on us.",
  },
  {
    id: "teams",
    question: "Can my team use it together?",
    answer:
      "Not yet. Today it is made for one person. Spaces that a team can share come next.",
  },
];
