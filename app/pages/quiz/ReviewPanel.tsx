import Link from "next/link";
import { OdsBand } from "@/components/OdsBand";
import { focusRing, primaryButton, surface } from "@/components/styles";
import { stepProgress, type QuizStep } from "./steps";
import type { ProfileAnswers, Selections } from "./types";

export type QuizNotice = { text: string; step?: number };

const linkButton = `text-left font-bold underline underline-offset-4 transition hover:text-[var(--color-link-hover)] ${focusRing}`;

export function ReviewPanel({
  notice,
  onGoTo,
  onSubmit,
  profile,
  selections,
  steps,
  submitting,
  token,
}: {
  notice: QuizNotice | null;
  onGoTo: (index: number, target?: string) => void;
  onSubmit: () => void;
  profile: ProfileAnswers;
  selections: Selections;
  steps: QuizStep[];
  submitting: boolean;
  token: string | null | undefined;
}) {
  const progress = steps.map((step, index) => ({ step, index, ...stepProgress(step, selections, profile) }));
  const blocks = progress.filter(({ step }) => step.kind === "block");
  const about = progress.find(({ step }) => step.kind === "profile");
  const answered = blocks.reduce((sum, item) => sum + item.answered, 0);
  const total = blocks.reduce((sum, item) => sum + item.total, 0);
  const missing = progress.filter((item) => item.answered < item.total);
  const missingCount = missing.reduce((sum, item) => sum + item.total - item.answered, 0);

  return (
    <section aria-labelledby="quiz-review-title" className={`mt-10 overflow-hidden ${surface}`}>
      <OdsBand className="h-1.5" />
      <div className="p-6 sm:p-8">
        <h3 id="quiz-review-title" className="text-2xl font-extrabold [font-stretch:85%] sm:text-3xl">
          Antes de enviar
        </h3>
        <p className="mt-3 text-[var(--color-muted)]">
          Você respondeu {answered} de {total} perguntas da Parte 2
          {about ? ` e ${about.answered} de ${about.total} sobre você` : ""}.
        </p>

        {missing.length > 0 ? (
          <>
            <p className="mt-4">
              {missingCount === 1 ? "1 pergunta ficou" : `${missingCount} perguntas ficaram`} sem
              resposta. Todas são opcionais: envie assim ou volte para responder.
            </p>
            <ul className="mt-3 grid gap-2">
              {missing.map(({ step, index, answered: done, total: count }) => (
                <li key={step.key}>
                  <button
                    type="button"
                    onClick={() => onGoTo(index, firstMissing(step, selections, profile))}
                    className={linkButton}
                  >
                    {step.title}: {count - done} sem resposta
                  </button>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="mt-4">Todas as perguntas foram respondidas.</p>
        )}

        <div role="alert">
          {notice ? (
            <p className="mt-6 font-semibold text-[var(--color-error)]">
              {notice.text}
              {notice.step !== undefined && steps[notice.step] ? (
                <>
                  {" "}
                  <button type="button" onClick={() => onGoTo(notice.step ?? 0)} className={linkButton}>
                    Ir para {steps[notice.step].title}
                  </button>
                </>
              ) : null}
            </p>
          ) : null}
        </div>

        {token === null ? (
          <div className="mt-6">
            <p className="text-[var(--color-muted)]">
              Entre na sua conta para enviar. O que você marcou fica guardado
              nesta aba enquanto você entra.
            </p>
            <Link href="/login" className={`mt-4 ${primaryButton}`}>
              Entrar para enviar
            </Link>
          </div>
        ) : (
          <button
            type="button"
            disabled={!token || submitting}
            onClick={onSubmit}
            className={`mt-6 ${primaryButton} disabled:cursor-not-allowed disabled:opacity-40`}
          >
            {submitting ? "Enviando…" : "Enviar respostas"}
          </button>
        )}
      </div>
    </section>
  );
}

function firstMissing(step: QuizStep, selections: Selections, profile: ProfileAnswers) {
  if (step.kind === "profile") {
    const field = step.fields.find((item) => !profile[item.code]?.trim());
    return field ? `perfil-${field.code}-card` : undefined;
  }

  const question = step.block.questions.find((item) => !selections[item.id]);
  return question ? `pergunta-${question.number}` : undefined;
}
