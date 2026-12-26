"use client";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "motion/react";
import {
  type ClipboardEvent,
  type ComponentProps,
  type FocusEvent,
  type KeyboardEvent,
  type PointerEvent,
  useRef,
  useState,
} from "react";

import { combineClassNames } from "@/components/helpers/combine-class-names";

const PATTERNS = {
  numbers: /^[0-9]$/,
  letters: /^[a-zA-Z]$/,
  both: /^[a-zA-Z0-9]$/,
} as const;

// success draws its own ring in svg, so no css ring here
const RING = {
  idle: "focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent/40",
  success: "border-border-strong",
  error:
    "border-[#FF3B30]/70 ring-2 ring-[#FF3B30]/50 delay-150",
} as const;

const SUCCESS = "#34C759";

const SIZES = {
  sm: {
    box: "size-10 rounded-lg",
    text: "text-base",
    caret: "h-5",
    gap: "gap-1.5",
    pixels: 40,
    radius: 8,
  },
  md: {
    box: "size-12 rounded-xl",
    text: "text-lg",
    caret: "h-6",
    gap: "gap-2",
    pixels: 48,
    radius: 12,
  },
  lg: {
    box: "size-12 rounded-xl sm:size-14 sm:rounded-2xl",
    text: "text-xl",
    caret: "h-7",
    gap: "gap-2 sm:gap-2.5",
    pixels: 56,
    radius: 16,
  },
} as const;

const SLOT_CLASS =
  "border border-border-strong bg-surface text-center font-mono font-medium text-transparent caret-transparent outline-none transition-all duration-200 selection:bg-transparent disabled:cursor-not-allowed disabled:opacity-50";

const ROLL_SPRING = {
  type: "spring",
  stiffness: 500,
  damping: 34,
} as const;
const CARET_SPRING = {
  type: "spring",
  stiffness: 500,
  damping: 40,
} as const;
const BLINK = {
  duration: 1.1,
  times: [0, 0.5, 0.5, 1],
  repeat: Infinity,
  ease: "linear" as const,
};

const ROLL = {
  initial: { y: "110%" },
  exit: (isCleared: boolean) => ({
    y: isCleared ? "110%" : "-110%",
  }),
};

const SHAKE = [0, -5, 4, -2, 0];

function toSlots(code: string, length: number): string[] {
  return Array.from(
    { length },
    (_, index) => code[index] ?? "",
  );
}

export type OtpStatus = "idle" | "success" | "error";

export type OtpInputProperties = Omit<
  ComponentProps<"div">,
  "onChange" | "value" | "defaultValue"
> & {
  length?: number;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  onComplete?: (value: string) => void;
  type?: keyof typeof PATTERNS;
  size?: keyof typeof SIZES;
  status?: OtpStatus;
  mask?: boolean;
  disabled?: boolean;
  autoFocus?: boolean;
  slotClassName?: string;
  firstInputId?: string;
  ariaDescribedBy?: string | undefined;
  ariaInvalid?: boolean | undefined;
};

/** Animated one-time-password input from Rare UI. */
export function OtpInput({
  length = 6,
  value,
  defaultValue = "",
  onChange,
  onComplete,
  type = "numbers",
  size = "md",
  status = "idle",
  mask = false,
  disabled,
  autoFocus,
  className,
  slotClassName,
  firstInputId,
  ariaDescribedBy,
  ariaInvalid,
  ...props
}: OtpInputProperties) {
  const [uncontrolled, setUncontrolled] = useState(() =>
    toSlots(defaultValue, length),
  );
  const [isCleared, setIsCleared] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState<
    number | null
  >(null);
  const [caretX, setCaretX] = useState(0);
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  const cells = useRef<(HTMLDivElement | null)[]>([]);
  // the slot the user deliberately moved to, so a full code only changes on purpose
  const editingAt = useRef<number | null>(null);
  const isReducedMotion = useReducedMotion();

  // padded, not joined: joining would close a gap left by a mid-code backspace
  const slots =
    value === undefined
      ? Array.from(
          { length },
          (_, index) => uncontrolled[index] ?? "",
        )
      : toSlots(value, length);
  const isNumeric = type === "numbers";
  const scale = SIZES[size];
  const focusedSlot =
    focusedIndex === null
      ? undefined
      : slots.at(focusedIndex);
  const isCaretVisible =
    focusedIndex !== null && !focusedSlot;

  const commit = (next: string[]) => {
    if (value === undefined) setUncontrolled(next);
    const code = next.join("");
    onChange?.(code);
    if (next.every(Boolean)) onComplete?.(code);
  };

  const setCharacterAt = (
    index: number,
    character: string,
  ) => {
    setIsCleared(!character);
    commit(
      slots.map((slot, slotIndex) =>
        slotIndex === index ? character : slot,
      ),
    );
  };

  const focusAt = (index: number) => {
    const input =
      inputs.current[
        Math.min(Math.max(index, 0), length - 1)
      ];
    input?.focus();
    input?.select();
  };

  const fill = (index: number, characters: string[]) => {
    const room = Math.min(
      characters.length,
      length - index,
    );
    const next = [...slots];
    for (const [offset, character] of characters
      .slice(0, room)
      .entries()) {
      next[index + offset] = character;
    }
    setIsCleared(false);
    commit(next);
    editingAt.current = null;
    focusAt(index + room);
  };

  const handleChange = (index: number, raw: string) => {
    const characters = [...raw].filter((character) =>
      PATTERNS[type].test(character),
    );
    if (characters.length === 0) return;

    // typing into a filled slot appends, so keep only the new character
    let typed: string | null = null;
    if (characters.length === 1) {
      typed = characters[0] ?? null;
    } else if (
      characters.length === 2 &&
      characters[0] === slots[index]
    ) {
      typed = characters[1] ?? null;
    }

    if (typed === null) {
      // anything longer arrived at once: a paste or an SMS autofill
      fill(index, characters);
      return;
    }

    if (
      slots.every(Boolean) &&
      editingAt.current !== index
    ) {
      return;
    }

    setCharacterAt(index, typed);
    editingAt.current = null;
    focusAt(index + 1);
  };

  const handleKeyDown = (
    index: number,
    event: KeyboardEvent<HTMLInputElement>,
  ) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      editingAt.current = Math.max(index - 1, 0);
      focusAt(index - 1);
      return;
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      editingAt.current = Math.min(index + 1, length - 1);
      focusAt(index + 1);
      return;
    }
    if (event.key !== "Backspace") return;
    event.preventDefault();
    if (slots.at(index)) {
      setCharacterAt(index, "");
    } else if (index > 0) {
      setCharacterAt(index - 1, "");
      focusAt(index - 1);
    }
  };

  const handlePaste = (
    index: number,
    event: ClipboardEvent<HTMLInputElement>,
  ) => {
    event.preventDefault();
    const pasted = [
      ...event.clipboardData.getData("text"),
    ].filter((character) => PATTERNS[type].test(character));
    if (pasted.length > 0) fill(index, pasted);
  };

  // clicking past the first gap lands on the gap, so a code stays contiguous
  const handlePointerDown = (
    index: number,
    event: PointerEvent<HTMLInputElement>,
  ) => {
    const firstEmpty = slots.findIndex((slot) => !slot);
    const target =
      firstEmpty === -1
        ? index
        : Math.min(index, firstEmpty);
    editingAt.current = target;
    if (target === index) return;
    event.preventDefault();
    focusAt(target);
  };

  const handleRowFocus = (
    event: FocusEvent<HTMLDivElement>,
  ) => {
    const index = inputs.current.indexOf(
      event.target as HTMLInputElement,
    );
    const cell = cells.current[index];
    setFocusedIndex(index);
    if (cell) {
      setCaretX(cell.offsetLeft + cell.offsetWidth / 2);
    }
  };

  const handleRowBlur = (
    event: FocusEvent<HTMLDivElement>,
  ) => {
    if (
      !event.currentTarget.contains(
        event.relatedTarget as Node | null,
      )
    ) {
      setFocusedIndex(null);
    }
  };

  const positionKeys = Array.from(
    { length },
    (_, position) => `slot-${position}`,
  );
  const labelPrefix = isNumeric ? "Digit" : "Character";

  return (
    <div
      data-slot="otp-input"
      data-status={status}
      className={combineClassNames(
        "relative inline-flex",
        className,
      )}
      {...props}
    >
      <motion.div
        onFocus={handleRowFocus}
        onBlur={handleRowBlur}
        animate={{
          x:
            status === "error" && !isReducedMotion
              ? SHAKE
              : 0,
        }}
        transition={{ duration: 0.32, ease: "easeOut" }}
        data-slot="otp-input-row"
        className={combineClassNames(
          "relative flex items-center",
          scale.gap,
        )}
      >
        {slots.map((slot, index) => (
          <div
            key={positionKeys[index]}
            ref={(element) => {
              cells.current[index] = element;
            }}
            data-slot="otp-input-cell"
            data-filled={Boolean(slot)}
            className="relative"
          >
            <input
              ref={(element) => {
                inputs.current[index] = element;
              }}
              id={index === 0 ? firstInputId : undefined}
              data-slot="otp-input-slot"
              data-filled={Boolean(slot)}
              value={slot}
              onChange={(event) =>
                handleChange(index, event.target.value)
              }
              onKeyDown={(event) =>
                handleKeyDown(index, event)
              }
              onPaste={(event) => handlePaste(index, event)}
              onPointerDown={(event) =>
                handlePointerDown(index, event)
              }
              onFocus={(event) => event.target.select()}
              type={mask ? "password" : "text"}
              inputMode={isNumeric ? "numeric" : "text"}
              autoCapitalize={
                isNumeric ? undefined : "characters"
              }
              autoComplete={
                index === 0 ? "one-time-code" : "off"
              }
              autoFocus={autoFocus && index === 0}
              disabled={disabled}
              aria-describedby={ariaDescribedBy}
              aria-invalid={ariaInvalid}
              aria-label={`${labelPrefix} ${index + 1} of ${length}`}
              className={combineClassNames(
                SLOT_CLASS,
                scale.box,
                scale.text,
                RING[status],
                slotClassName,
              )}
            />

            <AnimatePresence>
              {status === "success" ? (
                <motion.svg
                  aria-hidden
                  data-slot="otp-input-ring"
                  viewBox={`0 0 ${scale.pixels} ${scale.pixels}`}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="pointer-events-none absolute inset-0 size-full"
                >
                  <motion.rect
                    x={1}
                    y={1}
                    width={scale.pixels - 2}
                    height={scale.pixels - 2}
                    rx={scale.radius - 1}
                    fill="none"
                    stroke={SUCCESS}
                    strokeWidth={2}
                    initial={
                      isReducedMotion
                        ? false
                        : { pathLength: 0 }
                    }
                    animate={{ pathLength: 1 }}
                    transition={
                      isReducedMotion
                        ? { duration: 0 }
                        : {
                            duration: 0.45,
                            ease: "easeOut",
                            delay: 0.15 + index * 0.05,
                          }
                    }
                  />
                </motion.svg>
              ) : null}
            </AnimatePresence>

            <span className="pointer-events-none absolute inset-0 grid place-items-center overflow-hidden">
              <AnimatePresence
                initial={false}
                custom={isCleared}
              >
                {slot ? (
                  <motion.span
                    key={slot}
                    custom={isCleared}
                    variants={ROLL}
                    initial={
                      isReducedMotion ? false : "initial"
                    }
                    animate={{ y: 0 }}
                    exit={
                      isReducedMotion
                        ? { opacity: 0 }
                        : "exit"
                    }
                    transition={
                      isReducedMotion
                        ? { duration: 0 }
                        : ROLL_SPRING
                    }
                    data-slot="otp-input-char"
                    className={combineClassNames(
                      "font-mono font-semibold text-foreground tabular-nums",
                      scale.text,
                    )}
                  >
                    {mask ? "•" : slot}
                  </motion.span>
                ) : null}
              </AnimatePresence>
            </span>
          </div>
        ))}

        {isCaretVisible ? (
          <motion.span
            aria-hidden
            data-slot="otp-input-caret"
            initial={false}
            animate={{
              x: caretX - 1,
              y: "-50%",
              opacity: [1, 1, 0, 0],
            }}
            transition={{
              x: isReducedMotion
                ? { duration: 0 }
                : CARET_SPRING,
              opacity: BLINK,
            }}
            className={combineClassNames(
              "pointer-events-none absolute top-1/2 left-0 w-0.5 rounded-full bg-accent",
              scale.caret,
            )}
          />
        ) : null}
      </motion.div>
    </div>
  );
}

export default OtpInput;
