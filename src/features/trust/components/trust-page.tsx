import { combineClassNames } from "@/components/helpers/combine-class-names";
import {
  sectionTitleStyle,
  sectionWidthStyle,
} from "@/components/page/section-styles";
import { NextPage } from "@/features/website-frame/components/next-page";
import { PageOpening } from "@/features/website-frame/components/page-opening";

import { trustTexts } from "../content/trust-texts";

/** What is stored, how it is protected, and the limits. */
export function TrustPage() {
  const {
    stored,
    refused,
    protections,
    yours,
    limits,
    missing,
  } = trustTexts;
  return (
    <>
      <PageOpening
        pageKey="trust"
        title={trustTexts.title}
        text={trustTexts.text}
      />
      <section
        className={combineClassNames(
          sectionWidthStyle,
          "pt-20 sm:pt-32",
        )}
      >
        <h2 className={sectionTitleStyle}>
          {stored.title}
        </h2>
        <div className="mt-12 grid gap-3 sm:mt-16 lg:grid-cols-[3fr_2fr]">
          <StoredList
            {...stored.kept}
            className="bg-panel"
          />
          <StoredList
            {...stored.never}
            className="border"
          />
        </div>
      </section>
      <section
        className={combineClassNames(
          sectionWidthStyle,
          "grid gap-x-16 gap-y-6 pt-24 sm:pt-36 lg:grid-cols-2",
        )}
      >
        <h2 className={sectionTitleStyle}>
          {refused.title}
        </h2>
        <p className="max-w-[38rem] text-xl leading-relaxed lg:pt-2">
          {refused.text}
        </p>
      </section>
      <section
        className={combineClassNames(
          sectionWidthStyle,
          "pt-24 sm:pt-36",
        )}
      >
        <h2 className={sectionTitleStyle}>
          {protections.title}
        </h2>
        <dl className="mt-12 border-b sm:mt-16">
          {protections.rows.map(({ name, text }) => (
            <div
              key={name}
              className="grid gap-x-16 gap-y-2 border-t py-6 lg:grid-cols-2"
            >
              <dt className="text-2xl tracking-[-0.035em]">
                {name}
              </dt>
              <dd className="max-w-[40rem] text-lg leading-relaxed text-muted-foreground">
                {text}
              </dd>
            </div>
          ))}
        </dl>
      </section>
      <section
        className={combineClassNames(
          sectionWidthStyle,
          "pt-24 sm:pt-36",
        )}
      >
        <div className="grid gap-8 rounded-xl border border-accent-border bg-accent-panel p-6 sm:p-10 lg:grid-cols-2 lg:items-end lg:gap-16 lg:p-14">
          <h2 className={sectionTitleStyle}>
            {yours.title}
          </h2>
          <p className="max-w-[36rem] text-xl leading-snug">
            {yours.text}
          </p>
        </div>
      </section>
      <section className="mt-24 bg-panel py-20 sm:mt-36 sm:py-28">
        <div className={sectionWidthStyle}>
          <h2 className={sectionTitleStyle}>
            {limits.title}
          </h2>
          <ol className="mt-12 grid gap-x-16 gap-y-10 sm:mt-16 lg:grid-cols-3">
            {limits.points.map(({ title, text }) => (
              <li
                key={title}
                className="grid content-start gap-3 border-t border-border-strong pt-5"
              >
                <h3 className="text-2xl leading-tight tracking-[-0.035em]">
                  {title}
                </h3>
                <p className="text-lg leading-relaxed text-muted-foreground">
                  {text}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section
        className={combineClassNames(
          sectionWidthStyle,
          "grid gap-x-16 gap-y-6 pt-24 sm:pt-32 lg:grid-cols-2",
        )}
      >
        <h2 className="text-4xl tracking-[-0.045em] sm:text-5xl">
          {missing.title}
        </h2>
        <p className="max-w-[38rem] text-xl leading-relaxed">
          {missing.text}
        </p>
      </section>
      <NextPage pageKey="trust" />
    </>
  );
}

function StoredList({
  title,
  points,
  className,
}: {
  title: string;
  points: string[];
  className: string;
}) {
  return (
    <div
      className={combineClassNames(
        "rounded-xl p-6 sm:p-10",
        className,
      )}
    >
      <h3 className="inline-block text-lg text-muted-foreground">
        {title}
      </h3>
      <ul className="mt-6 grid gap-4 text-xl leading-snug tracking-[-0.02em] sm:text-2xl sm:leading-snug">
        {points.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>
    </div>
  );
}
