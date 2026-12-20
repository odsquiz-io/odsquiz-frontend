import { type SyntheticEvent, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { NewTabLink } from "@/components/NewTabLink";
import { SectionHeader } from "@/components/SectionHeader";
import { SessionEndedError, type SessionUser, useSession } from "@/components/SessionProvider";
import {
  control,
  controlBorder,
  dateScheme,
  focusRing,
  primaryButton,
  secondaryButton,
  surface,
} from "@/components/styles";
import { ageToday, useTodayInBrazil } from "@/lib/age";
import { ADULT_AGE, GUARDIAN_AGE } from "@/lib/legal";
import { fieldMessages } from "@/lib/validation";
import { focusAfterRemoval } from "../initiatives/manage/focus";
import { type Result, ResultMessage, resultFrom } from "../initiatives/manage/ResultMessage";
import { busyButton } from "../initiatives/manage/styles";
import { AccountUpdateError, approveDependent, type Dependent, removeDependent } from "./api";
import { DependentActivity } from "./DependentActivity";
import { formatDate } from "./format";

const underageMessage = `Só quem tem ${ADULT_AGE} anos ou mais pode aprovar a conta de outra pessoa.`;

export function Dependents({
  dependents,
  onApproved,
  onRemoved,
  token,
  user,
}: {
  dependents: Dependent[];
  onApproved: (dependent: Dependent) => void;
  onRemoved: (dependentId: string) => void;
  token: string;
  user: SessionUser;
}) {
  const { endSession } = useSession();
  const listRef = useRef<HTMLUListElement>(null);
  const emptyRef = useRef<HTMLParagraphElement>(null);
  const [approving, setApproving] = useState<string>();
  const [viewing, setViewing] = useState<string>();
  const [removing, setRemoving] = useState<Dependent>();
  const [result, setResult] = useState<Result>();

  function openApproval(dependent: Dependent) {
    setResult(undefined);
    flushSync(() => setApproving(dependent.id));
    document.getElementById(`consent-${dependent.id}`)?.focus();
  }

  function closeApproval(dependent: Dependent) {
    flushSync(() => setApproving(undefined));
    document.getElementById(`approve-${dependent.id}`)?.focus();
  }

  function approved(dependent: Dependent, name: string) {
    flushSync(() => {
      onApproved(dependent);
      setApproving(undefined);
      setResult({
        tone: "success",
        text: `Pronto! A conta de ${name} foi aprovada e já pode ser usada.`,
      });
    });
    document.getElementById(`remove-${dependent.id}`)?.focus();
  }

  function gone(dependent: Dependent, text: string, tone: Result["tone"] = "success") {
    const index = dependents.indexOf(dependent);

    flushSync(() => {
      onRemoved(dependent.id);
      setApproving(undefined);
      setViewing(undefined);
      setRemoving(undefined);
      setResult({ tone, text });
    });
    focusAfterRemoval(listRef.current, index, emptyRef.current);
  }

  async function remove(dependent: Dependent) {
    try {
      await removeDependent(token, dependent.id);
    } catch (failure) {
      if (failure instanceof SessionEndedError) {
        endSession(failure.reason);
        return;
      }

      if (!(failure instanceof AccountUpdateError && failure.code === "dependent_not_found")) {
        throw failure;
      }
    }

    gone(
      dependent,
      dependent.status === "pending"
        ? `Pedido de ${dependent.name} recusado.`
        : `Vínculo com ${dependent.name} desfeito. A conta dessa pessoa só volta a funcionar com uma nova aprovação.`,
    );
  }

  return (
    <section aria-labelledby="dependents-title" className="pt-24">
      <SectionHeader
        animated={false}
        id="dependents-title"
        label="Contas sob sua responsabilidade"
        title="Quem conta com a sua aprovação."
      >
        Quem tem menos de {GUARDIAN_AGE} anos só usa o ODS Quiz depois que a
        mãe, o pai ou responsável legal aprova a conta. Aprove apenas contas de
        quem está sob a sua responsabilidade. Depois de aprovar, você pode
        ver as iniciativas da conta e desfazer o vínculo quando quiser.
      </SectionHeader>

      <ResultMessage className="mt-8" result={result} />

      {dependents.length > 0 ? (
        <ul ref={listRef} className="mt-8 grid gap-4">
          {dependents.map((dependent) => {
            const pending = dependent.status === "pending";
            const approvedAt = dependent.approved_at
              ? formatDate(dependent.approved_at, { dateStyle: "long" })
              : undefined;
            const deadline = dependent.approval_deadline
              ? formatDate(dependent.approval_deadline, { dateStyle: "long" })
              : undefined;

            return (
              <li key={dependent.id} className={`p-5 ${surface}`}>
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <h3 className="wrap-break-word text-xl font-extrabold leading-tight [font-stretch:85%]">
                      {dependent.name}
                    </h3>
                    <p className="mt-1 text-sm text-[var(--color-muted)] wrap-anywhere">
                      {dependent.email}
                    </p>
                    <p className="mt-1 text-sm font-bold">
                      {pending
                        ? deadline
                          ? `Esperando sua aprovação até ${deadline}`
                          : "Esperando sua aprovação"
                        : approvedAt
                          ? `Aprovada por você em ${approvedAt}`
                          : "Aprovada por você"}
                    </p>
                  </div>
                  <div
                    className={`flex shrink-0 flex-wrap ${pending ? "gap-3" : "gap-x-5 gap-y-1"}`}
                  >
                    {pending ? (
                      <>
                        <button
                          id={`approve-${dependent.id}`}
                          type="button"
                          data-row-focus
                          aria-expanded={approving === dependent.id}
                          aria-controls={`approval-${dependent.id}`}
                          onClick={() =>
                            approving === dependent.id
                              ? closeApproval(dependent)
                              : openApproval(dependent)
                          }
                          className={primaryButton}
                        >
                          Aprovar
                          <span className="sr-only"> a conta de {dependent.name}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setRemoving(dependent)}
                          className={secondaryButton}
                        >
                          Recusar
                          <span className="sr-only"> o pedido de {dependent.name}</span>
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          aria-expanded={viewing === dependent.id}
                          aria-controls={`activity-${dependent.id}`}
                          onClick={() =>
                            setViewing(viewing === dependent.id ? undefined : dependent.id)
                          }
                          className={`font-bold underline-offset-4 hover:underline ${focusRing}`}
                        >
                          {viewing === dependent.id ? "Ocultar iniciativas" : "Ver iniciativas"}
                          <span className="sr-only"> de {dependent.name}</span>
                        </button>
                        <button
                          id={`remove-${dependent.id}`}
                          type="button"
                          data-row-focus
                          onClick={() => setRemoving(dependent)}
                          className={`font-bold text-[var(--color-error)] underline-offset-4 hover:underline ${focusRing}`}
                        >
                          Desfazer vínculo
                          <span className="sr-only"> com {dependent.name}</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {pending && approving === dependent.id ? (
                  <ApprovalForm
                    dependent={dependent}
                    token={token}
                    user={user}
                    onApproved={(approvedDependent) => approved(approvedDependent, dependent.name)}
                    onCancel={() => closeApproval(dependent)}
                    onGone={() =>
                      gone(dependent, "Essa conta não está mais ligada a você.", "error")
                    }
                  />
                ) : null}

                {!pending && viewing === dependent.id ? (
                  <DependentActivity
                    id={`activity-${dependent.id}`}
                    dependent={dependent}
                    token={token}
                  />
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : (
        <p ref={emptyRef} tabIndex={-1} className={`mt-8 text-[var(--color-muted)] ${focusRing}`}>
          Nenhuma conta ligada a você.
        </p>
      )}

      {removing ? (
        <ConfirmDialog
          title={
            removing.status === "pending"
              ? `Recusar o pedido de ${removing.name}?`
              : `Desfazer o vínculo com ${removing.name}?`
          }
          confirmLabel={removing.status === "pending" ? "Recusar pedido" : "Desfazer vínculo"}
          tone="danger"
          onClose={() => setRemoving(undefined)}
          onConfirm={() => remove(removing)}
        >
          {removing.status === "pending"
            ? `A conta de ${removing.name} continua sem funcionar até que outra pessoa responsável a aprove. Se recusar por engano, ${removing.name} pode indicar você de novo ao tentar entrar.${
                removing.approval_deadline
                  ? ` Se ninguém aprovar até ${formatDate(removing.approval_deadline, { dateStyle: "long" })}, a conta é apagada.`
                  : ""
              }`
            : `A conta de ${removing.name} deixa de funcionar e só volta quando uma pessoa responsável a aprovar de novo. Para isso, ${removing.name} precisa indicar um responsável ao tentar entrar.`}
        </ConfirmDialog>
      ) : null}
    </section>
  );
}

type ApprovalErrors = { consent?: string; birthDate?: string };

function ApprovalForm({
  dependent,
  onApproved,
  onCancel,
  onGone,
  token,
  user,
}: {
  dependent: Dependent;
  onApproved: (dependent: Dependent) => void;
  onCancel: () => void;
  onGone: () => void;
  token: string;
  user: SessionUser;
}) {
  const { endSession, updateUser } = useSession();
  // Only a guardian whose account predates birth dates is asked for one.
  const needsBirthDate = !user.birth_date;
  const [consent, setConsent] = useState(false);
  const [birthDate, setBirthDate] = useState("");
  const [errors, setErrors] = useState<ApprovalErrors>({});
  const [result, setResult] = useState<Result>();
  const [sending, setSending] = useState(false);
  const consentId = `consent-${dependent.id}`;
  const birthDateId = `guardian-birth-date-${dependent.id}`;
  const today = useTodayInBrazil();

  function showErrors(nextErrors: ApprovalErrors, form: HTMLFormElement) {
    flushSync(() => setErrors(nextErrors));
    form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }

  async function handleSubmit(event: SyntheticEvent<HTMLFormElement, SubmitEvent>) {
    event.preventDefault();

    if (sending) {
      return;
    }

    const form = event.currentTarget;
    const validationErrors: ApprovalErrors = {};
    const age = birthDate ? ageToday(birthDate) : undefined;

    if (!consent) {
      validationErrors.consent = "Para aprovar, marque a declaração.";
    }

    if (needsBirthDate) {
      if (!birthDate) {
        validationErrors.birthDate = "Informe sua data de nascimento.";
      } else if (age === undefined) {
        validationErrors.birthDate = fieldMessages.birthDate;
      } else if (age < ADULT_AGE) {
        validationErrors.birthDate = underageMessage;
      }
    }

    setResult(undefined);

    if (validationErrors.consent || validationErrors.birthDate) {
      showErrors(validationErrors, form);
      return;
    }

    setErrors({});
    setSending(true);

    try {
      const approvedDependent = await approveDependent(
        token,
        dependent.id,
        needsBirthDate ? birthDate : undefined,
      );

      if (needsBirthDate) {
        updateUser({ ...user, birth_date: birthDate });
      }

      onApproved({ ...dependent, ...approvedDependent, status: "approved" });
    } catch (failure) {
      setSending(false);

      if (failure instanceof SessionEndedError) {
        endSession(failure.reason);
        return;
      }

      const code = failure instanceof AccountUpdateError ? failure.code : undefined;

      if (code === "dependent_not_found") {
        onGone();
        return;
      }

      if (code === "consent_required") {
        showErrors({ consent: "Para aprovar, marque a declaração." }, form);
        return;
      }

      if (needsBirthDate && (code === "invalid_birth_date" || code === "guardian_underage")) {
        showErrors(
          { birthDate: code === "guardian_underage" ? underageMessage : fieldMessages.birthDate },
          form,
        );
        return;
      }

      setResult(resultFrom(failure));
    }
  }

  return (
    <form
      id={`approval-${dependent.id}`}
      noValidate
      onSubmit={handleSubmit}
      className="mt-5 border-t border-[var(--color-header-border)] pt-5"
    >
      <div className="flex items-start gap-3">
        <input
          id={consentId}
          type="checkbox"
          required
          checked={consent}
          aria-invalid={Boolean(errors.consent)}
          aria-describedby={errors.consent ? `${consentId}-error` : undefined}
          onChange={(event) => {
            setConsent(event.target.checked);
            setErrors((current) => ({ ...current, consent: undefined }));
          }}
          className={`mt-0.5 size-5 shrink-0 accent-[var(--color-app-foreground)] ${focusRing}`}
        />
        <label htmlFor={consentId} className="leading-relaxed">
          Declaro que sou mãe, pai ou responsável legal de {dependent.name} e
          autorizo a conta dessa pessoa no ODS Quiz e o tratamento dos dados
          dela conforme a <NewTabLink href="/privacy">política de privacidade</NewTabLink>.
        </label>
      </div>
      {errors.consent ? (
        <p id={`${consentId}-error`} className="mt-2 text-sm font-semibold text-[var(--color-error)]">
          {errors.consent}
        </p>
      ) : null}

      {needsBirthDate ? (
        <div className="mt-5 max-w-md">
          <label htmlFor={birthDateId} className="block text-sm font-bold">
            Sua data de nascimento
          </label>
          <p id={`${birthDateId}-hint`} className="mt-1 text-sm text-[var(--color-muted)]">
            Sua conta ainda não tem data de nascimento. Ela é necessária para
            confirmar que você tem {ADULT_AGE} anos ou mais e fica guardada na
            sua conta.
          </p>
          <input
            id={birthDateId}
            type="date"
            required
            autoComplete="bday"
            value={birthDate}
            max={today}
            aria-invalid={Boolean(errors.birthDate)}
            aria-describedby={[
              `${birthDateId}-hint`,
              errors.birthDate ? `${birthDateId}-error` : "",
            ]
              .filter(Boolean)
              .join(" ")}
            onChange={(event) => {
              setBirthDate(event.target.value);
              setErrors((current) => ({ ...current, birthDate: undefined }));
            }}
            className={`mt-2 ${control} ${controlBorder(Boolean(errors.birthDate))} ${dateScheme}`}
          />
          {errors.birthDate ? (
            <p
              id={`${birthDateId}-error`}
              className="mt-2 text-sm font-semibold text-[var(--color-error)]"
            >
              {errors.birthDate}
            </p>
          ) : null}
        </div>
      ) : null}

      <ResultMessage className="mt-5" result={result} />

      <div className="mt-5 flex flex-wrap gap-3">
        <button
          type="submit"
          aria-disabled={sending || undefined}
          className={`${primaryButton} ${busyButton}`}
        >
          {sending ? "Aguarde..." : "Confirmar aprovação"}
        </button>
        <button type="button" onClick={onCancel} className={secondaryButton}>
          Cancelar
        </button>
      </div>
    </form>
  );
}
