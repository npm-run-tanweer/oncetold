"use client";

import { Search, X } from "runeicons-react";
import { useRef, useState } from "react";

import { Icon } from "@/components/icons/icon";
import { Button } from "@/components/user-interface/button";
import { Input } from "@/components/user-interface/input";

/** Waits for a short pause in typing, in milliseconds. */
const TIME_BEFORE_SEARCHING = 250;

export function SearchField({
  search,
  onSearch,
}: {
  search: string;
  onSearch: (search: string) => void;
}) {
  const field = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(null);
  const [text, setText] = useState(search);
  const [lastSearch, setLastSearch] = useState(search);
  if (search !== lastSearch) {
    setLastSearch(search);
    // "Clear filters" empties the field as well.
    if (!search) setText("");
  }

  const changeText = (nextText: string) => {
    setText(nextText);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(
      () => onSearch(nextText.trim()),
      TIME_BEFORE_SEARCHING,
    );
  };
  return (
    <div role="search" className="relative">
      <Icon
        of={Search}
        size={22}
        className="pointer-events-none absolute top-1/2 left-5 -translate-y-1/2 text-muted-foreground"
      />
      <Input
        ref={field}
        type="search"
        autoFocus
        autoComplete="off"
        aria-label="Search your facts"
        placeholder="Launch date, budget…"
        value={text}
        onChange={(event) => changeText(event.target.value)}
        className="h-16 rounded-lg pr-16 pl-14 text-xl [&::-webkit-search-cancel-button]:hidden"
      />
      {text ? (
        <Button
          variant="ghost"
          size="icon"
          aria-label="Clear the search"
          className="absolute top-1/2 right-3 -translate-y-1/2"
          onClick={() => {
            changeText("");
            field.current?.focus();
          }}
        >
          <Icon of={X} size={18} />
        </Button>
      ) : null}
    </div>
  );
}
