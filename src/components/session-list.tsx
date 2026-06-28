"use client";

import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { Building2, Calendar, ArrowRight, MessageSquare } from "lucide-react";
import type { InterviewProfile } from "@/lib/types";

export interface SessionSummary {
  id: string;
  roundType: string;
  createdAt: string;
  reviewScore?: number;
}

export interface ProfileWithSessions extends InterviewProfile {
  sessions: SessionSummary[];
}

interface SessionListProps {
  profiles: ProfileWithSessions[];
  onSelect: (profileId: string) => void;
  onSessionSelect: (sessionId: string) => void;
}

function scoreBadgeVariant(score: number): "green" | "yellow" | "red" {
  if (score >= 8) return "green";
  if (score >= 5) return "yellow";
  return "red";
}

export function SessionList({ profiles, onSelect, onSessionSelect }: SessionListProps) {
  if (profiles.length === 0) return null;

  return (
    <div className="w-full max-w-2xl mx-auto mt-8">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Previous Preparations</h2>
      <div className="space-y-3">
        {profiles.map((profile) => (
          <Card key={profile.id}>
            <button
              onClick={() => onSelect(profile.id)}
              className="w-full text-left hover:bg-gray-50 rounded-lg transition-colors -m-4 p-4"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
                    <Building2 className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900">{profile.company}</h3>
                    <p className="text-sm text-gray-500">{profile.jobTitle}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5 text-xs text-gray-400">
                    <Calendar className="w-3 h-3" />
                    {new Date(profile.createdAt).toLocaleDateString()}
                  </div>
                  <Badge variant="blue">{profile.detectedSeniority}</Badge>
                  <ArrowRight className="w-4 h-4 text-gray-400" />
                </div>
              </div>
            </button>

            {profile.sessions.length > 0 ? (
              <div className="mt-3 pt-3 border-t border-gray-100 space-y-2">
                {profile.sessions.map((session) => (
                  <button
                    key={session.id}
                    onClick={() => onSessionSelect(session.id)}
                    className="w-full text-left flex items-center justify-between py-2 px-3 rounded-md hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center gap-2.5">
                      <MessageSquare className="w-3.5 h-3.5 text-gray-400" />
                      <Badge>{session.roundType}</Badge>
                      <span className="text-xs text-gray-400">
                        {new Date(session.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      {session.reviewScore != null ? (
                        <Badge variant={scoreBadgeVariant(session.reviewScore)}>
                          {session.reviewScore}/10
                        </Badge>
                      ) : (
                        <span className="text-xs text-gray-400">Not reviewed</span>
                      )}
                      <ArrowRight className="w-3.5 h-3.5 text-gray-300" />
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <p className="mt-3 pt-3 border-t border-gray-100 text-xs text-gray-400">
                No practice sessions yet
              </p>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}
