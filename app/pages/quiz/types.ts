export type QuizAnswerOption = {
  id: string;
  question_id: string;
  option_value: number;
  label: string;
  score: number;
};

export type QuizQuestion = {
  id: string;
  edition?: number;
  number: number;
  block?: string;
  text: string;
  ods_number: number;
  options: QuizAnswerOption[];
};

export type ProfileOption = {
  value: string;
  label: string;
};

export type ProfileField = {
  code: string;
  label: string;
  text: string;
  hint: string;
  kind: "select" | "text" | "choice";
  max_length: number;
  options: ProfileOption[];
};

export type QuizBlock = {
  code: string;
  title: string;
  note: string;
  questions: QuizQuestion[];
};

export type QuizForm = {
  edition: number;
  profile: ProfileField[];
  blocks: QuizBlock[];
};

// Answers by question id (the chosen option id) and by profile code; an empty value means cleared.
export type Selections = Record<string, string>;

export type ProfileAnswers = Record<string, string>;

export type OdsScore = {
  ods_number: number;
  points: number;
};

export type QuizResult = {
  total_points: number;
  ods_scores: OdsScore[];
};

export type QuizStatus = "idle" | "loading" | "submitting" | "success" | "error";
