import { focusRing } from "@/components/styles";
import { goalAccent } from "@/lib/ods";
import { goalFor } from "./goals";
import type { QuizStep } from "./steps";
import type { ProfileAnswers, Selections } from "./types";

export const STEPPER_ID = "quiz-stepper";

export function Stepper({
  current,
  onSelect,
  profile,
  selections,
  steps,
}: {
  current: number;
  onSelect: (index: number) => void;
  profile: ProfileAnswers;
  selections: Selections;
  steps: QuizStep[];
}) {
  return (
    <nav id={STEPPER_ID} aria-label="Etapas do questionário" className="scroll-mt-32">
      <ol className="grid grid-cols-6 gap-1.5 sm:gap-3">
        {steps.map((step, index) => {
          const marks = stepMarks(step, selections, profile);
          const answered = marks.filter((mark) => mark.answered).length;

          return (
            <li key={step.key} className="min-w-0">
              <button
                type="button"
                aria-current={index === current ? "step" : undefined}
                onClick={() => onSelect(index)}
                className={`group flex w-full flex-col gap-2 rounded-sm border-b-2 border-transparent pb-2 text-left transition-colors hover:border-[var(--color-muted)] aria-[current=step]:border-[var(--color-app-foreground)] ${focusRing}`}
              >
                <span aria-hidden="true" className="flex h-1.5 gap-px overflow-hidden rounded-full">
                  {marks.map((mark) => (
                    <span
                      key={mark.key}
                      className="flex-1 bg-[var(--color-header-border)] transition-colors duration-500"
                      style={mark.answered ? { backgroundColor: mark.color } : undefined}
                    />
                  ))}
                </span>
                <span
                  aria-hidden="true"
                  className="text-xs font-bold uppercase tracking-[0.08em] text-[var(--color-muted)] group-aria-[current=step]:text-[var(--color-app-foreground)]"
                >
                  <span className="sm:hidden">{step.kind === "profile" ? "Você" : step.block.code}</span>
                  <span className="hidden sm:inline">
                    {step.kind === "profile" ? "Parte 1" : step.short}
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className="hidden truncate text-sm font-bold leading-snug sm:block"
                >
                  {step.kind === "profile" ? step.short : step.block.title}
                </span>
                <span aria-hidden="true" className="text-xs tabular-nums text-[var(--color-muted)]">
                  {answered}/{marks.length}
                </span>
                <span className="sr-only">
                  {step.title}: {answered} de {marks.length} respondidas
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function stepMarks(step: QuizStep, selections: Selections, profile: ProfileAnswers) {
  if (step.kind === "profile") {
    return step.fields.map((field) => ({
      key: field.code,
      answered: Boolean(profile[field.code]?.trim()),
      color: "var(--color-app-foreground)",
    }));
  }

  return step.block.questions.map((question) => ({
    key: question.id,
    answered: Boolean(selections[question.id]),
    color: goalAccent(goalFor(question.ods_number)),
  }));
}
