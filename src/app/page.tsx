"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth-provider";
import { JobSetupForm } from "@/components/job-setup-form";
import { SessionList, type ProfileWithSessions } from "@/components/session-list";
import { Button } from "@/components/ui/button";
import { getSupabase } from "@/lib/supabase";
import {
  Search,
  MessageSquare,
  BarChart3,
  ArrowRight,
  Sparkles,
  Building2,
  Target,
  CheckCircle,
} from "lucide-react";

function HeroSection({ onGetStarted }: { onGetStarted: () => void }) {
  return (
    <div className="text-center max-w-3xl mx-auto pt-16 pb-12">
      <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 text-sm font-medium px-4 py-1.5 rounded-full mb-6">
        <Sparkles className="w-4 h-4" />
        AI-Powered Interview Preparation
      </div>
      <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 tracking-tight leading-tight">
        Know exactly how they interview.
        <br />
        <span className="text-blue-600">Answer with confidence.</span>
      </h1>
      <p className="text-lg text-gray-500 mt-6 max-w-2xl mx-auto leading-relaxed">
        Discover any company&apos;s interview process, practice with a realistic AI interviewer,
        and get detailed feedback to sharpen every answer before the real thing.
      </p>
      <div className="flex items-center justify-center gap-4 mt-8">
        <Button size="lg" onClick={onGetStarted}>
          Start Preparing
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>
    </div>
  );
}

function HowItWorks() {
  const steps = [
    {
      icon: <Building2 className="w-6 h-6" />,
      title: "Enter the company & role",
      description:
        "Paste the job description and we auto-research the company — culture, values, interview rounds, and the exact questions they ask.",
    },
    {
      icon: <Search className="w-6 h-6" />,
      title: "Get the full interview playbook",
      description:
        "See a breakdown of every interview round, common question categories ranked by weight, and the key competencies being evaluated.",
    },
    {
      icon: <MessageSquare className="w-6 h-6" />,
      title: "Practice with a realistic interviewer",
      description:
        "Choose a round type — Behavioral, Technical, System Design — and run a full mock interview. The AI stays in character, asks follow-ups, and wraps up naturally.",
    },
    {
      icon: <BarChart3 className="w-6 h-6" />,
      title: "Review every answer, scored 1–10",
      description:
        "After the interview, get a detailed breakdown: what you did well, what to improve, a sample strong answer, and exactly what the interviewer was looking for.",
    },
  ];

  return (
    <div className="max-w-4xl mx-auto py-16">
      <h2 className="text-2xl font-bold text-gray-900 text-center mb-2">
        How it works
      </h2>
      <p className="text-gray-500 text-center mb-12">
        Four steps from job posting to interview-ready
      </p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {steps.map((step, i) => (
          <div key={i} className="flex gap-4">
            <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              {step.icon}
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-bold text-blue-600 bg-blue-50 w-5 h-5 rounded-full flex items-center justify-center">
                  {i + 1}
                </span>
                <h3 className="font-semibold text-gray-900">{step.title}</h3>
              </div>
              <p className="text-sm text-gray-500 leading-relaxed">
                {step.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function WhyItWorks() {
  const points = [
    "Real Google search data — not generic advice from a chatbot",
    "Questions weighted by how often they actually come up",
    "Difficulty auto-adjusted to the seniority level in the JD",
    "STAR framework coaching for every behavioral answer",
    "Paste your resume for questions tailored to your background",
  ];

  return (
    <div className="max-w-2xl mx-auto py-12">
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8">
        <div className="flex items-center gap-2 mb-4">
          <Target className="w-5 h-5 text-blue-600" />
          <h2 className="text-lg font-bold text-gray-900">
            Why this beats practicing alone
          </h2>
        </div>
        <ul className="space-y-3">
          {points.map((point, i) => (
            <li key={i} className="flex items-start gap-3 text-sm text-gray-600">
              <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
              {point}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default function HomePage() {
  const router = useRouter();
  const { user } = useAuth();
  const [showForm, setShowForm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState("");
  const [profiles, setProfiles] = useState<ProfileWithSessions[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) {
      setProfiles([]);
      return;
    }

    async function loadData() {
      const supabase = getSupabase();

      const [profilesRes, sessionsRes, reviewsRes] = await Promise.all([
        supabase.from("profiles").select("*").order("created_at", { ascending: false }),
        supabase.from("sessions").select("id, profile_id, round_type, created_at").order("created_at", { ascending: false }),
        supabase.from("reviews").select("session_id, overall_score"),
      ]);

      const reviewBySession = new Map<string, number>();
      if (reviewsRes.data) {
        for (const r of reviewsRes.data) {
          reviewBySession.set(r.session_id, r.overall_score);
        }
      }

      const sessionsByProfile = new Map<string, { id: string; roundType: string; createdAt: string; reviewScore?: number }[]>();
      if (sessionsRes.data) {
        for (const s of sessionsRes.data) {
          const list = sessionsByProfile.get(s.profile_id) || [];
          list.push({
            id: s.id,
            roundType: s.round_type,
            createdAt: s.created_at,
            reviewScore: reviewBySession.get(s.id),
          });
          sessionsByProfile.set(s.profile_id, list);
        }
      }

      if (profilesRes.data) {
        setProfiles(
          profilesRes.data.map((row) => ({
            id: row.id,
            company: row.company,
            jobTitle: row.job_title,
            jobDescription: row.job_description,
            resume: row.resume,
            research: row.research,
            competencies: row.competencies,
            detectedSeniority: row.detected_seniority,
            createdAt: row.created_at,
            sessions: sessionsByProfile.get(row.id) || [],
          }))
        );
      }
    }
    loadData();
  }, [user]);

  const handleSubmit = async (data: {
    company: string;
    jobTitle: string;
    jobDescription: string;
    resume?: string;
  }) => {
    setIsLoading(true);
    setError("");

    try {
      setLoadingStep(`Researching ${data.company}...`);

      const res = await fetch("/api/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to research company");
      }

      const profile = await res.json();

      if (!profile.saved) {
        sessionStorage.setItem(`profile-${profile.id}`, JSON.stringify(profile));
      }

      setLoadingStep("Redirecting to profile...");
      router.push(`/profile/${profile.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setIsLoading(false);
      setLoadingStep("");
    }
  };

  const scrollToForm = () => {
    setShowForm(true);
    setTimeout(() => {
      document.getElementById("setup-form")?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  return (
    <div className="max-w-6xl mx-auto px-4">
      <HeroSection onGetStarted={scrollToForm} />
      <HowItWorks />
      <WhyItWorks />

      <div id="setup-form" className="py-12">
        {!showForm ? (
          <div className="text-center">
            <Button size="lg" onClick={() => setShowForm(true)}>
              Start Preparing Now
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        ) : (
          <>
            {error && (
              <div className="max-w-2xl mx-auto mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
                {error}
              </div>
            )}
            <JobSetupForm
              onSubmit={handleSubmit}
              isLoading={isLoading}
              loadingStep={loadingStep}
            />
          </>
        )}
      </div>

      {user && (
        <SessionList
          profiles={profiles}
          onSelect={(id) => router.push(`/profile/${id}`)}
          onSessionSelect={(id) => router.push(`/review/${id}`)}
        />
      )}

      <footer className="border-t border-gray-200 py-8 mt-8 text-center text-xs text-gray-400">
        Interview Coach uses AI to research companies and simulate interviews.
        Results are based on publicly available information and may not reflect the actual interview process.
      </footer>
    </div>
  );
}
