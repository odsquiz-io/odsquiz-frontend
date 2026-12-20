import type { QuizQuestion } from "./types";

export const MAX_POINTS = 400;

export type GoalAverage = {
  ods_number: number;
  average?: number;
};

// Goals have different numbers of questions, so they are compared by the average points per answer.
// Unanswered questions and answers that score nothing, such as "Não sei ou prefiro não responder", stay out of the average.
export function goalAverages(questions: QuizQuestion[], selections: Record<string, string>) {
  const totals = new Map<number, { points: number; answers: number }>();

  for (const question of questions) {
    const total = totals.get(question.ods_number) ?? { points: 0, answers: 0 };
    const option = question.options.find((option) => option.id === selections[question.id]);
    if (option && option.score > 0) {
      total.points += option.score;
      total.answers += 1;
    }
    totals.set(question.ods_number, total);
  }

  return [...totals].map(
    ([ods_number, total]): GoalAverage => ({
      ods_number,
      average: total.answers > 0 ? total.points / total.answers : undefined,
    }),
  );
}

// Goals without an average go last; ties go to the lowest goal number, so every screen picks the same goal.
export function rankAverages(averages: GoalAverage[]) {
  return [...averages].sort(
    (a, b) => (b.average ?? -1) - (a.average ?? -1) || a.ods_number - b.ods_number,
  );
}

export function topAverage(averages: GoalAverage[]) {
  const [best] = rankAverages(averages);
  return best?.average === undefined ? undefined : best;
}

// The goals with the lowest averages below the maximum, the lowest first.
export function weakestGoals(averages: GoalAverage[], count = 2) {
  return averages
    .filter((goal): goal is Required<GoalAverage> => goal.average !== undefined && goal.average < MAX_POINTS)
    .sort((a, b) => a.average - b.average || a.ods_number - b.ods_number)
    .slice(0, count)
    .map((goal) => goal.ods_number);
}
