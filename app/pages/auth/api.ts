export async function readResponse(response: Response): Promise<unknown> {
  const text = await response.text();

  if (!text) {
    return {};
  }

  try {
    return JSON.parse(text);
  } catch {
    return {};
  }
}

export function errorCode(payload: unknown) {
  const code =
    payload && typeof payload === "object" && !Array.isArray(payload)
      ? (payload as { code?: unknown }).code
      : undefined;

  return typeof code === "string" ? code : undefined;
}

// Names a guardian for an account under 16, with the credentials it cannot sign in with yet.
export async function requestGuardian(email: string, password: string, guardianEmail: string) {
  const response = await fetch("/api/auth/guardian", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, guardian_email: guardianEmail.trim() }),
  });

  return { response, code: errorCode(await readResponse(response)) };
}
