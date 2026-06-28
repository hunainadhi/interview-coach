import { NextResponse } from "next/server";
import { z } from "zod";
import { getMinimaxClient } from "@/lib/ai";
import { researchCompany } from "@/lib/search";
import { buildResearchPrompt } from "@/lib/prompts";
import { getServerSupabase } from "@/lib/supabase-server";

const requestSchema = z.object({
  company: z.string().min(1),
  jobTitle: z.string().min(1),
  jobDescription: z.string().min(50),
  resume: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { company, jobTitle, jobDescription, resume } = requestSchema.parse(body);

    const searchResults = await researchCompany(company, jobTitle);

    const prompt = buildResearchPrompt(company, jobTitle, jobDescription, searchResults);

    const completion = await getMinimaxClient().chat.completions.create({
      model: "MiniMax-M3",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
      max_completion_tokens: 4096,
    });

    let responseText = completion.choices[0]?.message?.content || "{}";
    responseText = responseText.replace(/<think>[\s\S]*?<\/think>/g, "").trim();
    const jsonMatch = responseText.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) responseText = jsonMatch[1].trim();
    const parsed = JSON.parse(responseText);

    const profileId = crypto.randomUUID();
    const now = new Date().toISOString();

    const profile = {
      id: profileId,
      company,
      jobTitle,
      jobDescription,
      resume: resume || null,
      research: {
        overview: parsed.overview || "",
        culture: parsed.culture || [],
        values: parsed.values || [],
        interviewProcess: parsed.interviewProcess || [],
        commonQuestions: parsed.commonQuestions || [],
        sources: parsed.sources || [],
      },
      competencies: parsed.competencies || [],
      detectedSeniority: parsed.detectedSeniority || "mid",
      createdAt: now,
    };

    const supabase = await getServerSupabase();
    const { data: { user } } = await supabase.auth.getUser();

    if (user) {
      const { error } = await supabase.from("profiles").insert({
        id: profile.id,
        company: profile.company,
        job_title: profile.jobTitle,
        job_description: profile.jobDescription,
        resume: profile.resume,
        research: profile.research,
        competencies: profile.competencies,
        detected_seniority: profile.detectedSeniority,
        created_at: profile.createdAt,
        user_id: user.id,
      });

      if (error) throw new Error(error.message || JSON.stringify(error));
    }

    return NextResponse.json({ ...profile, saved: !!user });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.issues }, { status: 400 });
    }
    const message = err instanceof Error ? err.message : String(err);
    console.error("Research error:", message, err);
    return NextResponse.json(
      { error: message || "Failed to research company" },
      { status: 500 }
    );
  }
}
