import { NextResponse } from "next/server";
import { z } from "zod";
import { getGeminiModel } from "@/lib/gemini";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

const payloadSchema = z.object({
  subject: z.string().min(2),
  topics: z.array(z.string().min(1)).min(1),
  totalQuestions: z.number().min(1).max(100),
  counts: z.object({
    mcq: z.number().min(0),
    short: z.number().min(0),
    long: z.number().min(0)
  })
});

const responseSchema = z.object({
  mcq: z.array(
    z.object({
      question: z.string().min(1),
      options: z.array(z.string().min(1)).min(2),
      answer: z.string().min(1)
    })
  ),
  short_answer: z.array(
    z.object({
      question: z.string().min(1),
      answer: z.string().min(1)
    })
  ),
  long_answer: z.array(
    z.object({
      question: z.string().min(1),
      answer: z.string().min(1)
    })
  )
});

const parsePayload = (raw: string) => {
  try {
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return null;
    const parsed = JSON.parse(jsonMatch[0]);
    const validated = responseSchema.safeParse(parsed);
    return validated.success ? validated.data : null;
  } catch {
    return null;
  }
};

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = payloadSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    const { subject, topics, totalQuestions, counts } = parsed.data;
    const totalConfigured = counts.mcq + counts.short + counts.long;
    if (totalConfigured !== totalQuestions) {
      return NextResponse.json({ error: "Counts must equal total questions" }, { status: 400 });
    }

    const model = getGeminiModel();
    if (!model) {
      return NextResponse.json({
        error: "Gemini API key missing",
        hint: "Set GEMINI_API_KEY in your environment."
      }, { status: 500 });
    }

    const supabaseAdmin = getSupabaseAdmin();
    if (!supabaseAdmin) {
      return NextResponse.json({
        error: "Supabase configuration missing",
        hint: "Set SUPABASE_URL and SUPABASE_KEY (service role recommended)."
      }, { status: 500 });
    }

    const prompt = `Generate a quiz with the following configuration.
Subject: ${subject}
Topics: ${topics.join(", ")}
Generate:
${counts.mcq} MCQ
${counts.short} Short Answer
${counts.long} Long Answer
Questions must ONLY be related to the given topics.
Return ONLY valid JSON in this structure:
{
  "mcq":[{"question":"","options":[""],"answer":""}],
  "short_answer":[{"question":"","answer":""}],
  "long_answer":[{"question":"","answer":""}]
}
Ensure counts exactly match the requested numbers.`;

    const response = await model.generateContent(prompt);
    const raw = response.response.text();
    const payload = parsePayload(raw);

    if (!payload) {
      return NextResponse.json({ error: "Invalid question format from AI", raw }, { status: 502 });
    }

    if (
      payload.mcq.length !== counts.mcq ||
      payload.short_answer.length !== counts.short ||
      payload.long_answer.length !== counts.long
    ) {
      return NextResponse.json({ error: "AI returned incorrect counts", raw }, { status: 502 });
    }

    const { data: subjectRow, error: subjectError } = await supabaseAdmin
      .from("subjects")
      .upsert({ name: subject })
      .select("id")
      .single();

    if (subjectError || !subjectRow) {
      return NextResponse.json({
        error: "Failed to store subject",
        details: subjectError?.message
      }, { status: 500 });
    }

    const topicRows = topics.map((topic) => ({ name: topic, subject_id: subjectRow.id }));
    const { data: insertedTopics, error: topicError } = await supabaseAdmin
      .from("topics")
      .upsert(topicRows)
      .select("id, name");

    if (topicError || !insertedTopics) {
      return NextResponse.json({
        error: "Failed to store topics",
        details: topicError?.message
      }, { status: 500 });
    }

    const { data: quizRow, error: quizError } = await supabaseAdmin
      .from("quizzes")
      .insert({
        subject_id: subjectRow.id,
        title: subject,
        total_questions: totalQuestions,
        config: { counts, topics }
      })
      .select("id")
      .single();

    if (quizError || !quizRow) {
      return NextResponse.json({
        error: "Failed to create quiz",
        details: quizError?.message
      }, { status: 500 });
    }

    const topicIds = insertedTopics.map((topic) => topic.id);
    const assignTopic = (index: number) => topicIds[index % topicIds.length];

    const questionsToInsert = [
      ...payload.mcq.map((item, index) => ({
        quiz_id: quizRow.id,
        topic_id: assignTopic(index),
        type: "MCQ",
        question: item.question,
        options: item.options,
        answer: item.answer
      })),
      ...payload.short_answer.map((item, index) => ({
        quiz_id: quizRow.id,
        topic_id: assignTopic(index + payload.mcq.length),
        type: "Short Answer",
        question: item.question,
        answer: item.answer
      })),
      ...payload.long_answer.map((item, index) => ({
        quiz_id: quizRow.id,
        topic_id: assignTopic(index + payload.mcq.length + payload.short_answer.length),
        type: "Long Answer",
        question: item.question,
        answer: item.answer
      }))
    ];

    const { error: questionError } = await supabaseAdmin
      .from("quiz_questions")
      .insert(questionsToInsert);

    if (questionError) {
      return NextResponse.json({
        error: "Failed to store questions",
        details: questionError.message
      }, { status: 500 });
    }

    return NextResponse.json({
      quizId: quizRow.id,
      payload
    });
  } catch (error) {
    return NextResponse.json({
      error: "Unexpected server error",
      details: error instanceof Error ? error.message : "Unknown error"
    }, { status: 500 });
  }
}
