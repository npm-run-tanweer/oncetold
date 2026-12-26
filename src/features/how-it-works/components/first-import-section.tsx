import { CopyField } from "@/components/copy/copy-field";
import { combineClassNames } from "@/components/helpers/combine-class-names";
import {
  sectionTitleStyle,
  sectionWidthStyle,
} from "@/components/page/section-styles";
import { importTexts as importPageTexts } from "@/features/imports/content/import-texts";
import { AccountPrimaryButton } from "@/features/website-frame/components/account-link";

import { importTexts } from "../content/how-it-works";

/** How the first facts get in on the first day. */
export function FirstImportSection() {
  return (
    <section className="mt-20 border-y bg-panel py-16 sm:mt-28 sm:py-20">
      <div
        className={combineClassNames(
          sectionWidthStyle,
          "grid gap-14 lg:grid-cols-2 lg:gap-20",
        )}
      >
        <div className="grid content-start justify-items-start gap-7">
          <h2 className={sectionTitleStyle}>
            {importTexts.title}
          </h2>
          <p className="max-w-[30rem] text-[0.9375rem] leading-relaxed text-muted-foreground">
            {importTexts.text}
          </p>
          <AccountPrimaryButton size="large" />
        </div>
        <ol className="grid">
          {importTexts.steps.map(
            ({ title, text }, index) => (
              <li
                key={title}
                className="grid gap-3 border-t py-7 last:pb-0"
              >
                <h3 className="text-lg tracking-[-0.02em]">
                  {title}
                </h3>
                <p className="text-[0.9375rem] leading-relaxed text-muted-foreground">
                  {text}
                </p>
                {index === 0 ? (
                  <CopyField
                    isProse
                    text={importPageTexts.prompt}
                    label={importTexts.copy}
                  />
                ) : null}
              </li>
            ),
          )}
        </ol>
      </div>
    </section>
  );
}
