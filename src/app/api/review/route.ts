import { NextResponse } from "next/server";
import { getMinimaxClient } from "@/lib/ai";
import { buildReviewPrompt } from "@/lib/prompts";
import { getServerSupabase } from "@/lib/supabase-server";
import type { InterviewProfile } from "@/lib/types";

export async function POST(req: Request) {
  try {
    const { sessionId, messages, profile } = (await req.json()) as {
      sessionId: string;
      messages: { role: string; content: string }[];
      profile: InterviewProfile;
    };

    const prompt = buildReviewPrompt(messages, profile);

    const completion = await getMinimaxClient().chat.completions.create({
      model: "MiniMax-M3",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.5,
      max_completion_tokens: 8192,
    });

    let responseText = completion.choices[0]?.message?.content || "{}";
    responseText = responseText.replace(/<think>[\s\S]*?<\/think>/g, "").trim();
    const jsonMatch = responseText.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) responseText = jsonMatch[1].trim();
    const parsed = JSON.parse(responseText);

    const reviewId = crypto.randomUUID();
    const now = new Date().toISOString();

    const review = {
      id: reviewId,
      sessionId,
      overallScore: parsed.overallScore || 0,
      answerReviews: parsed.answerReviews || [],
      strengths: parsed.strengths || [],
      weaknesses: parsed.weaknesses || [],
      priorityAreas: parsed.priorityAreas || [],
      followUpQuestions: parsed.followUpQuestions || [],
      createdAt: now,
    };

    const supabase = await getServerSupabase();
    const { data: { user } } = await supabase.auth.getUser();

    if (user) {
      const { error } = await supabase.from("reviews").insert({
        id: review.id,
        session_id: review.sessionId,
        overall_score: review.overallScore,
        answer_reviews: review.answerReviews,
        strengths: review.strengths,
        weaknesses: review.weaknesses,
        priority_areas: review.priorityAreas,
        follow_up_questions: review.followUpQuestions,
        created_at: review.createdAt,
        user_id: user.id,
      });

      if (error) throw error;
    }

    return NextResponse.json({ ...review, saved: !!user });
  } catch (err) {
    console.error("Review error:", err);
    return NextResponse.json(
      { error: "Failed to generate review" },
      { status: 500 }
    );
  }
}
