import { useEffect, useState } from "react";
import { SessionEndedError, useSession } from "@/components/SessionProvider";
import { type Dependent, fetchDependents } from "./api";

type Dependents = {
  token: string;
  items: Dependent[];
  // Keeps the section after its last account leaves, so focus and the result message have a place.
  hadItems: boolean;
};

export function useDependents(token: string | null | undefined) {
  const { endSession } = useSession();
  const [state, setState] = useState<Dependents>();

  useEffect(() => {
    if (!token) {
      return;
    }

    let isCurrent = true;

    fetchDependents(token)
      .then((items) => {
        if (isCurrent) {
          setState({ token, items, hadItems: items.length > 0 });
        }
      })
      .catch((error) => {
        if (!isCurrent) {
          return;
        }

        if (error instanceof SessionEndedError) {
          endSession(error.reason);
          return;
        }

        // Without the list the section stays hidden; the rest of the profile still loads.
        setState({ token, items: [], hadItems: false });
      });

    return () => {
      isCurrent = false;
    };
  }, [endSession, token]);

  const dependents = state?.token === token ? state : undefined;

  function update(change: (items: Dependent[]) => Dependent[]) {
    setState((current) => (current ? { ...current, items: change(current.items) } : current));
  }

  return {
    dependents,
    approved(dependent: Dependent) {
      update((items) => items.map((item) => (item.id === dependent.id ? dependent : item)));
    },
    removed(dependentId: string) {
      update((items) => items.filter(({ id }) => id !== dependentId));
    },
  };
}
