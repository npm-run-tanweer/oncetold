import type { ReactNode } from "react";

/** The title of a page, with what can be done on it. */
export function PageHeader({
  title,
  text,
  above,
  actions,
}: {
  title: ReactNode;
  text?: ReactNode;
  above?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <header className="grid gap-5 lg:grid-cols-[1fr_auto] lg:items-end">
      <div className="grid gap-3">
        {above ? (
          <div className="text-[0.9375rem] text-muted-foreground">
            {above}
          </div>
        ) : null}
        <h1 className="text-[clamp(2.25rem,5vw,3.5rem)] leading-[1.02] tracking-[-0.035em] wrap-anywhere">
          {title}
        </h1>
        {text ? (
          <div className="max-w-[60ch] text-[1.0625rem] leading-relaxed text-muted-foreground">
            {text}
          </div>
        ) : null}
      </div>
      {actions ? (
        <div className="flex flex-wrap items-center gap-2">
          {actions}
        </div>
      ) : null}
    </header>
  );
}
