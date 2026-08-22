"use client";

import { Search, X } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { getSuggestions } from "@/lib/medians";

interface SearchComboboxProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export function SearchCombobox({ value, onChange, disabled }: SearchComboboxProps) {
  const listboxId = useId();
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [open, setOpen] = useState(false);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      const next = getSuggestions(value);
      setSuggestions(next);
      setOpen(focused && next.length > 0);
      setActiveIndex(-1);
    }, 220);
    return () => window.clearTimeout(timeout);
  }, [focused, value]);

  function select(suggestion: string) {
    onChange(suggestion);
    setOpen(false);
    setActiveIndex(-1);
  }

  return (
    <div className="relative">
      <Search aria-hidden="true" className="pointer-events-none absolute left-4 top-[15px] h-5 w-5 text-ink/55" />
      <label className="sr-only" htmlFor="product-query">
        Describe a product
      </label>
      <input
        id="product-query"
        role="combobox"
        aria-autocomplete="list"
        aria-controls={listboxId}
        aria-expanded={open}
        aria-activedescendant={activeIndex >= 0 ? `${listboxId}-${activeIndex}` : undefined}
        autoComplete="off"
        className="h-[52px] w-full rounded-[10px] border border-ink/35 bg-white py-3 pl-12 pr-12 text-[15px] text-ink shadow-sm transition placeholder:text-ink/45 hover:border-ink/60 focus:border-moss focus:outline focus:outline-2 disabled:cursor-not-allowed disabled:opacity-60"
        disabled={disabled}
        placeholder="Try ‘cotton t-shirt’ or ‘1 kg ground beef’"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onFocus={() => {
          setFocused(true);
          setOpen(suggestions.length > 0);
        }}
        onBlur={() => {
          setFocused(false);
          window.setTimeout(() => setOpen(false), 120);
        }}
        onKeyDown={(event) => {
          if (!open || suggestions.length === 0) return;
          if (event.key === "ArrowDown") {
            event.preventDefault();
            setActiveIndex((index) => (index + 1) % suggestions.length);
          } else if (event.key === "ArrowUp") {
            event.preventDefault();
            setActiveIndex((index) => (index <= 0 ? suggestions.length - 1 : index - 1));
          } else if (event.key === "Enter" && activeIndex >= 0) {
            event.preventDefault();
            select(suggestions[activeIndex]);
          } else if (event.key === "Escape") {
            setOpen(false);
          }
        }}
      />
      {value ? (
        <button
          type="button"
          className="absolute right-2.5 top-2.5 grid h-8 w-8 place-items-center rounded-full text-ink/55 hover:bg-celery hover:text-ink focus:outline focus:outline-2"
          onClick={() => onChange("")}
          aria-label="Clear product query"
        >
          <X className="h-4 w-4" />
        </button>
      ) : null}
      {open ? (
        <ul
          id={listboxId}
          role="listbox"
          className="absolute z-20 mt-2 w-full overflow-hidden rounded-[10px] border border-line bg-white py-1 shadow-float"
        >
          {suggestions.map((suggestion, index) => (
            <li
              id={`${listboxId}-${index}`}
              key={suggestion}
              role="option"
              aria-selected={activeIndex === index}
              className={`cursor-pointer px-4 py-3 text-[14px] capitalize ${
                activeIndex === index ? "bg-celery text-moss" : "text-ink hover:bg-celery/70"
              }`}
              onMouseDown={(event) => event.preventDefault()}
              onMouseEnter={() => setActiveIndex(index)}
              onClick={() => select(suggestion)}
            >
              {suggestion}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
