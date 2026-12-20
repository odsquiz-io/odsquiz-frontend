import type { ChangeEvent, ReactNode } from "react";
import { control, controlBorder, dateScheme, selectChevron } from "@/components/styles";

export function Field({
  action,
  autoComplete,
  children,
  error,
  field,
  hint,
  inputMode,
  label,
  max,
  minLength,
  onChange,
  options,
  type,
  value,
}: {
  action?: ReactNode;
  autoComplete: string;
  children?: ReactNode;
  error?: string;
  field: string;
  hint?: string;
  inputMode?: "numeric";
  label: string;
  max?: string;
  minLength?: number;
  onChange: (value: string) => void;
  options?: string[];
  type?: "date" | "email" | "password" | "text";
  value: string;
}) {
  const id = `auth-${field}`;
  const describedBy = [hint ? `${id}-hint` : "", error ? `${id}-error` : ""]
    .filter(Boolean)
    .join(" ");
  const controlProps = {
    required: true,
    id,
    name: field,
    autoComplete,
    value,
    "aria-invalid": Boolean(error),
    "aria-describedby": describedBy || undefined,
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      onChange(event.target.value),
  };
  const controlClassName = `${control} ${controlBorder(Boolean(error))}`;

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-bold">
        {label}
      </label>
      {hint ? (
        <p id={`${id}-hint`} className="mt-1 text-sm text-[var(--color-muted)]">
          {hint}
        </p>
      ) : null}
      <div className="mt-2 flex flex-col gap-3 sm:flex-row">
        {options ? (
          <div className="relative w-full">
            <select {...controlProps} className={`${controlClassName} appearance-none pr-12`}>
              <option value="" disabled>
                Selecione
              </option>
              {options.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
            <span
              aria-hidden="true"
              className={selectChevron}
            />
          </div>
        ) : (
          <input
            {...controlProps}
            type={type}
            inputMode={inputMode}
            max={max}
            minLength={minLength}
            className={`${controlClassName} ${type === "date" ? dateScheme : ""}`}
          />
        )}
        {action}
      </div>
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-2 text-sm font-semibold text-[var(--color-error)]">
          {error}
        </p>
      ) : null}
    </div>
  );
}
