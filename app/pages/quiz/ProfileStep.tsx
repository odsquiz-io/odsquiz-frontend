import type { ReactNode } from "react";
import { control, controlBorder, selectChevron, surface } from "@/components/styles";
import { Choices, ClearButton } from "./Choices";
import { neutralColors } from "./goals";
import { OTHER_STATE } from "./profile";
import type { ProfileAnswers, ProfileField } from "./types";

export function ProfileStep({
  fields,
  onChange,
  profile,
  suggestedCode,
}: {
  fields: ProfileField[];
  onChange: (code: string, value: string) => void;
  profile: ProfileAnswers;
  // The field filled in from the account, until the person picks another answer or clears it.
  suggestedCode: string;
}) {
  return (
    <ol aria-label="Perguntas sobre você" className="grid gap-4">
      {fields.map((field, index) => (
        <ProfileCard
          key={field.code}
          field={field}
          position={`${index + 1} de ${fields.length}`}
          suggested={field.code === suggestedCode}
          value={profile[field.code] ?? ""}
          onChange={(next) => onChange(field.code, next)}
        />
      ))}
    </ol>
  );
}

function ProfileCard({
  field,
  onChange,
  position,
  suggested,
  value,
}: {
  field: ProfileField;
  onChange: (value: string) => void;
  position: string;
  suggested: boolean;
  value: string;
}) {
  const id = `perfil-${field.code}`;
  const hintId = `${id}-hint`;
  const sensitiveId = `${id}-sensitive`;
  const sensitive = field.code === SENSITIVE_FIELD;
  const prompt = (
    <>
      <span className="sr-only">
        Pergunta {field.label}, {position}:{" "}
      </span>
      {field.text}
    </>
  );

  return (
    <li
      id={`${id}-card`}
      tabIndex={-1}
      className={`grid scroll-mt-32 grid-cols-[3rem_minmax(0,1fr)] gap-x-4 gap-y-5 p-5 focus:outline-none sm:grid-cols-[5rem_minmax(0,1fr)] sm:gap-x-6 sm:p-8 ${surface}`}
      style={neutralColors}
    >
      <span
        aria-hidden="true"
        className="font-display text-4xl font-extrabold leading-none [font-stretch:75%] sm:text-6xl"
      >
        {field.label}
      </span>

      <div className="col-span-2 min-w-0 sm:col-span-1 sm:col-start-2">
        {field.kind === "choice" ? (
          <fieldset
            aria-describedby={
              [field.hint ? hintId : "", sensitive ? sensitiveId : ""].filter(Boolean).join(" ") ||
              undefined
            }
          >
            <legend className={promptClass}>{prompt}</legend>
            <Hint id={hintId}>{field.hint}</Hint>
            {sensitive ? <SensitiveNote id={sensitiveId} /> : null}
            <Choices
              name={id}
              clearLabel={field.text}
              options={field.options}
              selected={value}
              onChange={onChange}
            />
          </fieldset>
        ) : (
          <>
            <label htmlFor={id} className={`block ${promptClass}`}>
              {prompt}
            </label>
            {field.kind === "select" ? (
              <MunicipalityField
                field={field}
                hintId={hintId}
                id={id}
                suggested={suggested}
                value={value}
                onChange={onChange}
              />
            ) : (
              <TextField field={field} hintId={hintId} id={id} value={value} onChange={onChange} />
            )}
          </>
        )}
      </div>
    </li>
  );
}

const promptClass = "text-xl font-bold leading-snug sm:text-2xl";

// Race is sensitive personal data (LGPD, art. 5º, II); choosing an answer is the specific consent.
const SENSITIVE_FIELD = "race";

function SensitiveNote({ id }: { id: string }) {
  return (
    <div
      id={id}
      className="mt-4 rounded-md border-l-4 border-[var(--color-link-hover)] bg-[var(--color-theme-toggle-background)] px-4 py-3 leading-relaxed"
    >
      <p className="font-bold">Dado sensível</p>
      <p className="mt-1 text-[var(--color-muted)]">
        Cor ou raça é um dado pessoal sensível. Responder é opcional. A
        resposta é usada só em estatísticas sobre igualdade étnico-racial (ODS
        18) e fica guardada sem ligação com a sua conta. Ao escolher uma
        resposta, você consente com esse uso. Se preferir, deixe em branco.
      </p>
    </div>
  );
}

function Hint({ children, id }: { children: ReactNode; id: string }) {
  if (!children) {
    return null;
  }

  return (
    <p id={id} className="mt-2 text-[var(--color-muted)]">
      {children}
    </p>
  );
}

function MunicipalityField({
  field,
  hintId,
  id,
  onChange,
  suggested,
  value,
}: {
  field: ProfileField;
  hintId: string;
  id: string;
  onChange: (value: string) => void;
  suggested: boolean;
  value: string;
}) {
  const places = field.options.filter((option) => option.value !== OTHER_STATE);
  const others = field.options.filter((option) => option.value === OTHER_STATE);

  return (
    <>
      <Hint id={hintId}>
        {field.hint}
        {suggested ? (
          <>
            {field.hint ? " " : ""}
            <strong className="font-bold text-[var(--color-app-foreground)]">
              Preenchido com o lugar informado na sua conta: troque ou limpe se quiser.
            </strong>
          </>
        ) : null}
      </Hint>
      <div className="relative mt-6 sm:max-w-md">
        <select
          id={id}
          value={value}
          aria-describedby={field.hint || suggested ? hintId : undefined}
          onChange={(event) => onChange(event.target.value)}
          className={`${control} ${controlBorder(false)} appearance-none pr-12`}
        >
          <option value="">Escolha o município</option>
          <optgroup label="Rio de Janeiro">
            {places.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </optgroup>
          {others.length > 0 ? (
            <optgroup label="Outro estado">
              {others.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </optgroup>
          ) : null}
        </select>
        <span aria-hidden="true" className={selectChevron} />
      </div>
      <ClearButton
        label={field.text}
        visible={value !== ""}
        onClear={() => {
          onChange("");
          document.getElementById(id)?.focus();
        }}
      />
    </>
  );
}

function TextField({
  field,
  hintId,
  id,
  onChange,
  value,
}: {
  field: ProfileField;
  hintId: string;
  id: string;
  onChange: (value: string) => void;
  value: string;
}) {
  const max = field.max_length > 0 ? field.max_length : undefined;

  return (
    <>
      <Hint id={hintId}>
        {[field.hint, max ? `Até ${max} caracteres.` : ""].filter(Boolean).join(" ")}
      </Hint>
      <input
        id={id}
        type="text"
        value={value}
        maxLength={max}
        autoComplete="off"
        aria-describedby={field.hint || max ? hintId : undefined}
        onChange={(event) => onChange(event.target.value)}
        className={`mt-6 ${control} ${controlBorder(false)} sm:max-w-md`}
      />
      {max ? (
        <p
          aria-hidden="true"
          className="mt-2 text-sm tabular-nums text-[var(--color-muted)] sm:max-w-md sm:text-right"
        >
          {value.length}/{max}
        </p>
      ) : null}
    </>
  );
}
