import { CopyField } from "@/components/copy/copy-field";
import { combineClassNames } from "@/components/helpers/combine-class-names";
import {
  sectionTitleStyle,
  sectionWidthStyle,
} from "@/components/page/section-styles";
import { PrimaryButton } from "@/components/user-interface/primary-button";
import { importTexts as importPageTexts } from "@/features/imports/content/import-texts";
import { callsToAction } from "@/features/website-frame/content/frame-texts";

import { importTexts } from "../content/how-it-works";

/** How the first facts get in on the first day. */
export function FirstImportSection() {
  const { createAccount } = callsToAction;
  return (
    <section className="mt-28 bg-panel py-20 sm:mt-40 sm:py-28">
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
          <p className="max-w-[32rem] text-xl leading-relaxed text-muted-foreground">
            {importTexts.text}
          </p>
          <PrimaryButton
            address={createAccount.address}
            size="large"
          >
            {createAccount.label}
          </PrimaryButton>
        </div>
        <ol className="grid">
          {importTexts.steps.map(
            ({ title, text }, index) => (
              <li
                key={title}
                className="grid gap-3 border-t py-7 last:pb-0"
              >
                <h3 className="text-2xl tracking-[-0.035em]">
                  {title}
                </h3>
                <p className="text-lg leading-relaxed text-muted-foreground">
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
