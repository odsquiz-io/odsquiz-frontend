import type { SessionUser } from "@/components/SessionProvider";
import type { Initiative } from "../initiatives/types";

export const SUGGESTION_LIMIT = 3;

type Viewer = Pick<SessionUser, "id" | "cep" | "city" | "state">;

function placeName(name = "") {
  return name.normalize("NFD").replace(/\p{Diacritic}/gu, "").trim().toLowerCase();
}

function sharedDigits(a = "", b = "") {
  const left = a.replace(/\D/g, "");
  const right = b.replace(/\D/g, "");
  let length = 0;
  while (length < left.length && left[length] === right[length]) {
    length += 1;
  }
  return length;
}

// Only initiatives of the viewer's state, other than their own: the same city first, then the closest CEP,
// and equal ones in random order. The goals take turns, the first goal first.
export function suggestInitiatives(
  initiatives: Initiative[],
  goals: number[],
  viewer: Viewer,
  random = Math.random,
) {
  const state = placeName(viewer.state);
  const city = placeName(viewer.city);
  if (!state) {
    return [];
  }

  const byGoal = goals.map((goal) =>
    initiatives
      .filter(
        (initiative) =>
          initiative.id &&
          initiative.main_ods === goal &&
          initiative.owner !== viewer.id &&
          placeName(initiative.state) === state,
      )
      .map((initiative) => ({
        initiative,
        sameCity: city !== "" && placeName(initiative.city) === city,
        closeness: sharedDigits(initiative.cep, viewer.cep),
        order: random(),
      }))
      .sort(
        (a, b) =>
          Number(b.sameCity) - Number(a.sameCity) || b.closeness - a.closeness || a.order - b.order,
      )
      .map(({ initiative }) => initiative),
  );

  const suggestions: Initiative[] = [];
  for (let turn = 0; byGoal.some((list) => turn < list.length); turn += 1) {
    for (const list of byGoal) {
      if (turn < list.length && suggestions.length < SUGGESTION_LIMIT) {
        suggestions.push(list[turn]);
      }
    }
  }
  return suggestions;
}
