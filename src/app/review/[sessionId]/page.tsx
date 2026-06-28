"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth-provider";
import { ReviewSummary } from "@/components/review-summary";
import { ReviewCard } from "@/components/review-card";
import { Button } from "@/components/ui/button";
import type { SessionReview, InterviewProfile, PracticeSession } from "@/lib/types";
import { getSupabase } from "@/lib/supabase";
import { ArrowLeft, RotateCcw, Plus, LogIn } from "lucide-react";

export default function ReviewPage({ params }: { params: Promise<{ sessionId: string }> }) {
  const { sessionId } = use(params);
  const router = useRouter();
  const { user } = useAuth();
  const [review, setReview] = useState<SessionReview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    async function loadAndReview() {
      const supabase = getSupabase();

      if (user) {
        const { data: existingReview } = await supabase
          .from("reviews")
          .select("*")
          .eq("session_id", sessionId)
          .single();

        if (existingReview) {
          setReview({
            id: existingReview.id,
            sessionId: existingReview.session_id,
            overallScore: existingReview.overall_score,
            answerReviews: existingReview.answer_reviews,
            strengths: existingReview.strengths,
            weaknesses: existingReview.weaknesses,
            priorityAreas: existingReview.priority_areas,
            followUpQuestions: existingReview.follow_up_questions,
            createdAt: existingReview.created_at,
          });
          setSaved(true);
          setLoading(false);
          return;
        }
      }

      let session: PracticeSession | null = null;
      let profile: InterviewProfile | null = null;

      if (user) {
        const { data: sessionData } = await supabase
          .from("sessions")
          .select("*")
          .eq("id", sessionId)
          .single();

        if (sessionData) {
          session = {
            id: sessionData.id,
            profileId: sessionData.profile_id,
            roundType: sessionData.round_type,
            messages: sessionData.messages,
            createdAt: sessionData.created_at,
          };

          const { data: profileData } = await supabase
            .from("profiles")
            .select("*")
            .eq("id", session.profileId)
            .single();

          if (profileData) {
            profile = {
              id: profileData.id,
              company: profileData.company,
              jobTitle: profileData.job_title,
              jobDescription: profileData.job_description,
              resume: profileData.resume,
              research: profileData.research,
              competencies: profileData.competencies,
              detectedSeniority: profileData.detected_seniority,
              createdAt: profileData.created_at,
            };
          }
        }
      }

      if (!session) {
        const stored = sessionStorage.getItem(`session-${sessionId}`);
        if (stored) {
          session = JSON.parse(stored);
        }
      }

      if (!session) {
        setError("Session not found");
        setLoading(false);
        return;
      }

      if (!profile) {
        const storedProfile = sessionStorage.getItem(`profile-${session.profileId}`);
        if (storedProfile) {
          profile = JSON.parse(storedProfile);
        }
      }

      if (!profile) {
        setError("Profile not found");
        setLoading(false);
        return;
      }

      try {
        const res = await fetch("/api/review", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sessionId,
            messages: session.messages,
            profile,
          }),
        });

        if (!res.ok) throw new Error("Failed to generate review");

        const reviewData = await res.json();
        setReview(reviewData);
        setSaved(!!reviewData.saved);

        if (!reviewData.saved) {
          sessionStorage.setItem(`review-${sessionId}`, JSON.stringify(reviewData));
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to generate review");
      }

      setLoading(false);
    }

    loadAndReview();
  }, [sessionId, user]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-60px)]">
        <div className="text-center">
          <div className="animate-spin h-10 w-10 border-3 border-blue-600 border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-gray-600 font-medium">Analyzing your performance...</p>
          <p className="text-sm text-gray-400 mt-1">This may take a moment</p>
        </div>
      </div>
    );
  }

  if (error || !review) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center">
        <p className="text-red-500">{error || "Review not found"}</p>
        <Button variant="secondary" className="mt-4" onClick={() => router.push("/")}>
          Go Home
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <button
        onClick={() => router.push("/")}
        className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to home
      </button>

      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Interview Review</h1>
        <p className="text-gray-500 mt-1">Here&apos;s how you did and how to improve</p>
      </div>

      {!user && !saved && (
        <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg flex items-center justify-between">
          <p className="text-sm text-blue-700">
            Sign up to save your progress and review past sessions.
          </p>
          <a
            href="/auth"
            className="flex items-center gap-1.5 text-sm font-medium text-blue-700 hover:text-blue-900"
          >
            <LogIn className="w-4 h-4" />
            Sign Up
          </a>
        </div>
      )}

      <ReviewSummary review={review} />

      <div className="mt-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Detailed Answer Review
        </h2>
        <div className="space-y-4">
          {review.answerReviews.map((ar, i) => (
            <ReviewCard key={i} review={ar} index={i} />
          ))}
        </div>
      </div>

      <div className="mt-8 flex gap-3 justify-center">
        <Button
          variant="secondary"
          onClick={() => router.push("/")}
        >
          <Plus className="w-4 h-4 mr-1.5" />
          New Job
        </Button>
        <Button
          onClick={() => router.back()}
        >
          <RotateCcw className="w-4 h-4 mr-1.5" />
          Practice Again
        </Button>
      </div>
    </div>
  );
}
