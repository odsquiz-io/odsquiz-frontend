import type { ProfileAnswers, QuizForm, Selections } from "./types";

export type QuizDraft = {
  selections: Selections;
  profile: ProfileAnswers;
  step: number;
};

// Kept only in this tab, so a reload or a trip to the login page does not lose the answers.
const draftKey = (edition: number) => `odsquiz-quiz-draft-${edition}`;

export function loadDraft(form: QuizForm, stepCount: number): QuizDraft {
  const empty: QuizDraft = { selections: {}, profile: {}, step: 0 };

  let stored: unknown;
  try {
    stored = JSON.parse(window.sessionStorage.getItem(draftKey(form.edition)) ?? "null");
  } catch {
    return empty;
  }

  if (!isRecord(stored)) {
    return empty;
  }

  return {
    selections: knownSelections(form, stored.selections),
    profile: knownProfile(form, stored.profile),
    step:
      typeof stored.step === "number" && Number.isInteger(stored.step)
        ? Math.min(Math.max(stored.step, 0), Math.max(stepCount - 1, 0))
        : 0,
  };
}

export function saveDraft(edition: number, draft: QuizDraft) {
  try {
    window.sessionStorage.setItem(draftKey(edition), JSON.stringify(draft));
  } catch {
    // Without storage (private mode, full quota) the answers only live on the page.
  }
}

export function clearDraft(edition: number) {
  try {
    window.sessionStorage.removeItem(draftKey(edition));
  } catch {
    // Nothing was stored.
  }
}

// Answers to questions or options that no longer exist are dropped.
function knownSelections(form: QuizForm, value: unknown): Selections {
  const selections: Selections = {};
  if (!isRecord(value)) {
    return selections;
  }

  for (const question of form.blocks.flatMap((block) => block.questions)) {
    const answer = value[question.id];
    if (typeof answer === "string" && question.options.some((option) => option.id === answer)) {
      selections[question.id] = answer;
    }
  }

  return selections;
}

// A cleared field is kept as "", so a suggested answer is not filled in again.
function knownProfile(form: QuizForm, value: unknown): ProfileAnswers {
  const profile: ProfileAnswers = {};
  if (!isRecord(value)) {
    return profile;
  }

  for (const field of form.profile) {
    const answer = value[field.code];
    if (typeof answer !== "string") {
      continue;
    }

    if (field.kind === "text") {
      profile[field.code] = field.max_length > 0 ? answer.slice(0, field.max_length) : answer;
    } else if (answer === "" || field.options.some((option) => option.value === answer)) {
      profile[field.code] = answer;
    }
  }

  return profile;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}
