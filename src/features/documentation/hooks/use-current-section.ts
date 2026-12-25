import { useEffect, useState } from "react";

/** A section counts as soon as it reaches this band. */
const READING_BAND = "-15% 0px -70% 0px";

/**
 * The section that is being read now.
 *
 * @param sectionIds The ids, with a space between them.
 */
export function useCurrentSection(
  sectionIds: string,
): string | undefined {
  const [currentId, setCurrentId] = useState<string>();
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const entered = entries.find(
          ({ isIntersecting }) => isIntersecting,
        );
        if (entered) setCurrentId(entered.target.id);
      },
      { rootMargin: READING_BAND },
    );
    for (const id of sectionIds.split(" ")) {
      const section = document.querySelector(
        `#${CSS.escape(id)}`,
      );
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, [sectionIds]);
  return currentId;
}
