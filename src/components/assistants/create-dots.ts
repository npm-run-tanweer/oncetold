/** All positions go from 0 to 1, across the whole logo. */
export interface Dots {
  /** One step further. Tells whether any dot still moves. */
  move: () => boolean;
  show: (
    showDot: (left: number, top: number) => void,
  ) => void;
  scatter: () => void;
  pushFrom: (left: number, top: number) => void;
  letGo: () => void;
}

const PULL_HOME = 0.045;
const SLOWING = 0.84;
const PUSH_RADIUS = 0.17;
const PUSH_STRENGTH = 0.011;
const AT_REST = 0.00004;
/** For each dot: its place, its speed, and its home. */
const VALUES = 6;

export function createDots({
  path,
  pathSize,
  dotsAcross,
  share,
}: {
  path: string;
  pathSize: number;
  dotsAcross: number;
  share: number;
}): Dots {
  const homes = findHomes(
    path,
    pathSize,
    dotsAcross,
    share,
  );
  const values = new Float32Array(homes.length * VALUES);
  for (const [index, [left, top]] of homes.entries()) {
    values.set(
      [left, top, 0, 0, left, top],
      index * VALUES,
    );
  }
  let pointer: { left: number; top: number } | null = null;

  return {
    move: () => {
      let fastest = 0;
      for (let at = 0; at < values.length; at += VALUES) {
        const [left = 0, top = 0] = values.subarray(at);
        let speedLeft = values[at + 2] ?? 0;
        let speedTop = values[at + 3] ?? 0;
        speedLeft +=
          ((values[at + 4] ?? 0) - left) * PULL_HOME;
        speedTop +=
          ((values[at + 5] ?? 0) - top) * PULL_HOME;
        if (pointer) {
          const awayLeft = left - pointer.left;
          const awayTop = top - pointer.top;
          const distance =
            Math.hypot(awayLeft, awayTop) || 0.001;
          const push =
            Math.max(0, 1 - distance / PUSH_RADIUS) *
            PUSH_STRENGTH;
          speedLeft += (awayLeft / distance) * push;
          speedTop += (awayTop / distance) * push;
        }
        speedLeft *= SLOWING;
        speedTop *= SLOWING;
        values[at] = left + speedLeft;
        values[at + 1] = top + speedTop;
        values[at + 2] = speedLeft;
        values[at + 3] = speedTop;
        fastest = Math.max(
          fastest,
          Math.abs(speedLeft),
          Math.abs(speedTop),
        );
      }
      return fastest > AT_REST;
    },
    show: (showDot) => {
      for (let at = 0; at < values.length; at += VALUES) {
        showDot(values[at] ?? 0, values[at + 1] ?? 0);
      }
    },
    scatter: () => {
      for (let at = 0; at < values.length; at += VALUES) {
        values[at] = Math.random();
        values[at + 1] = Math.random();
      }
    },
    pushFrom: (left, top) => {
      pointer = { left, top };
    },
    letGo: () => {
      pointer = null;
    },
  };
}

/** Draws the logo unseen, one point for each dot. */
function findHomes(
  path: string,
  pathSize: number,
  dotsAcross: number,
  share: number,
): [number, number][] {
  const canvas = document.createElement("canvas");
  canvas.width = dotsAcross;
  canvas.height = dotsAcross;
  const context = canvas.getContext("2d");
  if (!context) return [];
  const edge = (dotsAcross * (1 - share)) / 2;
  const scale = (dotsAcross * share) / pathSize;
  context.setTransform(scale, 0, 0, scale, edge, edge);
  const shape = new Path2D(path);
  // eslint-disable-next-line unicorn/no-array-fill-with-reference-type -- This is a canvas and not an array.
  context.fill(shape, "evenodd");
  const { data } = context.getImageData(
    0,
    0,
    dotsAcross,
    dotsAcross,
  );
  const homes: [number, number][] = [];
  for (let spot = 0; spot < dotsAcross ** 2; spot += 1) {
    if ((data[spot * 4 + 3] ?? 0) < 110) continue;
    homes.push([
      ((spot % dotsAcross) + 0.5) / dotsAcross,
      (Math.floor(spot / dotsAcross) + 0.5) / dotsAcross,
    ]);
  }
  return homes;
}
