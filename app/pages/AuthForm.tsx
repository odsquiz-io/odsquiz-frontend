"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Ref, SyntheticEvent } from "react";
import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { NewTabLink } from "@/components/NewTabLink";
import { OdsBand } from "@/components/OdsBand";
import { focusRing, primaryButton, secondaryButton, surface } from "@/components/styles";
import { ageToday, useTodayInBrazil } from "@/lib/age";
import { storeAuthToken } from "@/lib/auth";
import { lookupCep, states } from "@/lib/cep";
import { ADULT_AGE, APPROVAL_DAYS, GUARDIAN_AGE, LEGAL_VERSION } from "@/lib/legal";
import {
  accountFieldErrors,
  fieldMessages,
  isCep,
  isCityName,
  isEmail,
  isPersonName,
  PASSWORD_MIN_LENGTH,
} from "@/lib/validation";
import { errorCode, readResponse } from "./auth/api";
import { Field } from "./auth/Field";
import { type BlockedAccount, GuardianRequest } from "./auth/GuardianRequest";

type AuthMode = "login" | "signup";

type AuthFormProps = {
  mode: AuthMode;
};

type AuthField =
  | "name"
  | "email"
  | "password"
  | "cep"
  | "city"
  | "state"
  | "birthDate"
  | "guardianEmail"
  | "terms";

type AuthFieldErrors = Partial<Record<AuthField, string>>;

type AuthResponse = {
  token?: string;
  access_token?: string;
  message?: string;
  guardian_status?: string;
};

type ApiErrorResult = {
  fieldErrors?: AuthFieldErrors;
  message: string;
};

const duplicateEmailMessage = "Já existe uma conta com este e-mail.";
const invalidCredentialsMessage = "E-mail ou senha incorretos.";
const unavailableMessage =
  "O serviço de contas está indisponível no momento. Tente de novo em instantes.";
const termsMessage = "Para criar a conta, aceite os termos de uso e a política de privacidade.";

function invalidRequestMessage(mode: AuthMode) {
  return mode === "signup"
    ? "Confira os dados do cadastro e tente de novo."
    : "Confira seu e-mail e sua senha e tente de novo.";
}

function getFallbackErrorMessage(status: number, mode: AuthMode) {
  if (status === 400 || status === 422) {
    return invalidRequestMessage(mode);
  }

  if (status === 401 || status === 403 || (status === 404 && mode === "login")) {
    return invalidCredentialsMessage;
  }

  if (status === 409 && mode === "signup") {
    return duplicateEmailMessage;
  }

  if (status === 429) {
    return "Muitas tentativas seguidas. Espere um pouco e tente de novo.";
  }

  if (status >= 500) {
    return unavailableMessage;
  }

  return "Não foi possível concluir o seu pedido. Tente de novo.";
}

function getApiErrorResult(
  response: Response,
  payload: unknown,
  mode: AuthMode,
): ApiErrorResult {
  const code = errorCode(payload);

  if (code === "account_suspended") {
    return {
      message:
        "Esta conta foi suspensa pela moderação do ODS Quiz e não pode entrar no momento.",
    };
  }

  if (code === "email_already_exists") {
    return {
      fieldErrors: mode === "signup" ? { email: duplicateEmailMessage } : undefined,
      message:
        mode === "signup" ? "Corrija os campos destacados." : duplicateEmailMessage,
    };
  }

  if (code === "invalid_credentials") {
    return { message: invalidCredentialsMessage };
  }

  if (code === "invalid_request") {
    return { message: invalidRequestMessage(mode) };
  }

  if (code === "terms_not_accepted") {
    return { fieldErrors: { terms: termsMessage }, message: "Corrija os campos destacados." };
  }

  if (code === "user_not_found") {
    return { message: "Não encontramos essa conta." };
  }

  if (code === "internal_error") {
    return { message: unavailableMessage };
  }

  const fieldError = code && mode === "signup" ? accountFieldErrors[code] : undefined;

  if (fieldError) {
    const [field, fieldMessage] = fieldError;
    return {
      fieldErrors: { [field as AuthField]: fieldMessage },
      message: "Corrija os campos destacados.",
    };
  }

  return { message: getFallbackErrorMessage(response.status, mode) };
}

function validateAuthForm({
  age,
  birthDate,
  cepDigits,
  city,
  email,
  guardianEmail,
  isSignup,
  name,
  password,
  showGuardian,
  state,
  termsAccepted,
}: {
  age?: number;
  birthDate: string;
  cepDigits: string;
  city: string;
  email: string;
  guardianEmail: string;
  isSignup: boolean;
  name: string;
  password: string;
  showGuardian: boolean;
  state: string;
  termsAccepted: boolean;
}) {
  const errors: AuthFieldErrors = {};
  const trimmedEmail = email.trim();

  if (isSignup && !name.trim()) {
    errors.name = "Informe seu nome.";
  } else if (isSignup && !isPersonName(name)) {
    errors.name = fieldMessages.name;
  }

  if (!trimmedEmail) {
    errors.email = "Informe seu e-mail.";
  } else if (!isEmail(trimmedEmail)) {
    errors.email = fieldMessages.email;
  }

  if (!password) {
    errors.password = "Informe sua senha.";
  } else if (isSignup && password.length < PASSWORD_MIN_LENGTH) {
    errors.password = `A senha precisa ter pelo menos ${PASSWORD_MIN_LENGTH} caracteres.`;
  }

  if (isSignup && cepDigits.length !== 8) {
    errors.cep = "Informe um CEP com 8 números.";
  } else if (isSignup && !isCep(cepDigits)) {
    errors.cep = fieldMessages.cep;
  }

  if (isSignup && !city.trim()) {
    errors.city = "Informe sua cidade.";
  } else if (isSignup && !isCityName(city)) {
    errors.city = fieldMessages.cityFormat;
  }

  if (isSignup && !state) {
    errors.state = "Selecione seu estado.";
  }

  if (isSignup && !birthDate) {
    errors.birthDate = "Informe sua data de nascimento.";
  } else if (isSignup && age === undefined) {
    errors.birthDate = fieldMessages.birthDate;
  }

  const guardian = guardianEmail.trim();

  if (isSignup && showGuardian) {
    if (!guardian) {
      errors.guardianEmail = fieldMessages.guardianRequired;
    } else if (!isEmail(guardian)) {
      errors.guardianEmail = fieldMessages.email;
    } else if (guardian.toLowerCase() === trimmedEmail.toLowerCase()) {
      errors.guardianEmail = "Indique o e-mail de outra pessoa, não o seu.";
    }
  }

  if (isSignup && !termsAccepted) {
    errors.terms = termsMessage;
  }

  return errors;
}

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const isSignup = mode === "signup";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [cep, setCep] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [guardianEmail, setGuardianEmail] = useState("");
  // Set when the API asks for a guardian the browser did not, e.g. around midnight in Brazil.
  const [guardianAsked, setGuardianAsked] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [isLookingUpCep, setIsLookingUpCep] = useState(false);
  const [cepMessage, setCepMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success">("idle");
  const [message, setMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState<AuthFieldErrors>({});
  const [pendingGuardian, setPendingGuardian] = useState("");
  const [blocked, setBlocked] = useState<BlockedAccount | null>(null);
  const followUpHeading = useRef<HTMLHeadingElement>(null);
  const today = useTodayInBrazil();
  const age = birthDate && today ? ageToday(birthDate, today) : undefined;
  const showGuardian = (age !== undefined && age < GUARDIAN_AGE) || guardianAsked;

  const endpoint = isSignup ? "/signup" : "/login";
  const alternateHref = isSignup ? "/login" : "/signup";
  const alternateText = isSignup ? "Já tem conta?" : "Ainda não tem conta?";
  const alternateAction = isSignup ? "Entre" : "Cadastre-se";

  function clearFieldError(field: AuthField) {
    setFieldErrors((currentErrors) => {
      if (!currentErrors[field]) {
        return currentErrors;
      }

      const nextErrors = { ...currentErrors };
      delete nextErrors[field];
      return nextErrors;
    });
  }

  async function handleCepLookup() {
    setCepMessage("");
    setIsLookingUpCep(true);

    try {
      const found = await lookupCep(cep);

      setCity((currentCity) => found.city || currentCity);
      setState((currentState) => found.state || currentState);
      clearFieldError("cep");
      clearFieldError("city");
      clearFieldError("state");
      setCepMessage("Cidade e estado preenchidos. Confira se estão certos.");
    } catch (error) {
      flushSync(() =>
        setFieldErrors((currentErrors) => ({
          ...currentErrors,
          cep: error instanceof Error ? error.message : "Não foi possível buscar esse CEP.",
        })),
      );
      document.getElementById("auth-cep")?.focus();
    } finally {
      setIsLookingUpCep(false);
    }
  }

  async function handleSubmit(event: SyntheticEvent<HTMLFormElement, SubmitEvent>) {
    event.preventDefault();
    setMessage("");
    setBlocked(null);

    const form = event.currentTarget;
    const cepDigits = cep.replace(/\D/g, "");
    const validationErrors = validateAuthForm({
      age,
      birthDate,
      cepDigits,
      city,
      email,
      guardianEmail,
      isSignup,
      name,
      password,
      showGuardian,
      state,
      termsAccepted,
    });

    if (Object.keys(validationErrors).length > 0) {
      // Commits the errors first so the focused field already announces its message.
      flushSync(() => setFieldErrors(validationErrors));
      form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      return;
    }

    setFieldErrors({});
    setStatus("submitting");

    const body = isSignup
      ? {
          name,
          email,
          password,
          cep: cepDigits,
          city,
          state,
          birth_date: birthDate,
          ...(showGuardian ? { guardian_email: guardianEmail.trim() } : {}),
          terms_version: LEGAL_VERSION,
        }
      : { email, password };

    try {
      const response = await fetch(`/api/auth${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });
      const payload = await readResponse(response);
      const code = errorCode(payload);

      if (!isSignup && (code === "guardian_pending" || code === "guardian_required")) {
        setStatus("idle");
        // Commits the panel first so focus can move to its heading.
        flushSync(() => setBlocked({ email, password, status: code }));
        followUpHeading.current?.focus();
        return;
      }

      if (!response.ok) {
        const apiError = getApiErrorResult(response, payload, mode);

        flushSync(() => {
          setStatus("idle");
          setFieldErrors(apiError.fieldErrors ?? {});
          setMessage(apiError.message);

          if (apiError.fieldErrors?.guardianEmail) {
            setGuardianAsked(true);
          }
        });
        form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
        return;
      }

      const authPayload = payload as AuthResponse;

      // An account under 16 cannot sign in until its guardian approves it.
      if (isSignup && authPayload.guardian_status === "pending") {
        setStatus("success");
        flushSync(() => setPendingGuardian(guardianEmail.trim()));
        followUpHeading.current?.focus();
        return;
      }

      const token = authPayload.token ?? authPayload.access_token;

      if (token) {
        storeAuthToken(token);
      }

      setStatus("success");
      setMessage(
        authPayload.message ??
          (isSignup
            ? "Conta criada! Agora é só entrar."
            : "Tudo certo, você entrou na sua conta."),
      );

      window.setTimeout(() => {
        router.push(isSignup ? "/login" : "/");
      }, 700);
    } catch (error) {
      setStatus("idle");
      setMessage(
        error instanceof TypeError
          ? "Não foi possível conectar ao serviço de contas. Tente de novo."
          : error instanceof Error
            ? error.message
            : "Algo deu errado. Tente de novo.",
      );
    }
  }

  if (pendingGuardian) {
    return (
      <div className={`overflow-hidden ${surface}`}>
        <OdsBand className="h-1.5" />
        <SignupPending guardianEmail={pendingGuardian} headingRef={followUpHeading} />
      </div>
    );
  }

  return (
    <div className={`overflow-hidden ${surface}`}>
      <OdsBand className="h-1.5" />

      <form className="p-6 sm:p-8" noValidate onSubmit={handleSubmit}>
        <div className="grid gap-5">
          {isSignup ? (
            <Field
              autoComplete="name"
              error={fieldErrors.name}
              field="name"
              label="Nome"
              type="text"
              value={name}
              onChange={(value) => {
                setName(value);
                clearFieldError("name");
              }}
            />
          ) : null}

          <Field
            autoComplete="email"
            error={fieldErrors.email}
            field="email"
            label="E-mail"
            type="email"
            value={email}
            onChange={(value) => {
              setEmail(value);
              setBlocked(null);
              clearFieldError("email");
            }}
          />

          <Field
            autoComplete={isSignup ? "new-password" : "current-password"}
            error={fieldErrors.password}
            field="password"
            hint={isSignup ? `Use pelo menos ${PASSWORD_MIN_LENGTH} caracteres.` : undefined}
            label="Senha"
            minLength={isSignup ? PASSWORD_MIN_LENGTH : undefined}
            type="password"
            value={password}
            onChange={(value) => {
              setPassword(value);
              setBlocked(null);
              clearFieldError("password");
            }}
          />

          {isSignup ? (
            <>
              <Field
                action={
                  <button
                    type="button"
                    disabled={isLookingUpCep}
                    onClick={handleCepLookup}
                    className={`shrink-0 ${secondaryButton} disabled:cursor-not-allowed disabled:opacity-60`}
                  >
                    {isLookingUpCep ? "Buscando…" : "Buscar"}
                  </button>
                }
                autoComplete="postal-code"
                error={fieldErrors.cep}
                field="cep"
                hint="Digite os 8 números e clique em Buscar para preencher a cidade e o estado."
                inputMode="numeric"
                label="CEP"
                type="text"
                value={cep}
                onChange={(value) => {
                  setCep(value);
                  setCepMessage("");
                  clearFieldError("cep");
                }}
              >
                <p
                  role="status"
                  className={
                    cepMessage
                      ? "mt-2 text-sm font-semibold text-[var(--color-success)]"
                      : undefined
                  }
                >
                  {cepMessage}
                </p>
              </Field>

              <Field
                autoComplete="address-level2"
                error={fieldErrors.city}
                field="city"
                label="Cidade"
                type="text"
                value={city}
                onChange={(value) => {
                  setCity(value);
                  clearFieldError("city");
                }}
              />

              <Field
                autoComplete="address-level1"
                error={fieldErrors.state}
                field="state"
                label="Estado"
                options={states}
                value={state}
                onChange={(value) => {
                  setState(value);
                  clearFieldError("state");
                }}
              />

              <Field
                autoComplete="bday"
                error={fieldErrors.birthDate}
                field="birthDate"
                hint={`Quem tem menos de ${GUARDIAN_AGE} anos precisa da aprovação da mãe, do pai ou responsável legal para usar a conta.`}
                label="Data de nascimento"
                max={today}
                type="date"
                value={birthDate}
                onChange={(value) => {
                  setBirthDate(value);
                  setGuardianAsked(false);
                  clearFieldError("birthDate");
                }}
              />

              {showGuardian ? (
                <div className="border-l-4 border-[var(--color-link-hover)] pl-4">
                  <Field
                    autoComplete="off"
                    error={fieldErrors.guardianEmail}
                    field="guardianEmail"
                    hint={`Como você tem menos de ${GUARDIAN_AGE} anos, sua conta precisa ser aprovada pela sua mãe, seu pai ou responsável legal. Essa pessoa precisa ter ${ADULT_AGE} anos ou mais e uma conta no ODS Quiz. Depois que você criar a sua conta, ela aprova no perfil dela.`}
                    label="E-mail do responsável"
                    type="email"
                    value={guardianEmail}
                    onChange={(value) => {
                      setGuardianEmail(value);
                      clearFieldError("guardianEmail");
                    }}
                  />
                </div>
              ) : null}

              <TermsCheckbox
                checked={termsAccepted}
                error={fieldErrors.terms}
                onChange={(checked) => {
                  setTermsAccepted(checked);
                  clearFieldError("terms");
                }}
              />
            </>
          ) : null}
        </div>

        <div aria-live="polite">
          {message ? (
            <p
              className={`mt-6 border-l-4 py-1 pl-3 text-sm font-semibold ${
                status === "success"
                  ? "border-[var(--color-success)] text-[var(--color-success)]"
                  : "border-[var(--color-error)] text-[var(--color-error)]"
              }`}
            >
              {message}
            </p>
          ) : null}
        </div>

        <button
          type="submit"
          disabled={status === "submitting" || status === "success"}
          className={`mt-6 w-full ${primaryButton} disabled:cursor-not-allowed disabled:opacity-60`}
        >
          {status === "submitting"
            ? isSignup
              ? "Criando conta…"
              : "Entrando…"
            : isSignup
              ? "Criar conta"
              : "Entrar"}
        </button>
      </form>

      {blocked ? <GuardianRequest account={blocked} headingRef={followUpHeading} /> : null}

      <p className="border-t border-[var(--color-header-border)] px-6 py-5 text-[var(--color-muted)] sm:px-8">
        {alternateText}{" "}
        <Link
          href={alternateHref}
          className={`font-bold text-[var(--color-app-foreground)] underline underline-offset-4 transition hover:text-[var(--color-link-hover)] ${focusRing}`}
        >
          {alternateAction}
        </Link>
      </p>
    </div>
  );
}

function TermsCheckbox({
  checked,
  error,
  onChange,
}: {
  checked: boolean;
  error?: string;
  onChange: (checked: boolean) => void;
}) {
  return (
    <div>
      <div className="flex items-start gap-3">
        <input
          id="auth-terms"
          name="terms"
          type="checkbox"
          required
          checked={checked}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "auth-terms-error" : undefined}
          onChange={(event) => onChange(event.target.checked)}
          className={`mt-0.5 size-5 shrink-0 accent-[var(--color-app-foreground)] ${focusRing}`}
        />
        <label htmlFor="auth-terms" className="text-sm">
          Li e aceito os <NewTabLink href="/terms">termos de uso</NewTabLink> e a{" "}
          <NewTabLink href="/privacy">política de privacidade</NewTabLink>.
        </label>
      </div>
      {error ? (
        <p id="auth-terms-error" className="mt-2 text-sm font-semibold text-[var(--color-error)]">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function SignupPending({
  guardianEmail,
  headingRef,
}: {
  guardianEmail: string;
  headingRef: Ref<HTMLHeadingElement>;
}) {
  return (
    <div className="p-6 sm:p-8">
      <h2
        ref={headingRef}
        tabIndex={-1}
        className={`scroll-mt-32 text-2xl font-extrabold leading-tight [font-stretch:85%] ${focusRing}`}
      >
        Conta criada! Falta a aprovação do seu responsável.
      </h2>
      <p className="mt-3 leading-relaxed text-[var(--color-muted)]">
        Peça para a pessoa da conta{" "}
        <strong className="font-bold text-[var(--color-app-foreground)] wrap-anywhere">
          {guardianEmail}
        </strong>{" "}
        entrar no ODS Quiz e aprovar a sua conta em “Perfil”, na seção “Contas
        sob sua responsabilidade”.
      </p>
      <p className="mt-3 leading-relaxed text-[var(--color-muted)]">
        Até lá, não é possível entrar. Depois da aprovação, é só entrar com seu
        e-mail e sua senha. Se ninguém aprovar em até {APPROVAL_DAYS} dias, a
        conta é apagada, e será preciso fazer um novo cadastro.
      </p>
      <Link href="/login" className={`mt-6 w-full ${primaryButton}`}>
        Ir para Entrar
      </Link>
    </div>
  );
}
