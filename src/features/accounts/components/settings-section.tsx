import type { ReactNode } from "react";

/** One subject on the settings page. */
export function SettingsSection({
  title,
  text,
  children,
}: {
  title: string;
  text: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="grid gap-x-12 gap-y-4 border-t py-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="grid content-start gap-1.5">
        <h2 className="text-lg">{title}</h2>
        <p className="leading-relaxed text-muted-foreground">
          {text}
        </p>
      </div>
      <div className="flex flex-wrap content-start gap-2 md:justify-end">
        {children}
      </div>
    </section>
  );
}
