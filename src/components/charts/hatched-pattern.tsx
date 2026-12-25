/** Diagonal stripes of one flat colour, to fill a shape. */
export function HatchedPattern({
  id,
  colour,
}: {
  id: string;
  colour: string;
}) {
  return (
    <pattern
      id={id}
      width={5}
      height={5}
      patternUnits="userSpaceOnUse"
      patternTransform="rotate(-45)"
    >
      <rect
        width={5}
        height={5}
        fill={colour}
        fillOpacity={0.32}
      />
      <rect width={2} height={5} fill={colour} />
    </pattern>
  );
}
