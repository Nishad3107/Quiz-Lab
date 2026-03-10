import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const quizId = searchParams.get("quizId");
  const studentName = searchParams.get("student");
  const topicFilter = searchParams.get("topic");

  if (!quizId) {
    return NextResponse.json({ error: "quizId is required" }, { status: 400 });
  }

  const supabaseAdmin = getSupabaseAdmin();
  if (!supabaseAdmin) {
    return NextResponse.json({ error: "Supabase configuration missing" }, { status: 500 });
  }

  const { data: questions, error: questionError } = await supabaseAdmin
    .from("quiz_questions")
    .select("id, topic_id, question")
    .eq("quiz_id", quizId);

  if (questionError || !questions) {
    return NextResponse.json({ error: "Failed to load questions" }, { status: 500 });
  }

  const topicIds = Array.from(new Set(questions.map((q) => q.topic_id).filter(Boolean)));
  const { data: topics } = await supabaseAdmin
    .from("topics")
    .select("id, name")
    .in("id", topicIds.length ? topicIds : ["00000000-0000-0000-0000-000000000000"]);

  const topicMap = new Map((topics ?? []).map((topic) => [topic.id, topic.name]));

  let studentId: string | null = null;
  if (studentName && studentName !== "All Students") {
    const { data: studentRow } = await supabaseAdmin
      .from("students")
      .select("id")
      .eq("name", studentName)
      .single();
    studentId = studentRow?.id ?? null;
  }

  let attemptQuery = supabaseAdmin.from("quiz_attempts").select("id, student_id, score, completed").eq("quiz_id", quizId);
  if (studentId) attemptQuery = attemptQuery.eq("student_id", studentId);

  const { data: attempts, error: attemptError } = await attemptQuery;

  if (attemptError || !attempts) {
    return NextResponse.json({ error: "Failed to load attempts" }, { status: 500 });
  }

  const attemptIds = attempts.map((attempt) => attempt.id);
  const { data: answers, error: answersError } = await supabaseAdmin
    .from("quiz_answers")
    .select("question_id, is_correct")
    .in("attempt_id", attemptIds.length ? attemptIds : ["00000000-0000-0000-0000-000000000000"]);

  if (answersError || !answers) {
    return NextResponse.json({ error: "Failed to load answers" }, { status: 500 });
  }

  const studentIds = Array.from(new Set(attempts.map((attempt) => attempt.student_id).filter(Boolean)));
  const { data: students } = await supabaseAdmin
    .from("students")
    .select("id, name")
    .in("id", studentIds.length ? studentIds : ["00000000-0000-0000-0000-000000000000"]);

  const studentMap = new Map((students ?? []).map((student) => [student.id, student.name]));

  const studentScores = attempts.map((attempt) => ({
    student: studentMap.get(attempt.student_id) ?? "Unknown",
    score: attempt.score
  }));

  const averageScore = attempts.length
    ? Math.round(attempts.reduce((sum, attempt) => sum + attempt.score, 0) / attempts.length)
    : 0;

  const completionRate = attempts.length
    ? Math.round((attempts.filter((attempt) => attempt.completed).length / attempts.length) * 100)
    : 0;

  const topicStats: Record<string, { correct: number; total: number }> = {};
  const questionMap = new Map(questions.map((q) => [q.id, q]));

  answers.forEach((answer) => {
    const question = questionMap.get(answer.question_id);
    if (!question) return;
    const topicName = topicMap.get(question.topic_id) ?? "Unassigned";
    if (topicFilter && topicFilter !== "All Topics" && topicName !== topicFilter) return;
    if (!topicStats[topicName]) topicStats[topicName] = { correct: 0, total: 0 };
    topicStats[topicName].total += 1;
    if (answer.is_correct) topicStats[topicName].correct += 1;
  });

  const topicAccuracy = Object.entries(topicStats).map(([topic, stats]) => ({
    topic,
    accuracy: stats.total ? Math.round((stats.correct / stats.total) * 100) : 0
  }));

  const questionDifficulty = questions.map((question) => {
    const related = answers.filter((answer) => answer.question_id === question.id);
    const correct = related.filter((answer) => answer.is_correct).length;
    const accuracy = related.length ? Math.round((correct / related.length) * 100) : 0;
    return { question: question.question, accuracy };
  });

  return NextResponse.json({
    studentScores,
    topicAccuracy,
    questionDifficulty,
    completionRate,
    averageScore,
    students: students?.map((student) => student.name) ?? [],
    topics: topics?.map((topic) => topic.name) ?? [],
    hasAttempts: attempts.length > 0
  });
}
