import {
  FLAT_SHAPE_SIZE,
  type FlatShapeName,
  flatShapes,
} from "./flat-shapes";

/** A flat shape as decoration, in the colour of the text. */
export function FlatShape({
  shape,
  className,
}: {
  shape: FlatShapeName;
  className?: string;
}) {
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${FLAT_SHAPE_SIZE} ${FLAT_SHAPE_SIZE}`}
      fill="currentColor"
      className={className}
    >
      <path d={flatShapes[shape]} />
    </svg>
  );
}
