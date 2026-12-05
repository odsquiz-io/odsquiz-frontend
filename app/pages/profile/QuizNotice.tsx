import Link from "next/link";
import { primaryButton, surface } from "@/components/styles";
import { odsGoals } from "@/lib/ods";

export function QuizNotice() {
  return (
    <div className={`overflow-hidden ${surface}`}>
      <div className="max-w-2xl p-6 sm:p-8">
        <h3 className="text-2xl font-extrabold [font-stretch:85%] sm:text-3xl">
          Seu resultado aparece no fim de cada quiz.
        </h3>
        <p className="mt-3 text-[var(--color-muted)]">
          Para proteger suas respostas, sua conta não guarda os resultados nem
          as datas em que você respondeu. As respostas entram, sem ligação com
          você, nas estatísticas gerais sobre as comunidades.
        </p>
        <Link href="/quiz" className={`mt-6 ${primaryButton}`}>
          Fazer o quiz
        </Link>
      </div>

      <div
        aria-hidden="true"
        className="mt-2 flex h-16 items-end gap-1 px-6 sm:h-24 sm:gap-1.5 sm:px-8"
      >
        {odsGoals.map((goal) => (
          <span
            key={goal.number}
            className="h-full flex-1 rounded-t-[3px] border-2 border-b-0 border-dashed"
            style={{ borderColor: goal.color }}
          />
        ))}
      </div>
    </div>
  );
}
