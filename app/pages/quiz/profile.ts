import type { SessionUser } from "@/components/SessionProvider";
import type { ProfileAnswers, ProfileField } from "./types";

export const OTHER_STATE = "other_state";

const HOME_STATE = "RJ";

function placeName(name = "") {
  return name.normalize("NFD").replace(/\p{Diacritic}/gu, "").trim().toLowerCase();
}

export function collapseSpaces(value: string) {
  return value.trim().replace(/\s+/g, " ");
}

// Only the answered fields travel; an empty or cleared field means "not answered".
export function profilePayload(profile: ProfileAnswers) {
  const payload: ProfileAnswers = {};

  for (const [code, value] of Object.entries(profile)) {
    const answer = collapseSpaces(value ?? "");
    if (answer) {
      payload[code] = answer;
    }
  }

  return payload;
}

// The account's city when it is one of the listed municipalities, or "another state" for an
// account outside Rio de Janeiro; nothing when the account has no state.
export function suggestedMunicipality(
  field: ProfileField | undefined,
  user: Pick<SessionUser, "city" | "state"> | null | undefined,
) {
  const state = (user?.state ?? "").trim().toUpperCase();
  if (!field || !state) {
    return "";
  }

  if (state !== HOME_STATE) {
    return field.options.some((option) => option.value === OTHER_STATE) ? OTHER_STATE : "";
  }

  const city = placeName(user?.city);
  const match = field.options.find(
    (option) => option.value !== OTHER_STATE && city !== "" && placeName(option.value) === city,
  );

  return match?.value ?? "";
}

// The suggestion stands until the person answers or clears the field (stored as "").
export function withSuggestion(profile: ProfileAnswers, code: string, value: string) {
  return profile[code] === undefined && value ? { ...profile, [code]: value } : profile;
}
