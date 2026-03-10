export type QuizQuestion = {
  id: string;
  type: "MCQ" | "Short Answer" | "Long Answer";
  prompt: string;
  options?: string[];
  answer: string;
};
