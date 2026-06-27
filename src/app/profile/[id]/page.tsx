"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import { ProfileOverview } from "@/components/profile-overview";
import { InterviewRounds } from "@/components/interview-rounds";
import { QuestionCategories } from "@/components/question-categories";
import { RoundPicker } from "@/components/round-picker";
import { Button } from "@/components/ui/button";
import type { InterviewProfile } from "@/lib/types";
import { supabase } from "@/lib/supabase";
import { ArrowLeft } from "lucide-react";

export default function ProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [profile, setProfile] = useState<InterviewProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", id)
        .single();

      if (data) {
        setProfile({
          id: data.id,
          company: data.company,
          jobTitle: data.job_title,
          jobDescription: data.job_description,
          resume: data.resume,
          research: data.research,
          competencies: data.competencies,
          detectedSeniority: data.detected_seniority,
          createdAt: data.created_at,
        });
      }
      setLoading(false);
    }
    load();
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="animate-pulse space-y-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-200 p-6">
              <div className="h-4 bg-gray-200 rounded w-1/3 mb-4" />
              <div className="h-3 bg-gray-100 rounded w-full mb-2" />
              <div className="h-3 bg-gray-100 rounded w-2/3" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center">
        <p className="text-gray-500">Profile not found.</p>
        <Button variant="secondary" className="mt-4" onClick={() => router.push("/")}>
          Go Home
        </Button>
      </div>
    );
  }

  const handleRoundSelect = (roundType: string) => {
    router.push(`/practice/${profile.id}?round=${encodeURIComponent(roundType)}`);
  };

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
        <h1 className="text-2xl font-bold text-gray-900">
          {profile.jobTitle} at {profile.company}
        </h1>
        <p className="text-gray-500 mt-1">Your personalized interview preparation</p>
      </div>

      <div className="space-y-6">
        <ProfileOverview profile={profile} />
        <InterviewRounds rounds={profile.research.interviewProcess} />
        <QuestionCategories categories={profile.research.commonQuestions} />

        <div className="pt-6 border-t border-gray-200">
          <RoundPicker
            categories={profile.research.commonQuestions}
            onSelect={handleRoundSelect}
          />
        </div>
      </div>
    </div>
  );
}
