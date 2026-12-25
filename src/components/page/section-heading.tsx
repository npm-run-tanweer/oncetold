import { combineClassNames } from "@/components/helpers/combine-class-names";

import {
  sectionTextStyle,
  sectionTitleStyle,
} from "./section-styles";

/** A crisp section title with a concise supporting line. */
export function SectionHeading({
  title,
  text,
  className,
}: {
  title: string;
  text: string;
  className?: string;
}) {
  return (
    <div
      className={combineClassNames(
        "grid gap-3 lg:grid-cols-[1fr_24rem] lg:items-end lg:gap-12",
        className,
      )}
    >
      <h2
        className={combineClassNames(
          sectionTitleStyle,
          "max-w-[18ch]",
        )}
      >
        {title}
      </h2>
      <p className={sectionTextStyle}>{text}</p>
    </div>
  );
}
