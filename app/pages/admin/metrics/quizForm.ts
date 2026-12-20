"use client";

import { useEffect, useState } from "react";
import { fetchQuizForm } from "../../quiz/api";
import type { QuizForm } from "../../quiz/types";

// One request per page load, shared by the filters and the panels that need the questionnaire labels.
let pending: Promise<QuizForm> | null = null;

function loadForm() {
  pending ??= fetchQuizForm().catch((error: unknown) => {
    pending = null;
    throw error;
  });

  return pending;
}

export type FormState = { status: "loading" | "error" } | { status: "ready"; form: QuizForm };

export function useQuizForm(): FormState {
  const [state, setState] = useState<FormState>({ status: "loading" });

  useEffect(() => {
    let isCurrent = true;

    loadForm().then(
      (form) => isCurrent && setState({ status: "ready", form }),
      () => isCurrent && setState({ status: "error" }),
    );

    return () => {
      isCurrent = false;
    };
  }, []);

  return state;
}

export function optionLabel(form: QuizForm | undefined, code: string, value: string) {
  return (
    form?.profile
      .find((field) => field.code === code)
      ?.options.find((option) => option.value === value)?.label ?? value
  );
}
