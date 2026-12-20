import { AccountSuspendedError, isAccountSuspended } from "@/components/SessionProvider";
import { profilePayload } from "./profile";
import type {
  ProfileAnswers,
  ProfileField,
  QuizAnswerOption,
  QuizBlock,
  QuizForm,
  QuizQuestion,
  QuizResult,
  Selections,
} from "./types";

export async function fetchQuizForm() {
  const payload = await request("/api/quiz/form", {}, "Não foi possível carregar o quiz.");

  return formFrom(payload);
}

export async function submitQuiz(selections: Selections, profile: ProfileAnswers, token: string) {
  const payload = await request(
    "/api/quiz/submissions",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        answers: Object.entries(selections)
          .filter(([, answerOptionId]) => answerOptionId)
          .map(([questionId, answerOptionId]) => ({
            question_id: questionId,
            answer_option_id: answerOptionId,
          })),
        profile: profilePayload(profile),
      }),
    },
    "Não foi possível enviar suas respostas. Tente de novo em instantes.",
  );

  return payload as QuizResult;
}

export class QuizSubmitError extends Error {
  constructor(
    message: string,
    readonly code: string,
  ) {
    super(message);
  }
}

async function request(url: string, init: RequestInit, fallbackMessage: string) {
  const response = await fetch(url, init);
  const payload = await readPayload(response);

  if (!response.ok) {
    throw errorFrom(response.status, payload, fallbackMessage);
  }

  return payload;
}

async function readPayload(response: Response): Promise<unknown> {
  const text = await response.text();

  try {
    return text ? JSON.parse(text) : {};
  } catch {
    return {};
  }
}

const codeMessages: Record<string, string> = {
  incomplete_quiz: "Responda pelo menos uma pergunta da Parte 2 para enviar.",
  invalid_profile:
    "Uma das respostas da Parte 1 não foi aceita. Revise o que você contou sobre você e tente de novo.",
  duplicate_question:
    "O questionário mudou enquanto você respondia. Atualize a página e confira suas respostas antes de enviar.",
  question_not_found:
    "O questionário mudou enquanto você respondia. Atualize a página e confira suas respostas antes de enviar.",
  answer_not_found:
    "O questionário mudou enquanto você respondia. Atualize a página e confira suas respostas antes de enviar.",
};

// Chosen by status or code: the API replies with codes or English text, never with page copy.
function errorFrom(status: number, payload: unknown, fallback: string) {
  if (isAccountSuspended(payload)) {
    return new AccountSuspendedError(
      "Sua conta está suspensa, por isso não é possível enviar respostas do quiz.",
    );
  }

  if (status === 401) {
    return new Error("Sua sessão expirou. Entre de novo para continuar.");
  }

  const code = isRecord(payload) && typeof payload.code === "string" ? payload.code : "";

  if (codeMessages[code]) {
    return new QuizSubmitError(codeMessages[code], code);
  }

  return new Error(fallback);
}

function formFrom(payload: unknown): QuizForm {
  if (!isRecord(payload)) {
    return { edition: 0, profile: [], blocks: [] };
  }

  return {
    edition: typeof payload.edition === "number" ? payload.edition : 0,
    profile: listOf(payload.profile).map(fieldFrom).filter((field) => field.code),
    blocks: listOf(payload.blocks)
      .map(blockFrom)
      .filter((block) => block.questions.length > 0),
  };
}

function fieldFrom(value: unknown): ProfileField {
  const field = isRecord(value) ? value : {};
  const kind = field.kind === "select" || field.kind === "text" ? field.kind : "choice";

  return {
    code: text(field.code),
    label: text(field.label),
    text: text(field.text),
    hint: text(field.hint),
    kind,
    max_length: typeof field.max_length === "number" ? field.max_length : 0,
    options: listOf(field.options)
      .filter(isRecord)
      .map((option) => ({ value: text(option.value), label: text(option.label) }))
      .filter((option) => option.value),
  };
}

function blockFrom(value: unknown): QuizBlock {
  const block = isRecord(value) ? value : {};

  return {
    code: text(block.code),
    title: text(block.title),
    note: text(block.note),
    questions: listOf(block.questions)
      .filter(isRecord)
      .map((question) => ({
        ...(question as QuizQuestion),
        options: (listOf(question.options) as QuizAnswerOption[])
          .slice()
          .sort((a, b) => a.option_value - b.option_value),
      }))
      .sort((a, b) => a.number - b.number),
  };
}

const text = (value: unknown) => (typeof value === "string" ? value : "");

const listOf = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}
