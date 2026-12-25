import type { ReactNode } from "react";

/** One flat layer with a large title and one picture. */
export function OpeningLayer({
  title,
  text,
  picture,
  children,
}: {
  title: string;
  text: string;
  picture: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section className="px-2 pt-2 sm:px-3 sm:pt-3">
      <div className="relative grid gap-10 overflow-hidden rounded-xl border border-accent-border bg-accent-panel p-6 pt-24 sm:p-10 sm:pt-28 lg:min-h-[min(38rem,calc(100svh-3rem))] lg:grid-cols-[1fr_auto] lg:p-12">
        <div className="grid content-end gap-6 max-lg:order-last lg:gap-8">
          <h1 className="max-w-[11ch] text-[clamp(2.75rem,6.6vw,6.5rem)] leading-[0.96] tracking-[-0.055em] wrap-anywhere">
            {title}
          </h1>
          <p className="max-w-[36rem] text-lg leading-relaxed text-muted-foreground">
            {text}
          </p>
          {children}
        </div>
        <div className="size-40 sm:size-56 lg:-mt-16 lg:-mr-24 lg:size-[min(40vw,34rem)] lg:self-center">
          {picture}
        </div>
      </div>
    </section>
  );
}
