export async function generateQuiz(payload: {
  subject: string;
  topics: string[];
  questionCount: number;
  types: string[];
}) {
  const response = await fetch("/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  return response.json();
}

export async function submitQuiz(payload: {
  quizId: string;
  studentName: string;
  answers: Record<string, string>;
  score: number;
}) {
  const response = await fetch("/api/submit", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  return response.json();
}
