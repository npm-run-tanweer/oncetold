import {
  BRAND_MARK_QUARTERS,
  BRAND_MARK_SIZE,
  BRAND_MARK_TOLD,
} from "@/configuration/brand";

/** Our logo: four quarters of one ring, one of them told. */
export function ProductMark({
  size = 24,
  className = "shrink-0",
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      aria-hidden
      width={size}
      height={size}
      viewBox={`0 0 ${BRAND_MARK_SIZE} ${BRAND_MARK_SIZE}`}
      className={className}
    >
      <path
        d={BRAND_MARK_QUARTERS.join("")}
        className="fill-foreground"
      />
      <path d={BRAND_MARK_TOLD} className="fill-accent" />
    </svg>
  );
}
