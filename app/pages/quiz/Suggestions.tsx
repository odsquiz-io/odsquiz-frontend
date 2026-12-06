import Link from "next/link";
import { type ReactNode, useEffect, useState } from "react";
import { OdsBand } from "@/components/OdsBand";
import { useSession } from "@/components/SessionProvider";
import { primaryButton, surface } from "@/components/styles";
import { useAuthToken } from "@/lib/auth";
import { fetchInitiatives } from "../initiatives/api";
import { cardLink, Feedback, InitiativeCard } from "../initiatives/InitiativesList";
import type { Initiative } from "../initiatives/types";
import { goalFor } from "./goals";
import { suggestInitiatives } from "./nearbyInitiatives";

type Suggested = { status: "loading" } | { status: "error" } | { status: "ready"; initiatives: Initiative[] };

// The suggestions are chosen here from the same list the map loads, so the goals never leave the browser.
export function Suggestions({ goals }: { goals: number[] }) {
  const token = useAuthToken();
  const { status, user } = useSession();
  const [suggested, setSuggested] = useState<Suggested>({ status: "loading" });

  useEffect(() => {
    if (!token || !user?.state || goals.length === 0) {
      return;
    }

    let isCurrent = true;
    fetchInitiatives(token).then(
      (initiatives) => {
        if (isCurrent) {
          setSuggested({ status: "ready", initiatives: suggestInitiatives(initiatives, goals, user) });
        }
      },
      () => {
        if (isCurrent) {
          setSuggested({ status: "error" });
        }
      },
    );

    return () => {
      isCurrent = false;
    };
  }, [goals, token, user]);

  if (goals.length === 0 || (status !== "loading" && (!token || !user))) {
    return <NextSteps />;
  }

  if (user && !user.state) {
    return (
      <CallToAction title="Iniciativas perto de você" href="/profile" action="Completar perfil">
        Informe sua cidade e seu estado no perfil para ver, no fim do quiz,
        iniciativas da sua região nos objetivos com a menor média de pontos.
      </CallToAction>
    );
  }

  if (suggested.status === "error") {
    return <NextSteps />;
  }

  if (suggested.status === "loading") {
    return (
      <Feedback className="mt-20" tone="loading">
        Procurando iniciativas perto de você...
      </Feedback>
    );
  }

  const { initiatives } = suggested;
  const single = goals.length === 1;

  return (
    <section aria-labelledby="quiz-suggestions-title" className="mt-20">
      <h3
        id="quiz-suggestions-title"
        className="text-2xl font-extrabold [font-stretch:85%] sm:text-3xl"
      >
        Iniciativas perto de você
      </h3>
      <p className="mt-2 max-w-3xl text-[var(--color-muted)]">
        {single
          ? "Do objetivo que teve a menor média de pontos nas suas respostas:"
          : "Dos dois objetivos que tiveram as menores médias de pontos nas suas respostas:"}
      </p>
      <ul className="mt-4 flex flex-wrap gap-2">
        {goals.map((number) => {
          const goal = goalFor(number);
          return (
            <li
              key={number}
              className="rounded-[3px] px-3 py-1.5 text-sm font-bold"
              style={{ backgroundColor: goal.color, color: goal.textColor }}
            >
              ODS {goal.number}: {goal.name}
            </li>
          );
        })}
      </ul>

      {initiatives.length > 0 ? (
        <ul className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {initiatives.map((initiative) => (
            <li key={initiative.id}>
              <InitiativeCard initiative={initiative} />
            </li>
          ))}
        </ul>
      ) : (
        <Feedback className="mt-8">
          Ainda não há iniciativas {single ? "desse objetivo" : "desses objetivos"} na
          sua cidade nem no seu estado.
        </Feedback>
      )}

      <p className="mt-6">
        {initiatives.length > 0 ? "Conhece outra?" : "Conhece alguma?"}{" "}
        <Link href="/initiatives#new-initiative" className={`underline ${cardLink}`}>
          Cadastre no mapa
        </Link>
      </p>
      <p className="mt-2 text-sm text-[var(--color-muted)]">
        A escolha é feita no seu navegador, com a mesma lista do mapa: os
        objetivos com menor média não são enviados nem guardados.
      </p>
    </section>
  );
}

function NextSteps() {
  return (
    <CallToAction title="E agora?" href="/initiatives" action="Ver iniciativas no mapa">
      Conheça quem já atua pelos ODS perto de você e cadastre as iniciativas
      que você conhece.
    </CallToAction>
  );
}

function CallToAction({
  action,
  children,
  href,
  title,
}: {
  action: string;
  children: ReactNode;
  href: string;
  title: string;
}) {
  return (
    <div className={`mt-20 overflow-hidden ${surface}`}>
      <OdsBand className="h-1.5" />
      <div className="flex flex-col gap-6 p-6 sm:p-8 md:flex-row md:items-center md:justify-between">
        <div className="max-w-xl">
          <h3 className="text-2xl font-extrabold [font-stretch:85%]">{title}</h3>
          <p className="mt-2 text-[var(--color-muted)]">{children}</p>
        </div>
        <Link href={href} className={`shrink-0 self-start md:self-auto ${primaryButton}`}>
          {action}
        </Link>
      </div>
    </div>
  );
}
