import {
  BRAND_MARK_QUARTERS,
  BRAND_MARK_SIZE,
  BRAND_MARK_TOLD,
} from "@/configuration/brand";

const QUARTERS = [BRAND_MARK_TOLD, ...BRAND_MARK_QUARTERS];

/** Our logo, with one quarter more at each stop. */
export function StopMark({
  quarters,
}: {
  quarters: number;
}) {
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${BRAND_MARK_SIZE} ${BRAND_MARK_SIZE}`}
      className="size-8 shrink-0"
    >
      {QUARTERS.map((path, index) => (
        <path
          key={path}
          d={path}
          className={
            index < quarters
              ? "fill-current"
              : "fill-panel-strong"
          }
        />
      ))}
    </svg>
  );
}
