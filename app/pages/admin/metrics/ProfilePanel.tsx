"use client";

import { useState } from "react";
import type { QuizForm } from "../../quiz/types";
import { focusRing } from "../ui/styles";
import { profileFrom } from "./api";
import { profileFieldLabels } from "./filters";
import { formatInteger, formatShare, share } from "./format";
import { useMetrics } from "./hooks";
import { Panel } from "./Panel";
import { optionLabel, useQuizForm } from "./quizForm";
import type { ProfileFieldMetrics, ProfileValue } from "./types";

const TOP = 6;

export function ProfilePanel({ query, className }: { query: string; className?: string }) {
  const state = useMetrics("profile", query, profileFrom);
  const quizForm = useQuizForm();
  const form = quizForm.status === "ready" ? quizForm.form : undefined;

  return (
    <Panel
      id="metrics-profile"
      className={className}
      title="Perfil dos respondentes"
      description="Respostas da Parte 1 do questionário, nos quizzes dos meses do período."
      state={state}
      height={360}
      isEmpty={(result) => result.responses === 0}
      emptyMessage="Sem respostas no período."
    >
      {({ fields, responses }) => (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {fields.map((field) => (
            <FieldCard key={field.code} field={field} form={form} responses={responses} />
          ))}
        </div>
      )}
    </Panel>
  );
}

function FieldCard({
  field,
  form,
  responses,
}: {
  field: ProfileFieldMetrics;
  form?: QuizForm;
  responses: number;
}) {
  const [expanded, setExpanded] = useState(false);
  const values = ordered(field, form);
  const visible = expanded ? values : values.slice(0, TOP);
  const titleId = `metrics-profile-${field.code}`;

  return (
    <section
      aria-labelledby={titleId}
      className="flex min-w-0 flex-col rounded-md border border-[var(--admin-border)] p-3"
    >
      <h3 id={titleId} className="font-[inherit] text-xs font-semibold text-[var(--admin-text)]">
        {profileFieldLabels[field.code] ?? field.code}
      </h3>
      <p className="mt-0.5 text-[0.6875rem] text-[var(--admin-muted)]">
        {formatInteger(field.answered)} de {formatInteger(responses)} responderam (
        {formatShare(field.answered, responses)})
      </p>

      {values.length > 0 ? (
        <ol className="mt-3 flex flex-col gap-2">
          {visible.map((item) => (
            <ValueRow
              key={item.value}
              label={optionLabel(form, field.code, item.value)}
              item={item}
              total={field.answered}
            />
          ))}
        </ol>
      ) : (
        <p className="mt-3 text-xs text-[var(--admin-muted)]">Ninguém respondeu a esta pergunta.</p>
      )}

      {values.length > TOP ? (
        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          aria-expanded={expanded}
          className={`mt-3 self-start rounded-md px-1 py-0.5 text-xs font-medium text-[var(--admin-text)] underline-offset-2 hover:underline ${focusRing}`}
        >
          {expanded ? `Mostrar só os ${TOP} primeiros` : `Mostrar todos (${formatInteger(values.length)})`}
        </button>
      ) : null}
    </section>
  );
}

function ValueRow({ item, label, total }: { item: ProfileValue; label: string; total: number }) {
  return (
    <li className="flex flex-col gap-1">
      <span className="flex items-baseline justify-between gap-2 text-xs text-[var(--admin-text)]">
        <span className="min-w-0 truncate" title={label}>
          {label}
        </span>
        <span className="shrink-0 tabular-nums">
          {formatInteger(item.count)}{" "}
          <span className="text-[var(--admin-muted)]">({formatShare(item.count, total)})</span>
        </span>
      </span>
      <span aria-hidden="true" className="block h-1.5 rounded-full bg-[var(--admin-border)]">
        <span
          className="block h-full rounded-full bg-[var(--mx-series)]"
          style={{ width: `${share(item.count, total)}%` }}
        />
      </span>
    </li>
  );
}

// Answers with a fixed list keep the questionnaire's order (age bands, schooling); open lists stay by count.
function ordered(field: ProfileFieldMetrics, form?: QuizForm) {
  const options = form?.profile.find((item) => item.code === field.code);
  if (!options || options.kind !== "choice") {
    return field.values;
  }

  const position = (value: string) => {
    const index = options.options.findIndex((option) => option.value === value);
    return index < 0 ? options.options.length : index;
  };

  return [...field.values].sort((a, b) => position(a.value) - position(b.value));
}
