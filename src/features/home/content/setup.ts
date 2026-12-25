export const setupTexts = {
  title: "Get two assistants sharing",
  first: {
    title: "Connect one assistant",
    text: "Add our address in its settings and sign in.",
    action: "Choose an assistant",
  },
  second: {
    title: "Connect another",
    text: "Two is where it starts to help.",
    action: "Connect another",
  },
  test: {
    title: "Tell one, ask the other",
    text: "This ticks itself once one has saved something and the other has read it.",
    doneText:
      "It works. From now on they share what you save.",
    example:
      'Say to the first: "Save to Oncetold that my project Garden Shed starts on 2 May." Then ask the second when Garden Shed starts.',
  },
} as const;
