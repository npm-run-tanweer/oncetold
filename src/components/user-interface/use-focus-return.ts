import { useState } from "react";

/**
 * Leads the focus back to where a dialog was opened. Our
 * dialogs open from state and not from a trigger, so the
 * library can't know the place by itself.
 */
export function useFocusReturn() {
  // The first render comes before the focus moves.
  const [places] = useState(findPlaces);
  return (event: Event) => {
    event.preventDefault();
    const target =
      places.find((place) => place.isConnected) ??
      document.querySelector("main");
    if (!target) return;
    // A row can only take the focus after this.
    if (target.tabIndex < 0) target.tabIndex = -1;
    target.focus();
  };
}

/**
 * The button itself, or else the row next to it: an edited
 * or deleted fact takes its own row away.
 */
function findPlaces(): HTMLElement[] {
  const opener = findOpener();
  const row = opener?.closest("li");
  return [
    opener,
    row?.nextElementSibling,
    row?.previousElementSibling,
  ].filter((place) => place instanceof HTMLElement);
}

function findOpener(): Element | null {
  const { activeElement } = document;
  // A menu is gone by then, but not the button it is for.
  const buttonId = activeElement
    ?.closest("[role=menu]")
    ?.getAttribute("aria-labelledby");
  return buttonId
    ? document.querySelector(`#${CSS.escape(buttonId)}`)
    : activeElement;
}
