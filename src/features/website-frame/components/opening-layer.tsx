import type { ReactNode } from "react";

/** Opening banner for interior pages, scaled cleanly. */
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
    <section className="relative overflow-hidden border-b pt-24 pb-12 sm:pt-28 sm:pb-16">
      <div
        aria-hidden
        className="runtime-atmosphere pointer-events-none absolute inset-0"
      />
      <div
        aria-hidden
        className="runtime-grid pointer-events-none absolute inset-0"
      />
      <div className="relative mx-auto grid max-w-[74rem] items-center gap-8 px-5 sm:px-8 lg:grid-cols-[1fr_14rem] lg:px-10">
        <div className="grid gap-4 max-lg:order-last">
          <h1 className="max-w-[16ch] font-serif text-[clamp(2.4rem,4.8vw,3.75rem)] leading-[1.03] tracking-[-0.025em] wrap-anywhere">
            {title}
          </h1>
          <p className="max-w-[36rem] text-[0.9375rem] leading-relaxed text-muted-foreground sm:text-base">
            {text}
          </p>
          {children}
        </div>
        <div className="size-28 sm:size-36 lg:size-48 lg:justify-self-end">
          {picture}
        </div>
      </div>
    </section>
  );
}
