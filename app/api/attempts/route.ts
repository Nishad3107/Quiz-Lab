import { NextResponse } from "next/server";
import { z } from "zod";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

const payloadSchema = z.object({
  quizId: z.string().uuid(),
  studentName: z.string().min(1),
  answers: z.record(z.string()),
  timeTaken: z.number().min(0).optional()
});

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = payloadSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const supabaseAdmin = getSupabaseAdmin();
  if (!supabaseAdmin) {
    return NextResponse.json({ error: "Supabase configuration missing" }, { status: 500 });
  }

  const { quizId, studentName, answers, timeTaken } = parsed.data;

  const { data: studentRow, error: studentError } = await supabaseAdmin
    .from("students")
    .upsert({ name: studentName })
    .select("id")
    .single();

  if (studentError || !studentRow) {
    return NextResponse.json({ error: "Failed to store student" }, { status: 500 });
  }

  const { data: questions, error: questionError } = await supabaseAdmin
    .from("quiz_questions")
    .select("id, answer")
    .eq("quiz_id", quizId);

  if (questionError || !questions) {
    return NextResponse.json({ error: "Failed to load quiz questions" }, { status: 500 });
  }

  const scored = questions.map((question) => {
    const response = answers[question.id] ?? "";
    const isCorrect = response.trim().toLowerCase() === question.answer.trim().toLowerCase();
    return { question_id: question.id, answer: response, is_correct: isCorrect };
  });

  const correctCount = scored.filter((item) => item.is_correct).length;
  const score = Math.round((correctCount / questions.length) * 100);

  const { data: attempt, error: attemptError } = await supabaseAdmin
    .from("quiz_attempts")
    .insert({
      quiz_id: quizId,
      student_id: studentRow.id,
      score,
      time_taken: timeTaken,
      completed: true
    })
    .select("id")
    .single();

  if (attemptError || !attempt) {
    return NextResponse.json({ error: "Failed to store attempt" }, { status: 500 });
  }

  const { error: answersError } = await supabaseAdmin
    .from("quiz_answers")
    .insert(
      scored.map((item) => ({
        attempt_id: attempt.id,
        question_id: item.question_id,
        answer: item.answer,
        is_correct: item.is_correct
      }))
    );

  if (answersError) {
    return NextResponse.json({ error: "Failed to store answers" }, { status: 500 });
  }

  return NextResponse.json({ success: true, score });
}
