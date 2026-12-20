export type Overview = {
  users: {
    total: number;
    active: number;
    suspended: number;
    admins: number;
    new: number;
  };
  quizzes: {
    submissions: number;
    average_points: number;
  };
  initiatives: {
    total: number;
    active: number;
    suspended: number;
    new: number;
    people_served: number;
  };
};

export type SeriesMetric = "signups" | "submissions" | "initiatives";

export type SeriesInterval = "day" | "week" | "month";

export type SeriesPoint = { date: string; value: number };

export type TimeSeries = {
  metric: SeriesMetric;
  interval: SeriesInterval;
  points: SeriesPoint[];
};

export type GoalMetrics = {
  ods_number: number;
  average_points: number;
  top_count: number;
  initiatives: number;
  people_served: number;
};

export type QuizGroup = { responses: number };

export type GoalsResult = QuizGroup & { goals: GoalMetrics[] };

export type QuestionOption = { value: number; label: string; count: number };

export type QuestionMetrics = {
  number: number;
  text: string;
  ods_number: number;
  answers: number;
  options: QuestionOption[];
};

export type QuestionsResult = QuizGroup & { questions: QuestionMetrics[] };

export type PlaceMetrics = {
  state: string;
  city: string;
  users: number;
  submissions: number;
  initiatives: number;
};

export type InitiativeTypeMetrics = {
  type: string;
  initiatives: number;
  people_served: number;
};

export type ProfileValue = { value: string; count: number };

export type ProfileFieldMetrics = { code: string; answered: number; values: ProfileValue[] };

export type ProfileResult = QuizGroup & { fields: ProfileFieldMetrics[] };
