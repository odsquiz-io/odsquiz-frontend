import { useSyncExternalStore } from "react";

// Mirrors the auth API, which counts ages on the current date in Brazil.
const MAX_AGE = 120;

export function todayInBrazil() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());
}

const neverChanges = () => () => {};

// Undefined on the server, so a prerendered page never carries the date it was built on.
export function useTodayInBrazil() {
  return useSyncExternalStore(neverChanges, todayInBrazil, () => undefined);
}

function dateParts(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

  if (!match) {
    return undefined;
  }

  const [year, month, day] = match.slice(1).map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  return date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
    ? { year, month, day }
    : undefined;
}

// Completed years on today's date in Brazil, or undefined when the date is not a valid birth date:
// malformed, in the future or more than 120 years ago. February 29 birthdays count on March 1.
export function ageToday(birthDate: string, today = todayInBrazil()) {
  const birth = dateParts(birthDate);
  const now = dateParts(today);

  if (!birth || !now || birthDate > today) {
    return undefined;
  }

  const hadBirthday =
    now.month > birth.month || (now.month === birth.month && now.day >= birth.day);
  const age = now.year - birth.year - (hadBirthday ? 0 : 1);

  return age <= MAX_AGE ? age : undefined;
}

// A YYYY-MM-DD date read as a calendar day, never shifted by the browser's time zone.
export function formatBirthDate(value: string) {
  return dateParts(value)
    ? new Intl.DateTimeFormat("pt-BR", { dateStyle: "long", timeZone: "UTC" }).format(
        new Date(`${value}T00:00:00Z`),
      )
    : undefined;
}
