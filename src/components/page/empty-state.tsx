import type { ReactNode } from "react";

/** Says why a list is empty and what to do next. */
export function EmptyState({
  title,
  text,
  children,
}: {
  title: string;
  text: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="grid justify-items-start gap-3 rounded-lg bg-panel p-6 sm:p-10">
      <h2 className="text-3xl tracking-[-0.035em]">
        {title}
      </h2>
      <p className="max-w-[52ch] leading-relaxed text-muted-foreground">
        {text}
      </p>
      {children ? (
        <div className="mt-2 flex flex-wrap gap-2">
          {children}
        </div>
      ) : null}
    </div>
  );
}
