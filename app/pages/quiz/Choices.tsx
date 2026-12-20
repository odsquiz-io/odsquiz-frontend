import { useRef } from "react";
import { focusRing } from "@/components/styles";

export type Choice = { value: string; label: string };

// Options with short labels share a row on wider screens; long ones keep a line each.
function columns(options: Choice[]) {
  const longest = Math.max(0, ...options.map((option) => option.label.length));

  return longest <= 12 ? "sm:grid-cols-3" : longest <= 22 ? "sm:grid-cols-2" : "";
}

export function Choices({
  clearLabel,
  name,
  onChange,
  options,
  selected = "",
}: {
  clearLabel: string;
  name: string;
  onChange: (value: string) => void;
  options: Choice[];
  selected?: string;
}) {
  const listRef = useRef<HTMLDivElement>(null);

  function clear() {
    onChange("");
    listRef.current?.querySelector("input")?.focus();
  }

  return (
    <>
      <div
        ref={listRef}
        className={`mt-6 grid gap-2.5 ${columns(options)}`}
      >
        {options.map((option) => (
          <label
            key={option.value}
            className="flex cursor-pointer items-start gap-3.5 rounded-md border-2 border-[var(--color-header-border)] bg-[var(--color-app-background)] px-4 py-3.5 leading-snug transition-colors hover:border-[var(--ods-edge)] has-checked:border-[var(--ods-edge)] has-checked:bg-[var(--ods)] has-checked:text-[var(--ods-text)] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-[var(--color-focus-ring)]"
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={selected === option.value}
              onChange={() => onChange(option.value)}
              className="mt-0.5 size-5 shrink-0 cursor-pointer appearance-none rounded-full border-2 border-current transition-[border-width] checked:border-[6px] focus-visible:outline-none"
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>

      <ClearButton label={clearLabel} visible={selected !== ""} onClear={clear} />
    </>
  );
}

// Stays in the layout while hidden, so answering does not shift the page.
export function ClearButton({
  label,
  onClear,
  visible,
}: {
  label: string;
  onClear: () => void;
  visible: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClear}
      className={`mt-3 inline-flex min-h-11 items-center gap-2 rounded-md px-2 text-sm font-bold text-[var(--color-muted)] underline underline-offset-4 transition hover:text-[var(--color-app-foreground)] ${focusRing} ${
        visible ? "" : "invisible"
      }`}
    >
      <span aria-hidden="true">×</span>
      Limpar resposta<span className="sr-only">: {label}</span>
    </button>
  );
}
