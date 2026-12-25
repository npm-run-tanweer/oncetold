import { combineClassNames } from "@/components/helpers/combine-class-names";

import {
  sectionTextStyle,
  sectionTitleStyle,
} from "./section-styles";

/** A large title on the left and one sentence beside it. */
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
        "grid gap-5 lg:grid-cols-[1fr_26rem] lg:items-end lg:gap-16",
        className,
      )}
    >
      <h2
        className={combineClassNames(
          sectionTitleStyle,
          "max-w-[13ch]",
        )}
      >
        {title}
      </h2>
      <p className={sectionTextStyle}>{text}</p>
    </div>
  );
}
