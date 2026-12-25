import { combineClassNames } from "@/components/helpers/combine-class-names";
import type { MenuPageKey } from "@/configuration/public-pages";

/** Crisp thin-stroke technical icons for public pages. */
export function PageIcon({
  pageKey,
  className,
}: {
  pageKey: MenuPageKey;
  className?: string;
}) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={combineClassNames(
        "size-4 shrink-0",
        className,
      )}
    >
      {renderPaths(pageKey)}
    </svg>
  );
}

function renderPaths(pageKey: MenuPageKey) {
  switch (pageKey) {
    case "documentation": {
      return (
        <>
          <path d="M4 2.25H9.5L12.5 5.25V13.75H4V2.25Z" />
          <path d="M9.5 2.25V5.25H12.5" />
          <path d="M6.25 8.5H10.25M6.25 11H9" />
        </>
      );
    }
    case "commandLine": {
      return (
        <>
          <rect
            x="2"
            y="2.75"
            width="12"
            height="10.5"
            rx="1.75"
          />
          <path d="M4.75 6.25L7 8L4.75 9.75M8.25 10H11" />
        </>
      );
    }
    case "connectorReference": {
      return (
        <>
          <rect
            x="4.5"
            y="5.5"
            width="7"
            height="5.25"
            rx="1.5"
          />
          <path d="M6.25 5.5V3M9.75 5.5V3M8 10.75V13.5" />
        </>
      );
    }
    case "apiReference": {
      return (
        <>
          <path d="M2.75 5.75H12.5M10 3.25L12.5 5.75L10 8.25" />
          <path d="M13.25 10.25H3.5M6 7.75L3.5 10.25L6 12.75" />
        </>
      );
    }
    case "assistants": {
      return (
        <>
          <circle cx="5" cy="5.5" r="2" />
          <circle cx="11" cy="5.5" r="2" />
          <circle cx="8" cy="11" r="2" />
          <path d="M6.8 6.8L7.4 9.1M9.2 6.8L8.6 9.1" />
        </>
      );
    }
    case "trust": {
      return (
        <path d="M8 1.75L13 3.75V7.75C13 10.9 10.8 13.15 8 14.25C5.2 13.15 3 10.9 3 7.75V3.75L8 1.75Z" />
      );
    }
    case "status": {
      return (
        <path d="M2 8.75H4.5L6.25 4.25L9.5 11.75L11.25 8.75H14" />
      );
    }
    case "howItWorks": {
      return (
        <>
          <path d="M8 2.25L13.25 5.25L8 8.25L2.75 5.25L8 2.25Z" />
          <path d="M2.75 8.25L8 11.25L13.25 8.25" />
          <path d="M2.75 11L8 14L13.25 11" />
        </>
      );
    }
  }
}
