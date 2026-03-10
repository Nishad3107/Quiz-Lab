import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

export async function GET() {
  const supabaseAdmin = getSupabaseAdmin();
  if (!supabaseAdmin) {
    return NextResponse.json({ error: "Supabase configuration missing" }, { status: 500 });
  }

  const { data: quizzes, error } = await supabaseAdmin
    .from("quizzes")
    .select("id, title, status, total_questions, created_at")
    .order("created_at", { ascending: false });

  if (error || !quizzes) {
    return NextResponse.json({ error: "Failed to load quizzes" }, { status: 500 });
  }

  return NextResponse.json({ quizzes });
}
