// The terms of use and the privacy policy share one version: the date they took effect.
// Signup sends it, so each account records which text was accepted.
export const LEGAL_VERSION = "2026-12-20";

// Below GUARDIAN_AGE an account works only after a guardian approves it; the guardian must be an adult.
export const GUARDIAN_AGE = 16;
export const ADULT_AGE = 18;
// An account under GUARDIAN_AGE that no guardian approves within APPROVAL_DAYS of signup is deleted.
export const APPROVAL_DAYS = 30;

export const legalEffectiveDate = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "long",
  timeZone: "UTC",
}).format(new Date(`${LEGAL_VERSION}T00:00:00Z`));
