import type { ReactNode } from "react";

import { ThemeSwitch } from "@/components/theme/theme-switch";
import { websitePages } from "@/configuration/website-pages";

import { ProductName } from "./product-name";

/** The frame of a page with one thing to do on it. */
export function SinglePageFrame({
  title,
  text,
  children,
}: {
  title: string;
  text?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex h-18 items-center justify-between px-5 sm:px-8">
        <ProductName address={websitePages.landing} />
        <ThemeSwitch />
      </header>
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-8 px-5 py-10">
        <div className="grid gap-4">
          <h1 className="text-5xl leading-[1.02] tracking-[-0.035em] sm:text-6xl">
            {title}
          </h1>
          {text ? (
            <div className="text-[1.0625rem] leading-relaxed text-muted-foreground">
              {text}
            </div>
          ) : null}
        </div>
        {children}
      </main>
    </div>
  );
}
