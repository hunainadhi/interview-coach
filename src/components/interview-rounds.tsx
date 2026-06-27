"use client";

import { Card, CardHeader, CardTitle } from "./ui/card";
import type { InterviewRound } from "@/lib/types";
import { ListChecks } from "lucide-react";

interface InterviewRoundsProps {
  rounds: InterviewRound[];
}

export function InterviewRounds({ rounds }: InterviewRoundsProps) {
  if (rounds.length === 0) return null;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <ListChecks className="w-5 h-5 text-blue-600" />
          <CardTitle>Interview Process</CardTitle>
        </div>
      </CardHeader>
      <div className="relative">
        <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200" />
        <div className="space-y-6">
          {rounds.map((round, i) => (
            <div key={i} className="relative pl-10">
              <div className="absolute left-2.5 top-1 w-3 h-3 rounded-full bg-blue-600 border-2 border-white" />
              <div>
                <h4 className="font-semibold text-gray-900">{round.name}</h4>
                <p className="text-sm text-gray-500 mt-0.5">{round.format}</p>
                <p className="text-sm text-gray-600 mt-1">{round.description}</p>
                {round.tips.length > 0 && (
                  <ul className="mt-2 space-y-1">
                    {round.tips.map((tip, j) => (
                      <li key={j} className="text-sm text-gray-500 flex items-start gap-1.5">
                        <span className="text-green-500 mt-0.5">&#10003;</span>
                        {tip}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}
