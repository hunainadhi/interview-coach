"use client";

import { useState, useEffect, useRef, use, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useAuth } from "@/components/auth-provider";
import { ChatInterface } from "@/components/chat-interface";
import { Button } from "@/components/ui/button";
import type { InterviewProfile } from "@/lib/types";
import { getSupabase } from "@/lib/supabase";
import { ArrowLeft } from "lucide-react";

function InterviewChat({
  profile,
  roundType,
  onEnd,
}: {
  profile: InterviewProfile;
  roundType: string;
  onEnd: (messages: { role: string; content: string }[]) => void;
}) {
  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: "/api/chat",
        body: { profile, roundType },
      }),
    [profile, roundType]
  );

  const { messages, sendMessage, status } = useChat({ transport });
  const isStreaming = status === "streaming" || status === "submitted";
  const startedRef = useRef(false);

  useEffect(() => {
    if (!startedRef.current && status === "ready") {
      startedRef.current = true;
      sendMessage({ text: "Hi, I'm ready to begin the interview." });
    }
  }, [status, sendMessage]);

  const handleSend = (text: string) => {
    sendMessage({ text });
  };

  const handleEnd = () => {
    const chatMessages = messages
      .filter((m) => m.role === "user" || m.role === "assistant")
      .map((m) => ({
        role: m.role,
        content:
          m.parts
            ?.filter((p): p is { type: "text"; text: string } => p.type === "text")
            .map((p) => p.text)
            .join("") || "",
      }));
    onEnd(chatMessages);
  };

  const chatMessages = messages
    .filter((m) => m.role === "user" || m.role === "assistant")
    .map((m) => ({
      id: m.id,
      role: m.role as "user" | "assistant",
      content:
        m.parts
          ?.filter((p): p is { type: "text"; text: string } => p.type === "text")
          .map((p) => p.text)
          .join("") || "",
    }));

  return (
    <ChatInterface
      messages={chatMessages}
      onSend={handleSend}
      isStreaming={isStreaming}
      onEnd={handleEnd}
    />
  );
}

export default function PracticePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const roundType = searchParams.get("round") || "Behavioral";
  const [profile, setProfile] = useState<InterviewProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [ending, setEnding] = useState(false);

  useEffect(() => {
    async function load() {
      if (user) {
        const supabase = getSupabase();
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
          setLoading(false);
          return;
        }
      }

      const stored = sessionStorage.getItem(`profile-${id}`);
      if (stored) {
        setProfile(JSON.parse(stored));
        setLoading(false);
        return;
      }

      setLoading(false);
    }
    load();
  }, [id, user]);

  const handleEnd = async (chatMessages: { role: string; content: string }[]) => {
    if (chatMessages.length < 2) {
      router.push(`/profile/${id}`);
      return;
    }

    setEnding(true);
    const sessionId = crypto.randomUUID();

    try {
      if (user) {
        const supabase = getSupabase();
        const { error } = await supabase.from("sessions").insert({
          id: sessionId,
          profile_id: id,
          round_type: roundType,
          messages: chatMessages,
          created_at: new Date().toISOString(),
          user_id: user.id,
        });
        if (error) throw error;
      } else {
        sessionStorage.setItem(
          `session-${sessionId}`,
          JSON.stringify({
            id: sessionId,
            profileId: id,
            roundType,
            messages: chatMessages,
            createdAt: new Date().toISOString(),
          })
        );
      }

      router.push(`/review/${sessionId}`);
    } catch (err) {
      console.error("Failed to save session:", err);
      setEnding(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-60px)]">
        <div className="animate-pulse text-gray-400">Loading interview...</div>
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

  return (
    <div className="h-[calc(100vh-60px)] flex flex-col">
      <div className="bg-white border-b border-gray-200 px-4 py-2">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <button
            onClick={() => router.push(`/profile/${id}`)}
            className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to profile
          </button>
          <div className="text-sm text-gray-500">
            <span className="font-medium text-gray-700">{roundType}</span> interview at{" "}
            <span className="font-medium text-gray-700">{profile.company}</span>
          </div>
        </div>
      </div>

      {ending ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin h-8 w-8 border-2 border-blue-600 border-t-transparent rounded-full mx-auto mb-4" />
            <p className="text-gray-500">Saving your interview session...</p>
          </div>
        </div>
      ) : (
        <div className="flex-1 max-w-4xl mx-auto w-full">
          <InterviewChat
            profile={profile}
            roundType={roundType}
            onEnd={handleEnd}
          />
        </div>
      )}
    </div>
  );
}
