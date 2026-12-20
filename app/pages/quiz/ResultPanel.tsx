import { useMemo } from "react";
import Link from "next/link";
import { eyebrow, textLink } from "@/components/styles";
import { goalAverages, topAverage, weakestGoals } from "./averages";
import { BestGoal } from "./BestGoal";
import { formatPoints } from "./goals";
import { ScoreBars } from "./ScoreBars";
import { Suggestions } from "./Suggestions";
import { SupportLine } from "./SupportLine";
import type { QuizQuestion, QuizResult } from "./types";

function focusOnMount(node: HTMLElement | null) {
  node?.focus();
}

export function ResultPanel({
  questions,
  result,
  selections,
}: {
  questions: QuizQuestion[];
  result: QuizResult;
  selections: Record<string, string>;
}) {
  const averages = useMemo(() => goalAverages(questions, selections), [questions, selections]);
  const weakest = useMemo(() => weakestGoals(averages), [averages]);

  return (
    <section
      aria-labelledby="quiz-result-title"
      className="mx-auto mt-16 max-w-6xl px-4 sm:px-6"
    >
      <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
        <div>
          <p className={eyebrow}>Seu resultado</p>
          <h2
            ref={focusOnMount}
            id="quiz-result-title"
            tabIndex={-1}
            className="mt-4 scroll-mt-9 text-4xl font-extrabold leading-none tracking-[-0.01em] [font-stretch:82%] focus:outline-none sm:text-6xl"
          >
            Respostas enviadas.
          </h2>
          <p className="mt-6 text-lg leading-relaxed text-[var(--color-muted)]">
            Veja qual objetivo teve a maior média de pontos nas suas respostas,
            como os outros se comparam e iniciativas perto de você. Este
            resultado não fica guardado na sua conta: se quiser consultá-lo
            depois, salve uma imagem desta tela.
          </p>
          <p className="mt-10">
            <span className="block origin-bottom-left font-display text-[clamp(4.5rem,14vw,8.5rem)] font-extrabold leading-[0.85] tabular-nums [font-stretch:75%] motion-safe:animate-[zoom_900ms_cubic-bezier(0.2,0.8,0.2,1)_both]">
              {formatPoints(result.total_points)}
            </span>
            <span className="mt-3 block text-xl font-bold">pontos no total</span>
          </p>
        </div>

        <BestGoal score={topAverage(averages)} />
      </div>

      {averages.length > 0 ? (
        <div className="mt-20">
          <h3 className="text-2xl font-extrabold [font-stretch:85%] sm:text-3xl">
            Média por objetivo
          </h3>
          <p className="mt-2 text-[var(--color-muted)]">
            Média de pontos por pergunta respondida, de 100 a 400, da maior para
            a menor. Perguntas sem resposta e respostas como “Não sei ou
            prefiro não responder” ficam fora da média.
          </p>

          <ScoreBars scores={averages} className="mt-8" />
        </div>
      ) : null}

      <Suggestions goals={weakest} />

      <Closing />
    </section>
  );
}

function Closing() {
  return (
    <div className="mt-20 border-t border-[var(--color-header-border)] pt-12">
      <h3 className="text-3xl font-extrabold leading-tight [font-stretch:82%] sm:text-4xl">
        Agradecemos a sua participação!
      </h3>
      <p className="mt-4 max-w-3xl text-lg leading-relaxed">
        Conhece uma iniciativa ligada aos ODS no seu bairro? Cadastre no{" "}
        <Link href="/initiatives#new-initiative" className={textLink}>
          mapa de iniciativas em odsquiz.com
        </Link>
        .
      </p>
      <SupportLine className="mt-8 max-w-3xl" />
    </div>
  );
}
