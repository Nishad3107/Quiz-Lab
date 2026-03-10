import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

export async function GET(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const supabaseAdmin = getSupabaseAdmin();
  if (!supabaseAdmin) {
    return NextResponse.json({ error: "Supabase configuration missing" }, { status: 500 });
  }

  const quizId = params.id;

  const { data: quiz, error: quizError } = await supabaseAdmin
    .from("quizzes")
    .select("id, title, subject_id, total_questions, status, config")
    .eq("id", quizId)
    .single();

  if (quizError || !quiz) {
    return NextResponse.json({ error: "Quiz not found" }, { status: 404 });
  }

  const { data: questions, error: questionError } = await supabaseAdmin
    .from("quiz_questions")
    .select("id, type, question, options, answer, topic_id")
    .eq("quiz_id", quizId);

  if (questionError || !questions) {
    return NextResponse.json({ error: "Failed to load questions" }, { status: 500 });
  }

  const topicIds = Array.from(new Set(questions.map((q) => q.topic_id).filter(Boolean)));
  const { data: topics } = await supabaseAdmin
    .from("topics")
    .select("id, name")
    .in("id", topicIds.length ? topicIds : ["00000000-0000-0000-0000-000000000000"]);

  return NextResponse.json({
    quiz,
    questions,
    topics: topics ?? []
  });
}
