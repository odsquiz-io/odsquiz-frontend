import { odsGoals } from "@/lib/ods";
import { isEmail } from "@/lib/validation";
import type {
  InitiativeFieldErrors,
  InitiativeFormState,
} from "./types";

export const DESCRIPTION_MAX_LENGTH = 2000;

export const CAPTION_MAX_LENGTH = 200;

export const WEBSITE_MAX_LENGTH = 255;

export const IMPACT_MAX = 10_000_000;

// Counts characters as the API does, so an emoji counts once.
export function textLength(value: string) {
  return Array.from(value.trim()).length;
}

export const initialFormState: InitiativeFormState = {
  name: "",
  address: "",
  cep: "",
  emailOwner: "",
  whatsapp: "",
  instagram: "",
  website: "",
  actingArea: "",
  impact: "",
  type: "",
  mainODS: "",
  description: "",
};

export function validateInitiativeForm(form: InitiativeFormState) {
  const errors: InitiativeFieldErrors = {};
  const impact = Number(form.impact);
  const mainODS = Number(form.mainODS);

  requireText(errors, form, "name", "Informe o nome da iniciativa.");
  requireText(errors, form, "address", "Informe o endereço.");
  requireText(errors, form, "cep", "Informe o CEP.");
  requireText(errors, form, "actingArea", "Informe a área de atuação.");
  requireText(errors, form, "type", "Informe o tipo.");
  checkText(errors, form, "name", 120, initiativeMessages.invalid_name);
  checkText(errors, form, "actingArea", 120, initiativeMessages.invalid_acting_area);
  checkText(errors, form, "address", 255, initiativeMessages.invalid_address);

  if (!form.emailOwner.trim()) {
    errors.emailOwner = "Informe o e-mail de contato.";
  } else if (!isEmail(form.emailOwner)) {
    errors.emailOwner = initiativeMessages.invalid_email;
  }

  if (normalizeWhatsapp(form.whatsapp) === undefined) {
    errors.whatsapp = contactErrors.whatsapp;
  }

  if (normalizeInstagram(form.instagram) === undefined) {
    errors.instagram = contactErrors.instagram;
  }

  if (normalizeWebsite(form.website) === undefined) {
    errors.website = contactErrors.website;
  }

  if (!form.impact.trim()) {
    errors.impact = "Informe o impacto.";
  } else if (!Number.isInteger(impact) || impact < 0 || impact > IMPACT_MAX) {
    errors.impact = initiativeMessages.invalid_impact;
  }

  if (!form.mainODS.trim()) {
    errors.mainODS = "Informe o ODS principal.";
  } else if (!Number.isInteger(mainODS) || mainODS < 1 || mainODS > odsGoals.length) {
    errors.mainODS = initiativeMessages.invalid_main_ods;
  }

  if (textLength(form.description) > DESCRIPTION_MAX_LENGTH) {
    errors.description = "Use no máximo 2.000 caracteres.";
  }

  return errors;
}

// Messages for the API's field codes; the location codes point to the CEP search.
export const initiativeMessages = {
  invalid_name: "Use de 2 a 120 caracteres, com pelo menos uma letra.",
  invalid_type: "Escolha um tipo da lista.",
  invalid_acting_area: "Descreva a área com palavras, como Centro, Nova Friburgo - RJ.",
  invalid_impact: "Use um número inteiro de 0 a 10.000.000.",
  invalid_main_ods: "Use um número entre 1 e 18.",
  invalid_address: "Informe o endereço com o nome da rua.",
  invalid_email: "Informe um e-mail válido.",
  invalid_cep: "Informe um CEP válido, com 8 números.",
  cep_state_mismatch: "Esse CEP não confere com o estado encontrado. Busque o CEP de novo.",
  invalid_city: "Não foi possível confirmar a cidade deste CEP. Busque o CEP de novo.",
  invalid_state: "Não foi possível confirmar o estado deste CEP. Busque o CEP de novo.",
  invalid_location: "O marcador precisa ficar no Brasil. Busque o CEP de novo.",
} as const;

export const contactErrors = {
  whatsapp: "Informe o número com DDD, como (22) 99999-9999.",
  instagram: "Informe um perfil do Instagram válido, como @suainiciativa.",
  website: "Informe um endereço válido, como suainiciativa.org.br.",
} as const;

// The normalisers mirror the API: null clears the field, undefined means invalid.
export function normalizeWhatsapp(value: string) {
  if (!value.trim()) {
    return null;
  }

  let digits = value.replace(/\D/g, "");

  if (digits.length === 10 || digits.length === 11) {
    digits = `55${digits}`;
  }

  return /^55\d{10,11}$/.test(digits) ? digits : undefined;
}

export function normalizeInstagram(value: string) {
  const trimmed = value.trim();

  if (!trimmed) {
    return null;
  }

  const profile = trimmed.match(/^(?:https?:\/\/)?(?:www\.)?instagram\.com\/([^/?#]*)\/?(?:[?#].*)?$/i);
  const handle = (profile ? profile[1] : trimmed).replace(/^@/, "");

  return /^[A-Za-z0-9._]{1,30}$/.test(handle) ? handle : undefined;
}

export function normalizeWebsite(value: string) {
  const trimmed = value.trim();

  if (!trimmed) {
    return null;
  }

  const website = trimmed.includes("://") ? trimmed : `https://${trimmed}`;

  if (/\s/.test(website) || website.length > WEBSITE_MAX_LENGTH) {
    return undefined;
  }

  try {
    const { hostname, password, protocol, username } = new URL(website);

    return (protocol === "http:" || protocol === "https:") &&
      hostname.includes(".") &&
      !username &&
      !password
      ? website
      : undefined;
  } catch {
    return undefined;
  }
}

// Text fields need 2 to maxLength characters with at least one letter, as in the API.
function checkText(
  errors: InitiativeFieldErrors,
  form: InitiativeFormState,
  field: keyof InitiativeFormState,
  maxLength: number,
  message: string,
) {
  const value = form[field].trim().replace(/\s+/g, " ");
  const length = Array.from(value).length;

  if (value && !errors[field] && (length < 2 || length > maxLength || !/\p{L}/u.test(value))) {
    errors[field] = message;
  }
}

function requireText(
  errors: InitiativeFieldErrors,
  form: InitiativeFormState,
  field: keyof InitiativeFormState,
  message: string,
) {
  if (!form[field].trim()) {
    errors[field] = message;
  }
}

