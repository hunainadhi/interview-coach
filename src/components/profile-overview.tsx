"use client";

import { Card, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import type { InterviewProfile } from "@/lib/types";
import { Building2, Target, AlertCircle } from "lucide-react";

interface ProfileOverviewProps {
  profile: InterviewProfile;
}

export function ProfileOverview({ profile }: ProfileOverviewProps) {
  const { research } = profile;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Building2 className="w-5 h-5 text-blue-600" />
            <CardTitle>About {profile.company}</CardTitle>
          </div>
        </CardHeader>
        <p className="text-gray-600 leading-relaxed whitespace-pre-line">
          {research.overview}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Badge variant="blue">{profile.detectedSeniority} level</Badge>
          <Badge variant="default">{profile.jobTitle}</Badge>
        </div>
      </Card>

      {research.values.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Company Values</CardTitle>
          </CardHeader>
          <div className="flex flex-wrap gap-2">
            {research.values.map((value, i) => (
              <Badge key={i} variant="green">{value}</Badge>
            ))}
          </div>
        </Card>
      )}

      {research.culture.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Culture & Environment</CardTitle>
          </CardHeader>
          <ul className="space-y-2">
            {research.culture.map((trait, i) => (
              <li key={i} className="flex items-start gap-2 text-gray-600">
                <span className="text-blue-500 mt-1">&#8226;</span>
                {trait}
              </li>
            ))}
          </ul>
        </Card>
      )}

      {profile.competencies.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Target className="w-5 h-5 text-blue-600" />
              <CardTitle>Key Competencies</CardTitle>
            </div>
          </CardHeader>
          <div className="flex flex-wrap gap-2">
            {profile.competencies.map((comp, i) => (
              <Badge key={i} variant="blue">{comp}</Badge>
            ))}
          </div>
        </Card>
      )}

      {research.sources.length > 0 && (
        <div className="flex items-start gap-2 text-xs text-gray-400 px-1">
          <AlertCircle className="w-3 h-3 mt-0.5 flex-shrink-0" />
          <span>Based on publicly available information. Interview processes may vary.</span>
        </div>
      )}
    </div>
  );
}
