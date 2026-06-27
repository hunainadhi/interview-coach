"use client";

import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { Building2, Calendar, ArrowRight } from "lucide-react";
import type { InterviewProfile } from "@/lib/types";

interface SessionListProps {
  profiles: InterviewProfile[];
  onSelect: (profileId: string) => void;
}

export function SessionList({ profiles, onSelect }: SessionListProps) {
  if (profiles.length === 0) return null;

  return (
    <div className="w-full max-w-2xl mx-auto mt-8">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Previous Preparations</h2>
      <div className="space-y-3">
        {profiles.map((profile) => (
          <button
            key={profile.id}
            onClick={() => onSelect(profile.id)}
            className="w-full text-left"
          >
            <Card className="hover:border-blue-300 hover:shadow-md transition-all cursor-pointer">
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
            </Card>
          </button>
        ))}
      </div>
    </div>
  );
}
