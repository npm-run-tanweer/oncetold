import { combineClassNames } from "@/components/helpers/combine-class-names";
import { Accordion } from "@/components/user-interface/accordion";

import {
  questions,
  questionsTitle,
} from "../content/questions";
import {
  sectionTitleStyle,
  sectionWidthStyle,
} from "@/components/page/section-styles";

export function QuestionsSection() {
  return (
    <section
      className={combineClassNames(
        sectionWidthStyle,
        "grid gap-10 py-20 sm:py-28 lg:grid-cols-[5fr_7fr] lg:gap-16",
      )}
    >
      <h2 className={sectionTitleStyle}>
        {questionsTitle}
      </h2>
      <Accordion
        openEntryId={questions[0]?.id ?? ""}
        entries={questions.map(
          ({ id, question, answer }) => ({
            id,
            title: question,
            content: answer,
          }),
        )}
      />
    </section>
  );
}
