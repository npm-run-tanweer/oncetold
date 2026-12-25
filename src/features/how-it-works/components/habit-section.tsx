import Link from "next/link";

import { AssistantTile } from "@/components/assistants/assistant-tile";
import { CopyField } from "@/components/copy/copy-field";
import { combineClassNames } from "@/components/helpers/combine-class-names";
import {
  sectionTitleStyle,
  sectionWidthStyle,
} from "@/components/page/section-styles";
import { CHAT_ASSISTANTS } from "@/configuration/assistants";
import { product } from "@/configuration/product";
import { publicPages } from "@/configuration/public-pages";

import { habitTexts } from "../content/how-it-works";

const CODING_ASSISTANTS = ["claude-code", "codex"] as const;

/** When assistants look, and how to make it a habit. */
export function HabitSection() {
  const { chat, coding } = habitTexts;
  return (
    <section
      className={combineClassNames(
        sectionWidthStyle,
        "mt-28 sm:mt-40",
      )}
    >
      <h2 className={sectionTitleStyle}>
        {habitTexts.title}
      </h2>
      <div className="mt-12 grid gap-x-16 gap-y-14 sm:mt-16 lg:grid-cols-[3fr_2fr]">
        <div className="grid content-start gap-5 border-t pt-6">
          <div className="flex -space-x-2">
            {CHAT_ASSISTANTS.map((key) => (
              <AssistantTile
                key={key}
                assistantKey={key}
                className="size-11"
              />
            ))}
          </div>
          <h3 className="text-2xl tracking-[-0.035em]">
            {chat.title}
          </h3>
          <p className="max-w-[40rem] text-lg leading-relaxed text-muted-foreground">
            {chat.text}
          </p>
          <CopyField
            isProse
            text={product.assistantSettingsLine}
            label={chat.copy}
          />
        </div>
        <div className="grid content-start gap-5 border-t pt-6">
          <div className="flex -space-x-2">
            {CODING_ASSISTANTS.map((key) => (
              <AssistantTile
                key={key}
                assistantKey={key}
                className="size-11"
              />
            ))}
          </div>
          <h3 className="text-2xl tracking-[-0.035em]">
            {coding.title}
          </h3>
          <p className="text-lg leading-relaxed text-muted-foreground">
            {coding.text}
          </p>
          <Link
            href={publicPages.commandLine.address}
            className="w-fit rounded-sm text-lg underline decoration-border-strong underline-offset-4 hover:decoration-foreground"
          >
            {coding.link}
          </Link>
        </div>
      </div>
    </section>
  );
}
