"use client";

import { useEffect, useMemo, useState } from "react";
import { LoginRequired } from "@/components/LoginRequired";
import { OdsBand } from "@/components/OdsBand";
import { PageHeader } from "@/components/PageHeader";
import { AccountSuspendedError, useSession } from "@/components/SessionProvider";
import { eyebrow, primaryButton, secondaryButton } from "@/components/styles";
import { useAuthToken } from "@/lib/auth";
import { odsGoals } from "@/lib/ods";
import { fetchQuizForm, QuizSubmitError, submitQuiz } from "./quiz/api";
import { clearDraft, loadDraft, saveDraft } from "./quiz/draft";
import { PrivacyNotice } from "./quiz/PrivacyNotice";
import { suggestedMunicipality, withSuggestion } from "./quiz/profile";
import { ProfileStep } from "./quiz/ProfileStep";
import { QuestionCard } from "./quiz/QuestionCard";
import { ResultPanel } from "./quiz/ResultPanel";
import { ReviewPanel, type QuizNotice } from "./quiz/ReviewPanel";
import { answeredQuestions, formQuestions, quizSteps, type QuizStep } from "./quiz/steps";
import { STEPPER_ID, Stepper } from "./quiz/Stepper";
import { SupportLine } from "./quiz/SupportLine";
import type {
  ProfileAnswers,
  QuizForm,
  QuizQuestion,
  QuizResult,
  QuizStatus,
  Selections,
} from "./quiz/types";

const MUNICIPALITY = "municipality";
const STEP_TITLE_ID = "quiz-step-title";

function errorMessage(error: unknown, fallback: string) {
  if (error instanceof TypeError) {
    return "Não foi possível conectar ao quiz. Confira sua conexão e tente de novo.";
  }

  return error instanceof Error ? error.message : fallback;
}

export default function Quiz() {
  const token = useAuthToken();
  const { signOutSuspended, user } = useSession();
  const [form, setForm] = useState<QuizForm | null>(null);
  const [selections, setSelections] = useState<Selections>({});
  const [profile, setProfile] = useState<ProfileAnswers>({});
  const [step, setStep] = useState(0);
  const [result, setResult] = useState<QuizResult | null>(null);
  const [status, setStatus] = useState<QuizStatus>("loading");
  const [loadError, setLoadError] = useState("");
  const [notice, setNotice] = useState<QuizNotice | null>(null);
  // A new object on every move, so the effect below runs even when the step stays the same.
  const [navigation, setNavigation] = useState<{ target: string } | null>(null);

  useEffect(() => {
    let isCurrent = true;

    fetchQuizForm().then(
      (nextForm) => {
        if (!isCurrent) {
          return;
        }

        const draft = loadDraft(nextForm, quizSteps(nextForm).length);
        setForm(nextForm);
        setSelections(draft.selections);
        setProfile(draft.profile);
        setStep(draft.step);
        setStatus("idle");
      },
      (error: unknown) => {
        if (isCurrent) {
          setStatus("error");
          setLoadError(errorMessage(error, "Algo deu errado ao carregar o quiz."));
        }
      },
    );

    return () => {
      isCurrent = false;
    };
  }, []);

  const steps = useMemo(() => (form ? quizSteps(form) : []), [form]);
  const questions = useMemo(() => (form ? formQuestions(form) : []), [form]);
  const suggestion = suggestedMunicipality(
    form?.profile.find((field) => field.code === MUNICIPALITY),
    user,
  );
  const answers = useMemo(
    () => withSuggestion(profile, MUNICIPALITY, suggestion),
    [profile, suggestion],
  );

  useEffect(() => {
    if (form && status !== "success") {
      saveDraft(form.edition, { selections, profile, step });
    }
  }, [form, profile, selections, status, step]);

  useEffect(() => {
    const target = navigation ? document.getElementById(navigation.target) : null;
    if (!target) {
      return;
    }

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const anchor =
      target.id === STEP_TITLE_ID ? (document.getElementById(STEPPER_ID) ?? target) : target;
    anchor.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    const focusable =
      target.id === STEP_TITLE_ID
        ? target
        : (target.querySelector<HTMLElement>("input, select") ?? target);
    focusable.focus({ preventScroll: true });
  }, [navigation]);

  function goTo(index: number, target = STEP_TITLE_ID) {
    setStep(index);
    setNotice(null);
    setNavigation({ target });
  }

  async function handleSubmit() {
    if (!form) {
      return;
    }

    if (!token) {
      setNotice({ text: "Entre na sua conta para enviar suas respostas." });
      return;
    }

    const firstBlock = steps.findIndex((item) => item.kind === "block");
    if (answeredQuestions(questions, selections) === 0) {
      setNotice({ text: "Responda pelo menos uma pergunta da Parte 2 para enviar.", step: firstBlock });
      return;
    }

    setStatus("submitting");
    setNotice(null);

    try {
      const submission = await submitQuiz(selections, answers, token);
      clearDraft(form.edition);
      setResult(submission);
      setStatus("success");
    } catch (error) {
      if (error instanceof AccountSuspendedError) {
        signOutSuspended();
      }

      const code = error instanceof QuizSubmitError ? error.code : "";
      setStatus("idle");
      setNotice({
        text: errorMessage(error, "Algo deu errado ao enviar o quiz."),
        step:
          code === "invalid_profile"
            ? steps.findIndex((item) => item.kind === "profile")
            : code === "incomplete_quiz"
              ? firstBlock
              : undefined,
      });
    }
  }

  const current = steps[step];

  return (
    <main className="min-h-svh flex-1 bg-[var(--color-app-background)] pb-24 text-[var(--color-app-foreground)] transition-colors">
      <div className="mx-auto max-w-6xl px-4 pt-36 sm:px-6 sm:pt-44">
        <PageHeader
          label="Quiz individual"
          title="Qual ODS tem mais a ver com a sua realidade?"
          actions={questions.length > 0 ? <QuizFacts questions={questions} /> : undefined}
        >
          Este questionário ajuda você a perceber como os 18 Objetivos de
          Desenvolvimento Sustentável (ODS) aparecem no lugar onde você vive.
          Não existe resposta certa ou errada: responda pelo que você vive e
          observa.
        </PageHeader>
        <p className="mt-4 max-w-3xl text-lg font-bold leading-relaxed">
          As respostas são anônimas e analisadas apenas em conjunto. Todas as
          perguntas são opcionais. Leva cerca de 10 minutos.
        </p>

        {status === "loading" ? (
          <div role="status" className="mt-12 flex items-center gap-4 text-[var(--color-muted)]">
            <OdsBand className="h-1.5 w-20 origin-left motion-safe:animate-[draw_1.2s_ease-in-out_infinite_alternate]" />
            Carregando perguntas…
          </div>
        ) : null}

        {form && steps.length === 0 ? (
          <p className="mt-12 text-[var(--color-muted)]">
            Nenhuma pergunta disponível no momento. Volte mais tarde.
          </p>
        ) : null}

        {loadError ? (
          <div role="alert" className="mt-12 max-w-3xl rounded-lg border-2 border-[var(--color-error)] p-6">
            <p className="font-bold text-[var(--color-error)]">{loadError}</p>
            <p className="mt-2 text-[var(--color-muted)]">Atualize a página para tentar de novo.</p>
          </div>
        ) : null}

        {token === null && !result ? (
          <LoginRequired
            className="mt-12 max-w-4xl"
            message="Você pode responder sem conta, mas só consegue enviar e ver o resultado depois de entrar. O que você marcar fica guardado nesta aba enquanto você faz login."
          />
        ) : null}
      </div>

      {result ? (
        <ResultPanel questions={questions} result={result} selections={selections} />
      ) : current ? (
        <div className="mx-auto mt-12 max-w-6xl px-4 sm:px-6">
          <PrivacyNotice />

          <div className="mt-12 max-w-4xl">
            <Stepper
              current={step}
              steps={steps}
              selections={selections}
              profile={answers}
              onSelect={(index) => goTo(index)}
            />

            <section aria-labelledby={STEP_TITLE_ID} className="mt-10">
              <StepHeader step={current} index={step} count={steps.length} />

              <div className="mt-8">
                {current.kind === "profile" ? (
                  <ProfileStep
                    fields={current.fields}
                    profile={answers}
                    suggestedCode={profile[MUNICIPALITY] === undefined && suggestion ? MUNICIPALITY : ""}
                    onChange={(code, value) =>
                      setProfile((currentProfile) => ({ ...currentProfile, [code]: value }))
                    }
                  />
                ) : (
                  <ol aria-label={`Perguntas do ${current.short}`} className="grid gap-4">
                    {current.block.questions.map((question) => (
                      <QuestionCard
                        key={question.id}
                        question={question}
                        selectedOptionID={selections[question.id]}
                        total={questions.length}
                        onChange={(answerOptionId) =>
                          setSelections((currentSelections) => {
                            const next = { ...currentSelections };
                            if (answerOptionId) {
                              next[question.id] = answerOptionId;
                            } else {
                              delete next[question.id];
                            }
                            return next;
                          })
                        }
                      />
                    ))}
                  </ol>
                )}
              </div>

              {step === steps.length - 1 ? (
                <>
                  <SupportLine className="mt-8" />
                  <ReviewPanel
                    notice={notice}
                    steps={steps}
                    selections={selections}
                    profile={answers}
                    submitting={status === "submitting"}
                    token={token}
                    onGoTo={goTo}
                    onSubmit={handleSubmit}
                  />
                </>
              ) : null}

              <StepNavigation steps={steps} index={step} onGoTo={goTo} />
            </section>
          </div>
        </div>
      ) : null}
    </main>
  );
}

const instruction = "Marque a opção que mais se aproxima da sua realidade.";

function StepHeader({ count, index, step }: { count: number; index: number; step: QuizStep }) {
  const position = `Etapa ${index + 1} de ${count}`;

  return (
    <header>
      <p className={eyebrow}>
        {step.kind === "profile" ? (
          position
        ) : (
          <>
            <span aria-hidden="true">{position} · </span>
            {step.part}
          </>
        )}
      </p>
      <h2
        id={STEP_TITLE_ID}
        tabIndex={-1}
        className="mt-3 scroll-mt-32 text-3xl font-extrabold leading-tight tracking-[-0.01em] [font-stretch:82%] focus:outline-none sm:text-5xl"
      >
        {step.kind === "profile" ? null : <span className="sr-only">{position}: </span>}
        {step.title}
      </h2>
      {step.kind === "block" ? (
        <>
          <p className="mt-4 text-lg text-[var(--color-muted)]">{instruction}</p>
          {step.block.note ? (
            <p className="mt-6 rounded-md border-l-4 border-[var(--color-app-foreground)] bg-[var(--color-header-background)] px-5 py-4 font-semibold leading-relaxed">
              {step.block.note}
            </p>
          ) : null}
        </>
      ) : null}
    </header>
  );
}

function StepNavigation({
  index,
  onGoTo,
  steps,
}: {
  index: number;
  onGoTo: (index: number) => void;
  steps: QuizStep[];
}) {
  const previous = steps[index - 1];
  const next = steps[index + 1];

  return (
    <nav
      aria-label="Navegação entre etapas"
      className="mt-10 flex flex-col-reverse gap-3 border-t border-[var(--color-header-border)] pt-6 sm:flex-row sm:items-center sm:justify-between"
    >
      {previous ? (
        <button type="button" onClick={() => onGoTo(index - 1)} className={secondaryButton}>
          <span aria-hidden="true">←&nbsp;</span>Voltar
          <span className="sr-only">: {previous.title}</span>
        </button>
      ) : (
        <span />
      )}
      {next ? (
        <button
          type="button"
          onClick={() => onGoTo(index + 1)}
          className={primaryButton}
        >
          Continuar<span className="sr-only sm:not-sr-only">: {next.short}</span>
          <span aria-hidden="true">&nbsp;→</span>
        </button>
      ) : null}
    </nav>
  );
}

function QuizFacts({ questions }: { questions: QuizQuestion[] }) {
  const goalsCovered = new Set(questions.map((question) => question.ods_number)).size;

  return (
    <div className="flex origin-bottom-left gap-10 motion-safe:animate-[zoom_700ms_cubic-bezier(0.2,0.8,0.2,1)_both]">
      <Fact value={questions.length} label="perguntas" />
      <Fact value={goalsCovered} label={`de ${odsGoals.length} ODS`} />
    </div>
  );
}

function Fact({ label, value }: { label: string; value: number }) {
  return (
    <p>
      <span className="block font-display text-6xl font-extrabold leading-none tabular-nums [font-stretch:75%]">
        {value}
      </span>
      <span className="mt-2 block text-sm font-bold text-[var(--color-muted)]">{label}</span>
    </p>
  );
}
