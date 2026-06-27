import { createClient, SupabaseClient } from "@supabase/supabase-js";
import type { InterviewProfile, PracticeSession, SessionReview } from "./types";

let _supabase: SupabaseClient | null = null;

export const supabase = new Proxy({} as SupabaseClient, {
  get(_, prop) {
    if (!_supabase) {
      _supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
      );
    }
    return (_supabase as unknown as Record<string, unknown>)[prop as string];
  },
});

export async function saveProfile(profile: InterviewProfile) {
  const { data, error } = await supabase
    .from("profiles")
    .insert({
      id: profile.id,
      company: profile.company,
      job_title: profile.jobTitle,
      job_description: profile.jobDescription,
      resume: profile.resume || null,
      research: profile.research,
      competencies: profile.competencies,
      detected_seniority: profile.detectedSeniority,
      created_at: profile.createdAt,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getProfile(id: string): Promise<InterviewProfile | null> {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", id)
    .single();

  if (error) return null;

  return {
    id: data.id,
    company: data.company,
    jobTitle: data.job_title,
    jobDescription: data.job_description,
    resume: data.resume,
    research: data.research,
    competencies: data.competencies,
    detectedSeniority: data.detected_seniority,
    createdAt: data.created_at,
  };
}

export async function listProfiles(): Promise<InterviewProfile[]> {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) return [];

  return data.map((row) => ({
    id: row.id,
    company: row.company,
    jobTitle: row.job_title,
    jobDescription: row.job_description,
    resume: row.resume,
    research: row.research,
    competencies: row.competencies,
    detectedSeniority: row.detected_seniority,
    createdAt: row.created_at,
  }));
}

export async function saveSession(session: PracticeSession) {
  const { data, error } = await supabase
    .from("sessions")
    .insert({
      id: session.id,
      profile_id: session.profileId,
      round_type: session.roundType,
      messages: session.messages,
      created_at: session.createdAt,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getSession(id: string): Promise<PracticeSession | null> {
  const { data, error } = await supabase
    .from("sessions")
    .select("*")
    .eq("id", id)
    .single();

  if (error) return null;

  return {
    id: data.id,
    profileId: data.profile_id,
    roundType: data.round_type,
    messages: data.messages,
    createdAt: data.created_at,
  };
}

export async function listSessions(profileId: string): Promise<PracticeSession[]> {
  const { data, error } = await supabase
    .from("sessions")
    .select("*")
    .eq("profile_id", profileId)
    .order("created_at", { ascending: false });

  if (error) return [];

  return data.map((row) => ({
    id: row.id,
    profileId: row.profile_id,
    roundType: row.round_type,
    messages: row.messages,
    createdAt: row.created_at,
  }));
}

export async function saveReview(review: SessionReview) {
  const { data, error } = await supabase
    .from("reviews")
    .insert({
      id: review.id,
      session_id: review.sessionId,
      overall_score: review.overallScore,
      answer_reviews: review.answerReviews,
      strengths: review.strengths,
      weaknesses: review.weaknesses,
      priority_areas: review.priorityAreas,
      follow_up_questions: review.followUpQuestions,
      created_at: review.createdAt,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getReview(sessionId: string): Promise<SessionReview | null> {
  const { data, error } = await supabase
    .from("reviews")
    .select("*")
    .eq("session_id", sessionId)
    .single();

  if (error) return null;

  return {
    id: data.id,
    sessionId: data.session_id,
    overallScore: data.overall_score,
    answerReviews: data.answer_reviews,
    strengths: data.strengths,
    weaknesses: data.weaknesses,
    priorityAreas: data.priority_areas,
    followUpQuestions: data.follow_up_questions,
    createdAt: data.created_at,
  };
}
