import {
  AccountSuspendedError,
  SessionEndedError,
  sessionEndOf,
  type SessionUser,
} from "@/components/SessionProvider";
import { ADULT_AGE } from "@/lib/legal";
import { fieldMessages } from "@/lib/validation";

type AccountUpdate = Pick<SessionUser, "name" | "cep" | "city" | "state">;

export type Dependent = {
  id: string;
  name: string;
  email: string;
  status: "pending" | "approved";
  approved_at: string | null;
  // Only on a request never approved: the account is deleted after it.
  approval_deadline?: string | null;
};

export async function updateAccount(account: AccountUpdate, token: string) {
  const response = await fetch("/api/auth/me", {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(account),
  });

  const payload = await readPayload(response);

  throwIfSessionEnded(payload, "por isso não é possível salvar alterações");

  if (!response.ok) {
    const code = (payload as { code?: unknown } | null)?.code;
    throw new AccountUpdateError(
      errorMessage(response.status),
      typeof code === "string" ? code : undefined,
    );
  }

  return payload as SessionUser;
}

export async function fetchDependents(token: string) {
  const response = await fetch("/api/auth/dependents", {
    headers: { Authorization: `Bearer ${token}` },
  });
  const payload = await readPayload(response);

  throwIfSessionEnded(payload, "por isso não é possível ver as contas sob sua responsabilidade");

  if (!response.ok) {
    throw new AccountUpdateError(
      response.status >= 500
        ? "O serviço de contas está indisponível no momento."
        : "Não foi possível carregar as contas sob sua responsabilidade.",
    );
  }

  const items = (payload as { items?: unknown } | null)?.items;
  return Array.isArray(items) ? (items as Dependent[]) : [];
}

export async function approveDependent(
  token: string,
  dependentId: string,
  birthDate?: string,
) {
  const response = await fetch(`/api/auth/dependents/${encodeURIComponent(dependentId)}/approve`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(birthDate ? { consent: true, birth_date: birthDate } : { consent: true }),
  });
  const payload = await readPayload(response);

  throwIfSessionEnded(payload, "por isso não é possível aprovar contas");

  if (!response.ok) {
    throw dependentError(response.status, payload, "Não foi possível aprovar a conta.");
  }

  return payload as Dependent;
}

export async function removeDependent(token: string, dependentId: string) {
  const response = await fetch(`/api/auth/dependents/${encodeURIComponent(dependentId)}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  const payload = await readPayload(response);

  throwIfSessionEnded(payload, "por isso não é possível concluir a ação");

  if (!response.ok) {
    throw dependentError(response.status, payload, "Não foi possível concluir a ação.");
  }
}

export class AccountUpdateError extends Error {
  code?: string;

  constructor(message: string, code?: string) {
    super(message);
    this.code = code;
  }
}

const dependentMessages: Record<string, string> = {
  consent_required: "Para aprovar, marque a declaração.",
  invalid_birth_date: fieldMessages.birthDate,
  guardian_underage: `Só quem tem ${ADULT_AGE} anos ou mais pode aprovar a conta de outra pessoa.`,
  dependent_not_found: "Essa conta não está mais ligada a você.",
};

function dependentError(status: number, payload: unknown, fallback: string) {
  const code = (payload as { code?: unknown } | null)?.code;

  if (typeof code === "string" && code in dependentMessages) {
    return new AccountUpdateError(dependentMessages[code], code);
  }

  if (status === 401) {
    return new AccountUpdateError("Sua sessão expirou. Entre de novo para continuar.");
  }

  return new AccountUpdateError(
    status >= 500
      ? "O serviço de contas está indisponível no momento. Tente de novo em instantes."
      : fallback,
    typeof code === "string" ? code : undefined,
  );
}

// A suspended account, or one under 16 that lost its guardian, cannot keep its session.
function throwIfSessionEnded(payload: unknown, consequence: string) {
  const reason = sessionEndOf(payload);

  if (reason === "account_suspended") {
    throw new AccountSuspendedError(`Sua conta está suspensa, ${consequence}.`);
  }

  if (reason) {
    throw new SessionEndedError(
      reason,
      `Sua conta precisa da aprovação de um responsável, ${consequence}.`,
    );
  }
}

async function readPayload(response: Response): Promise<unknown> {
  const text = await response.text();

  try {
    return text ? JSON.parse(text) : {};
  } catch {
    return {};
  }
}

// Chosen by status: the auth API replies with codes or English text, never with page copy.
function errorMessage(status: number) {
  if (status === 400) {
    return "Confira seus dados e tente de novo.";
  }

  if (status === 401) {
    return "Sua sessão expirou. Entre de novo para salvar as alterações.";
  }

  if (status === 404) {
    return "Não encontramos sua conta.";
  }

  return status >= 500
    ? "O serviço de contas está indisponível no momento. Tente de novo em instantes."
    : "Não foi possível salvar seus dados. Tente de novo.";
}
