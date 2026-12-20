"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { clearAuthToken, getAuthToken, subscribeToAuthToken } from "@/lib/auth";

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  role: "user" | "admin";
  cep: string;
  city: string;
  state: string;
  created_at: string;
  // Null for accounts created before birth dates were asked.
  birth_date?: string | null;
  guardian_status?: "not_required" | "pending" | "approved" | "missing";
  // Set for an approved account under 16.
  guardian?: { name: string; email: string } | null;
};

type SessionState = {
  status: "loading" | "authenticated" | "unauthenticated";
  user: SessionUser | null;
};

// Why the auth API closed the session: a suspension, or an account under 16 without an approved guardian.
export type SessionEnd = "account_suspended" | "guardian_pending" | "guardian_required";

type Session = SessionState & {
  // Set when the API ended the session, until the notice is dismissed.
  ended: SessionEnd | null;
  signOut: () => void;
  endSession: (reason: SessionEnd) => void;
  signOutSuspended: () => void;
  dismissEnded: () => void;
  updateUser: (user: SessionUser) => void;
};

export class SessionEndedError extends Error {
  reason: SessionEnd;

  constructor(reason: SessionEnd, message: string) {
    super(message);
    this.reason = reason;
  }
}

export class AccountSuspendedError extends SessionEndedError {
  constructor(message: string) {
    super("account_suspended", message);
  }
}

export function isAccountSuspended(payload: unknown) {
  return (payload as { code?: unknown } | null)?.code === "account_suspended";
}

export function sessionEndOf(payload: unknown): SessionEnd | undefined {
  const code = (payload as { code?: unknown } | null)?.code;

  return code === "account_suspended" ||
    code === "guardian_pending" ||
    code === "guardian_required"
    ? code
    : undefined;
}

const SIGNED_OUT: SessionState = { status: "unauthenticated", user: null };

const SessionContext = createContext<Session>({
  status: "loading",
  user: null,
  ended: null,
  signOut: () => {},
  endSession: () => {},
  signOutSuspended: () => {},
  dismissEnded: () => {},
  updateUser: () => {},
});

async function fetchSession(
  signal: AbortSignal,
): Promise<SessionState & { ended?: SessionEnd }> {
  const token = getAuthToken();

  if (!token) {
    return SIGNED_OUT;
  }

  const response = await fetch("/api/auth/me", {
    headers: { Authorization: `Bearer ${token}` },
    signal,
  });

  if (!response.ok) {
    const ended =
      response.status === 403
        ? sessionEndOf(await response.json().catch(() => undefined))
        : undefined;

    if (response.status === 401 || ended) {
      clearAuthToken();
    }

    return { ...SIGNED_OUT, ended };
  }

  return {
    status: "authenticated",
    user: (await response.json()) as SessionUser,
  };
}

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<SessionState>({
    status: "loading",
    user: null,
  });
  const [ended, setEnded] = useState<SessionEnd | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    const sync = () =>
      fetchSession(controller.signal)
        .then(({ ended: reason, ...nextState }) => {
          setState(nextState);

          if (reason) {
            setEnded(reason);
          }
        })
        .catch(() => {
          if (!controller.signal.aborted) {
            setState(SIGNED_OUT);
          }
        });

    void sync();
    const unsubscribe = subscribeToAuthToken(sync);

    return () => {
      controller.abort();
      unsubscribe();
    };
  }, []);

  // Stable, so effects that may end the session do not run again when the user changes.
  const endSession = useCallback((reason: SessionEnd) => {
    setEnded(reason);
    clearAuthToken();
  }, []);

  const value = useMemo(
    () => ({
      ...state,
      ended,
      signOut: clearAuthToken,
      endSession,
      signOutSuspended: () => endSession("account_suspended"),
      dismissEnded: () => setEnded(null),
      // Ignores a reply for an account that is no longer the one signed in.
      updateUser: (user: SessionUser) =>
        setState((current) =>
          current.user?.id === user.id ? { status: "authenticated", user } : current,
        ),
    }),
    [state, ended, endSession],
  );

  return (
    <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
  );
}

export function useSession() {
  return useContext(SessionContext);
}
