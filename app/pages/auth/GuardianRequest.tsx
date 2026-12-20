"use client";

import type { Ref, SyntheticEvent } from "react";
import { useState } from "react";
import { flushSync } from "react-dom";
import { focusRing, secondaryButton } from "@/components/styles";
import { ADULT_AGE, APPROVAL_DAYS, GUARDIAN_AGE } from "@/lib/legal";
import { fieldMessages, isEmail } from "@/lib/validation";
import { type Result, ResultMessage } from "../initiatives/manage/ResultMessage";
import { requestGuardian } from "./api";
import { Field } from "./Field";

export type GuardianStatus = "guardian_pending" | "guardian_required";

export type BlockedAccount = {
  email: string;
  password: string;
  status: GuardianStatus;
};

const requestErrors: Record<string, string> = {
  invalid_credentials: "E-mail ou senha incorretos. Entre de novo para indicar um responsável.",
  guardian_not_needed: "Sua conta não precisa mais de um responsável. Tente entrar de novo.",
  account_suspended:
    "Esta conta foi suspensa pela moderação do ODS Quiz e não pode entrar no momento.",
  invalid_request: "Confira o e-mail e tente de novo.",
};

function failureMessage(status: number, code?: string) {
  if (code && code in requestErrors) {
    return requestErrors[code];
  }

  if (status === 429) {
    return "Muitas tentativas seguidas. Espere um pouco e tente de novo.";
  }

  return status >= 500
    ? "O serviço de contas está indisponível no momento. Tente de novo em instantes."
    : "Não foi possível enviar o pedido. Tente de novo.";
}

// Shown after a sign-in refused for an account under 16 that has no approved guardian.
export function GuardianRequest({
  account,
  headingRef,
}: {
  account: BlockedAccount;
  headingRef: Ref<HTMLHeadingElement>;
}) {
  const [status, setStatus] = useState(account.status);
  const [guardianEmail, setGuardianEmail] = useState("");
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result>();
  const [sending, setSending] = useState(false);
  const pending = status === "guardian_pending";

  async function handleSubmit(event: SyntheticEvent<HTMLFormElement, SubmitEvent>) {
    event.preventDefault();

    if (sending) {
      return;
    }

    const email = guardianEmail.trim();
    const validationError = !email
      ? "Informe o e-mail do responsável."
      : !isEmail(email)
        ? fieldMessages.email
        : email.toLowerCase() === account.email.trim().toLowerCase()
          ? "Indique o e-mail de outra pessoa, não o da sua conta."
          : "";

    setResult(undefined);

    if (validationError) {
      flushSync(() => setError(validationError));
      document.getElementById("auth-guardianEmail")?.focus();
      return;
    }

    setError("");
    setSending(true);

    try {
      const { response, code } = await requestGuardian(account.email, account.password, email);

      if (response.ok) {
        setStatus("guardian_pending");
        setGuardianEmail("");
        setResult({
          tone: "success",
          text: `Pedido enviado. Quando a pessoa da conta ${email} aprovar a sua no perfil dela, você poderá entrar.`,
        });
        return;
      }

      if (code === "invalid_guardian" || code === "guardian_required") {
        flushSync(() =>
          setError(code === "invalid_guardian" ? fieldMessages.guardian : fieldMessages.guardianRequired),
        );
        document.getElementById("auth-guardianEmail")?.focus();
        return;
      }

      setResult({ tone: "error", text: failureMessage(response.status, code) });
    } catch {
      setResult({
        tone: "error",
        text: "Não foi possível conectar ao serviço de contas. Tente de novo.",
      });
    } finally {
      setSending(false);
    }
  }

  return (
    <section
      aria-labelledby="guardian-title"
      className="border-t border-[var(--color-header-border)] p-6 sm:p-8"
    >
      <h2
        ref={headingRef}
        id="guardian-title"
        tabIndex={-1}
        className={`scroll-mt-32 text-2xl font-extrabold leading-tight [font-stretch:85%] ${focusRing}`}
      >
        {pending ? "Sua conta espera uma aprovação" : "Sua conta precisa de um responsável"}
      </h2>
      <p className="mt-3 leading-relaxed text-[var(--color-muted)]">
        {pending
          ? `Quem tem menos de ${GUARDIAN_AGE} anos só usa o ODS Quiz depois que a mãe, o pai ou responsável legal aprova a conta. Peça para a pessoa que você indicou entrar na conta dela e aprovar a sua em “Perfil”, na seção “Contas sob sua responsabilidade”. Contas novas que ninguém aprovar em até ${APPROVAL_DAYS} dias depois do cadastro são apagadas.`
          : `Quem tem menos de ${GUARDIAN_AGE} anos só usa o ODS Quiz com a aprovação da mãe, do pai ou responsável legal, e sua conta não está ligada a nenhum. Peça ajuda a um adulto responsável por você que tenha conta no ODS Quiz e indique o e-mail dele abaixo. Contas novas que ninguém aprovar em até ${APPROVAL_DAYS} dias depois do cadastro são apagadas.`}
      </p>

      <form noValidate onSubmit={handleSubmit} className="mt-6">
        <h3 className="mb-4 text-lg font-bold">
          {pending ? "Indicar outro responsável" : "Indicar um responsável"}
        </h3>
        <Field
          autoComplete="off"
          error={error}
          field="guardianEmail"
          hint={`A pessoa precisa ter ${ADULT_AGE} anos ou mais e uma conta no ODS Quiz.`}
          label="E-mail do responsável"
          type="email"
          value={guardianEmail}
          onChange={(value) => {
            setGuardianEmail(value);
            setError("");
          }}
        />
        <ResultMessage className="mt-4" result={result} />
        <button
          type="submit"
          aria-disabled={sending || undefined}
          className={`mt-6 w-full ${secondaryButton} aria-disabled:cursor-wait aria-disabled:opacity-60`}
        >
          {sending ? "Enviando…" : "Enviar pedido de aprovação"}
        </button>
      </form>
    </section>
  );
}
