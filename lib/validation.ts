import { ADULT_AGE } from "./legal";

// Mirrors the API rules, so most mistakes are flagged before sending; the API has the final say.
export const PASSWORD_MIN_LENGTH = 8;

const personName = /^[\p{L}\p{M}' ’.-]+$/u;
const cityName = /^[\p{L}\p{M}' ’-]+$/u;

function letterCount(value: string) {
  return value.match(/\p{L}/gu)?.length ?? 0;
}

// Letters joined by spaces, hyphens, apostrophes and periods.
export function isPersonName(value: string) {
  const name = value.trim().replace(/\s+/g, " ");
  return personName.test(name) && letterCount(name) >= 2 && Array.from(name).length <= 100;
}

export function isCityName(value: string) {
  const city = value.trim().replace(/\s+/g, " ");
  return cityName.test(city) && letterCount(city) >= 2;
}

export function isEmail(value: string) {
  const email = value.trim();
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// 8 digits that are not all the same.
export function isCep(value: string) {
  const digits = value.replace(/\D/g, "");
  return /^\d{8}$/.test(digits) && !/^(\d)\1{7}$/.test(digits);
}

export const fieldMessages = {
  name: "Use só letras, espaços, hífens e apóstrofos, com pelo menos 2 letras.",
  email: "Digite um e-mail válido, como nome@exemplo.com.",
  password: `Use de ${PASSWORD_MIN_LENGTH} a 72 caracteres.`,
  cep: "Informe um CEP válido, com 8 números.",
  cepState: "Esse CEP não é do estado escolhido. Confira o CEP e o estado.",
  state: "Selecione um estado da lista.",
  city: "Não encontramos essa cidade no estado escolhido. Confira o nome ou busque pelo CEP.",
  cityFormat: "Informe o nome da cidade, sem números ou símbolos.",
  birthDate: "Informe uma data de nascimento válida.",
  guardianRequired:
    "Informe o e-mail da conta da sua mãe, do seu pai ou de quem é responsável legal por você.",
  guardian: `Esse e-mail não pode ser indicado. Ele precisa ser da conta no ODS Quiz de alguém com ${ADULT_AGE} anos ou mais, e não pode ser o seu.`,
} as const;

// The account API answers these codes for a single field.
export const accountFieldErrors: Record<string, readonly [string, string]> = {
  invalid_name: ["name", fieldMessages.name],
  invalid_email: ["email", fieldMessages.email],
  invalid_password: ["password", fieldMessages.password],
  invalid_cep: ["cep", fieldMessages.cep],
  cep_state_mismatch: ["cep", fieldMessages.cepState],
  invalid_state: ["state", fieldMessages.state],
  invalid_city: ["city", fieldMessages.city],
  invalid_birth_date: ["birthDate", fieldMessages.birthDate],
  guardian_required: ["guardianEmail", fieldMessages.guardianRequired],
  invalid_guardian: ["guardianEmail", fieldMessages.guardian],
};
