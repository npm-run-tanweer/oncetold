/**
 * The dark colours of globals.css, for pictures, which
 * can't read a style sheet.
 */
export const PICTURE_COLOURS: Record<string, string> = {
  "var(--assistant-claude)": "#d67e55",
  "var(--assistant-chatgpt)": "#47b390",
  "var(--assistant-gemini)": "#6b8be6",
  "var(--assistant-grok)": "#b8963a",
  "var(--assistant-claude-code)": "#ac62ae",
  "var(--assistant-codex)": "#38a9c8",
};

export const BRAND_INK = "#090807";
export const BRAND_PAPER = "#f4f1ec";
export const BRAND_PANEL = "#22130c";
export const BRAND_BORDER = "#592c18";
/** Our ember accent on dark and on light. */
export const BRAND_VIOLET = "#f16322";
export const BRAND_VIOLET_DEEP = "#c84b11";

export const BRAND_MARK_SIZE = 24;

/**
 * Our logo, in a box of 24 by 24: a ring of four quarters,
 * one for each assistant you talk to. One of them has been
 * told something. It uses the accent colour and has the
 * corner of a speech bubble. Together they read as an O.
 */
export const BRAND_MARK_QUARTERS = [
  "M11.2 1V6.6A5.4 5.4 0 0 0 6.6 11.2H1A11 11 0 0 1 11.2 1Z",
  "M12.8 1A11 11 0 0 1 23 11.2H17.4A5.4 5.4 0 0 0 12.8 6.6Z",
  "M23 12.8A11 11 0 0 1 12.8 23V17.4A5.4 5.4 0 0 0 17.4 12.8Z",
] as const;

export const BRAND_MARK_TOLD =
  "M1 12.8H6.6A5.4 5.4 0 0 0 11.2 17.4V23H1Z";
