import { type ReactNode, useEffect, useState } from "react";
import { AccountSuspendedError, useSession } from "@/components/SessionProvider";
import { focusRing } from "@/components/styles";
import { fetchDependentActivity } from "../initiatives/manage/api";
import type { DependentActivity as Activity } from "../initiatives/types";
import type { Dependent } from "./api";
import { formatDate } from "./format";
import { InitiativeHeading } from "./Participation";

// Read only: the guardian follows the account but never acts for it.
export function DependentActivity({
  dependent,
  id,
  token,
}: {
  dependent: Dependent;
  id: string;
  token: string;
}) {
  const { endSession } = useSession();
  const [loaded, setLoaded] = useState<{ activity?: Activity; error?: string }>();

  useEffect(() => {
    let isCurrent = true;

    fetchDependentActivity(token, dependent.id)
      .then((activity) => {
        if (isCurrent) {
          setLoaded({ activity });
        }
      })
      .catch((failure) => {
        if (!isCurrent) {
          return;
        }

        if (failure instanceof AccountSuspendedError) {
          endSession("account_suspended");
          return;
        }

        setLoaded({
          error:
            failure instanceof Error
              ? failure.message
              : "Não foi possível carregar as iniciativas dessa conta.",
        });
      });

    return () => {
      isCurrent = false;
    };
  }, [dependent.id, endSession, token]);

  const activity = loaded?.activity;

  return (
    <div
      id={id}
      tabIndex={-1}
      aria-label={`Iniciativas de ${dependent.name}`}
      className={`mt-5 border-t border-[var(--color-header-border)] pt-5 ${focusRing}`}
    >
      {loaded?.error ? (
        <p role="alert" className="font-bold text-[var(--color-error)]">
          {loaded.error}
        </p>
      ) : !activity ? (
        <p role="status" className="text-[var(--color-muted)]">
          Carregando...
        </p>
      ) : (
        <div className="grid gap-6">
          <p className="text-sm text-[var(--color-muted)]">
            Você só acompanha: quem cria, aceita ou recusa é {dependent.name}.
          </p>
          <ActivityList
            title="Iniciativas que criou"
            empty="Ainda não criou nenhuma iniciativa."
            items={activity.owned.map(({ initiative, suspended }) => (
              <li key={initiative.id}>
                <InitiativeHeading as="p" initiative={initiative} linked={!suspended}>
                  {suspended ? "Suspensa pela moderação" : null}
                </InitiativeHeading>
              </li>
            ))}
          />
          <ActivityList
            title="Iniciativas de que participa"
            empty="Ainda não participa de nenhuma iniciativa."
            items={activity.memberships.map((membership) => {
              const since = membership.since
                ? formatDate(membership.since, { dateStyle: "long" })
                : undefined;

              return (
                <li key={membership.membership_id}>
                  <InitiativeHeading as="p" initiative={membership.initiative} linked>
                    {since ? `Participa desde ${since}` : null}
                  </InitiativeHeading>
                </li>
              );
            })}
          />
          <ActivityList
            title="Convites esperando resposta"
            empty="Nenhum convite esperando resposta."
            items={activity.invitations.map((invitation) => {
              const date = formatDate(invitation.created_at, { dateStyle: "long" });

              return (
                <li key={invitation.id}>
                  <InitiativeHeading as="p" initiative={invitation.initiative} linked>
                    Convite de {invitation.invited_by.name}
                    {date ? `, em ${date}` : ""}
                  </InitiativeHeading>
                </li>
              );
            })}
          />
        </div>
      )}
    </div>
  );
}

function ActivityList({
  empty,
  items,
  title,
}: {
  empty: string;
  items: ReactNode[];
  title: string;
}) {
  return (
    <div>
      <h4 className="text-sm font-bold uppercase tracking-wide text-[var(--color-muted)]">
        {title}
      </h4>
      {items.length > 0 ? (
        <ul className="mt-3 grid gap-4">{items}</ul>
      ) : (
        <p className="mt-2 text-[var(--color-muted)]">{empty}</p>
      )}
    </div>
  );
}
