import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

export async function POST(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const supabaseAdmin = getSupabaseAdmin();
  if (!supabaseAdmin) {
    return NextResponse.json({ error: "Supabase configuration missing" }, { status: 500 });
  }

  const quizId = params.id;

  const { data, error } = await supabaseAdmin
    .from("quizzes")
    .update({ status: "published" })
    .eq("id", quizId)
    .select("id, status")
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "Failed to publish quiz" }, { status: 500 });
  }

  return NextResponse.json({ success: true, quiz: data });
}
