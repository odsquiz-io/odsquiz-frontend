import type { ProfileAnswers, ProfileField, QuizBlock, QuizForm, QuizQuestion, Selections } from "./types";

export type QuizStep =
  | { kind: "profile"; key: string; part: string; title: string; short: string; fields: ProfileField[] }
  | { kind: "block"; key: string; part: string; title: string; short: string; block: QuizBlock };

export const PROFILE_PART = "Parte 1 — Sobre você";
export const PLACE_PART = "Parte 2 — O lugar onde você vive";

export function quizSteps(form: QuizForm): QuizStep[] {
  const steps: QuizStep[] = form.blocks.map((block) => ({
    kind: "block",
    key: `block-${block.code}`,
    part: PLACE_PART,
    title: `Bloco ${block.code} — ${block.title}`,
    short: `Bloco ${block.code}`,
    block,
  }));

  if (form.profile.length === 0) {
    return steps;
  }

  return [
    {
      kind: "profile",
      key: "profile",
      part: PROFILE_PART,
      title: PROFILE_PART,
      short: "Sobre você",
      fields: form.profile,
    },
    ...steps,
  ];
}

export function formQuestions(form: QuizForm): QuizQuestion[] {
  return form.blocks.flatMap((block) => block.questions);
}

export function stepProgress(step: QuizStep, selections: Selections, profile: ProfileAnswers) {
  if (step.kind === "profile") {
    return {
      answered: step.fields.filter((field) => Boolean(profile[field.code]?.trim())).length,
      total: step.fields.length,
    };
  }

  return {
    answered: step.block.questions.filter((question) => Boolean(selections[question.id])).length,
    total: step.block.questions.length,
  };
}

export function answeredQuestions(questions: QuizQuestion[], selections: Selections) {
  return questions.filter((question) => Boolean(selections[question.id])).length;
}
