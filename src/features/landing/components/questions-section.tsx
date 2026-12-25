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
        "grid gap-12 py-28 sm:py-44 lg:grid-cols-[5fr_7fr] lg:gap-20",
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
