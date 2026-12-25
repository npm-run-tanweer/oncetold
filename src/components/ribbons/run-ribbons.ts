import {
  strokeRibbons,
  traceQuarter,
  traceTile,
} from "./draw-ribbons";
import {
  createTiles,
  findExit,
  findNext,
  type Side,
  type Tile,
} from "./ribbon-grid";

const SMALLEST_TILE = 56;
const LARGEST_TILE = 108;
const TILES_ACROSS = 16;

/** How many facts travel through the ribbons at a time. */
const TRAVELLERS = 4;
/** In tiles for each second. */
const TRAVEL_SPEED = 3.4;
/** How many quarters behind it stay lit. */
const TRAIL = 6;

/** How far the pointer reaches, in tiles. */
const REACH = 1.7;
/** Seconds until a light is almost gone. */
const LIGHT_LASTS = 0.9;
const TURN_SPEED = 9;
/** A tab that was hidden doesn't jump ahead. */
const LONGEST_STEP = 0.05;

export interface RibbonColours {
  rest: string;
  touched: string;
  traveller: string;
}

interface PassedQuarter {
  column: number;
  row: number;
  entry: Side;
  exit: Side;
}

interface Traveller {
  /** The newest one is last. */
  passed: PassedQuarter[];
  /** From 0 to 1, in the newest quarter. */
  progress: number;
}

/**
 * Draws the ribbons until the returned function is called.
 * Text on top keeps its place free: every tile that touches
 * something with `data-quiet` stays empty.
 */
export function runRibbons(
  canvas: HTMLCanvasElement,
  drawing: CanvasRenderingContext2D,
  {
    scene,
    colours,
    isStill,
  }: {
    scene: HTMLElement;
    colours: RibbonColours;
    isStill: boolean;
  },
): () => void {
  let size = LARGEST_TILE;
  let columns = 0;
  let tiles: Tile[] = [];
  let travellers: Traveller[] = [];
  let touched: Tile | undefined;
  let frame = 0;
  let lastTime = 0;
  let isInView = false;

  function findTile(
    column: number,
    row: number,
  ): Tile | undefined {
    return column >= 0 && column < columns
      ? tiles[row * columns + column]
      : undefined;
  }

  function measure(): void {
    const { width, height, left, top } =
      canvas.getBoundingClientRect();
    if (width === 0) return;
    const sharpness = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(width * sharpness);
    canvas.height = Math.round(height * sharpness);
    size = Math.min(
      LARGEST_TILE,
      Math.max(SMALLEST_TILE, width / TILES_ACROSS),
    );
    columns = Math.ceil(width / size);
    tiles = createTiles(columns, Math.ceil(height / size));
    travellers = [];
    for (const element of scene.querySelectorAll(
      "[data-quiet]",
    )) {
      const box = element.getBoundingClientRect();
      for (const tile of tiles) {
        const tileLeft = left + tile.column * size;
        const tileTop = top + tile.row * size;
        if (
          tileLeft < box.right &&
          tileLeft + size > box.left &&
          tileTop < box.bottom &&
          tileTop + size > box.top
        ) {
          tile.isHidden = true;
        }
      }
    }
    draw(0);
  }

  function startTraveller(): Traveller | undefined {
    const shown = tiles.filter(({ isHidden }) => !isHidden);
    const tile =
      shown[Math.floor(Math.random() * shown.length)];
    if (!tile) return undefined;
    const entry: Side =
      Math.random() < 0.5 ? "left" : "bottom";
    return {
      passed: [
        {
          column: tile.column,
          row: tile.row,
          entry,
          exit: findExit(tile, entry),
        },
      ],
      progress: 0,
    };
  }

  /** Moves it. False once it has left the picture with its trail. */
  function hasMovedOn(
    traveller: Traveller,
    seconds: number,
  ): boolean {
    traveller.progress += seconds * TRAVEL_SPEED;
    while (traveller.progress >= 1) {
      traveller.progress -= 1;
      const newest = traveller.passed.at(-1);
      if (!newest) return false;
      const { column, row, entry } = findNext(
        newest,
        newest.exit,
      );
      const tile = findTile(column, row);
      if (!tile || tile.isHidden) return false;
      traveller.passed.push({
        column,
        row,
        entry,
        exit: findExit(tile, entry),
      });
      if (traveller.passed.length > TRAIL) {
        traveller.passed.shift();
      }
    }
    return true;
  }

  function draw(seconds: number): void {
    const sharpness = canvas.width / canvas.clientWidth;
    drawing.setTransform(sharpness, 0, 0, sharpness, 0, 0);
    drawing.clearRect(
      0,
      0,
      canvas.clientWidth,
      canvas.clientHeight,
    );
    drawing.beginPath();
    for (const tile of tiles) {
      if (seconds > 0) settle(tile, seconds);
      if (!tile.isHidden) trace(tile);
    }
    strokeRibbons(drawing, size, colours.rest);
    for (const tile of tiles) {
      if (tile.isHidden || tile.light < 0.02) continue;
      drawing.beginPath();
      trace(tile);
      strokeRibbons(
        drawing,
        size,
        colours.touched,
        tile.light,
      );
    }
    for (const traveller of travellers) {
      drawTraveller(traveller);
    }
  }

  function trace(tile: Tile): void {
    traceTile(drawing, {
      left: tile.column * size,
      top: tile.row * size,
      size,
      turns: tile.shownTurns,
    });
  }

  function drawTraveller({
    passed,
    progress,
  }: Traveller): void {
    const newest = passed.length - 1;
    for (const [index, quarter] of passed.entries()) {
      const age = newest - index;
      drawing.beginPath();
      traceQuarter(drawing, {
        left: quarter.column * size,
        top: quarter.row * size,
        size,
        entry: quarter.entry,
        exit: quarter.exit,
        from: 0,
        to: age === 0 ? progress : 1,
      });
      strokeRibbons(
        drawing,
        size,
        colours.traveller,
        Math.max(0, 1 - (age + progress) / TRAIL) ** 1.6,
      );
    }
  }

  function step(time: number): void {
    const seconds = Math.min(
      LONGEST_STEP,
      (time - lastTime) / 1000,
    );
    lastTime = time;
    travellers = travellers.filter((traveller) =>
      hasMovedOn(traveller, seconds),
    );
    while (travellers.length < TRAVELLERS) {
      const traveller = startTraveller();
      if (!traveller) break;
      travellers.push(traveller);
    }
    draw(seconds);
    frame = isInView ? requestAnimationFrame(step) : 0;
  }

  function touch(event: PointerEvent): void {
    const box = canvas.getBoundingClientRect();
    const across = (event.clientX - box.left) / size;
    const down = (event.clientY - box.top) / size;
    const tile = findTile(
      Math.floor(across),
      Math.floor(down),
    );
    if (!tile || tile === touched) return;
    touched = tile;
    tile.turns += 1;
    for (const near of tiles) {
      const distance = Math.hypot(
        near.column + 0.5 - across,
        near.row + 0.5 - down,
      );
      near.light = Math.max(
        near.light,
        1 - distance / REACH,
      );
    }
  }

  const sizes = new ResizeObserver(measure);
  sizes.observe(canvas);
  const views = new IntersectionObserver(([entry]) => {
    isInView = entry?.isIntersecting === true;
    if (!isInView || frame !== 0) return;
    lastTime = performance.now();
    frame = requestAnimationFrame(step);
  });
  if (!isStill) {
    views.observe(canvas);
    scene.addEventListener("pointermove", touch);
  }
  return () => {
    cancelAnimationFrame(frame);
    sizes.disconnect();
    views.disconnect();
    scene.removeEventListener("pointermove", touch);
  };
}

/** Moves a tile towards its turn, and dims its light. */
function settle(tile: Tile, seconds: number): void {
  const rest = tile.turns - tile.shownTurns;
  tile.shownTurns =
    rest < 0.002
      ? tile.turns
      : tile.shownTurns +
        rest * (1 - Math.exp(-TURN_SPEED * seconds));
  tile.light *= Math.exp((-4 * seconds) / LIGHT_LASTS);
}
