import { surface } from "@/components/styles";
import { Choices } from "./Choices";
import { goalColors, goalFor } from "./goals";
import type { QuizQuestion } from "./types";

export function QuestionCard({
  onChange,
  question,
  selectedOptionID,
  total,
}: {
  onChange: (answerOptionId: string) => void;
  question: QuizQuestion;
  selectedOptionID?: string;
  total: number;
}) {
  const goal = goalFor(question.ods_number);

  return (
    <li
      id={`pergunta-${question.number}`}
      tabIndex={-1}
      className={`grid scroll-mt-32 grid-cols-[3rem_minmax(0,1fr)] items-center gap-x-4 gap-y-5 p-5 focus:outline-none sm:grid-cols-[5rem_minmax(0,1fr)] sm:gap-x-6 sm:p-8 ${surface}`}
      style={goalColors(goal)}
    >
      <span
        aria-hidden="true"
        className="font-display text-5xl font-extrabold leading-none tabular-nums [font-stretch:75%] sm:row-span-2 sm:self-start sm:text-7xl"
      >
        {String(question.number).padStart(2, "0")}
      </span>

      <p className="w-fit rounded-[3px] bg-[var(--ods)] px-2.5 py-1 text-sm font-bold leading-snug text-[var(--ods-text)]">
        ODS {goal.number} <span aria-hidden="true">·</span> {goal.name}
      </p>

      <fieldset className="col-span-2 sm:col-span-1 sm:col-start-2">
        <legend className="text-xl font-bold leading-snug sm:text-2xl">
          <span className="sr-only">
            Pergunta {question.number} de {total}:{" "}
          </span>
          {question.text}
        </legend>

        <Choices
          name={question.id}
          clearLabel={`pergunta ${question.number}`}
          options={question.options.map((option) => ({ value: option.id, label: option.label }))}
          selected={selectedOptionID}
          onChange={onChange}
        />
      </fieldset>
    </li>
  );
}
