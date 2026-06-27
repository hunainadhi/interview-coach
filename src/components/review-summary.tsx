"use client";

import { Card, CardHeader, CardTitle } from "./ui/card";
import type { SessionReview } from "@/lib/types";
import { Trophy, TrendingUp, AlertTriangle, Target, MessageSquare } from "lucide-react";

interface ReviewSummaryProps {
  review: SessionReview;
}

export function ReviewSummary({ review }: ReviewSummaryProps) {
  const scoreColor =
    review.overallScore >= 7 ? "text-green-600" :
    review.overallScore >= 4 ? "text-yellow-600" :
    "text-red-600";

  const scoreLabel =
    review.overallScore >= 8 ? "Excellent" :
    review.overallScore >= 6 ? "Good" :
    review.overallScore >= 4 ? "Needs Work" :
    "Needs Significant Improvement";

  return (
    <div className="space-y-6">
      <Card className="text-center">
        <Trophy className="w-10 h-10 text-blue-600 mx-auto mb-3" />
        <div className={`text-5xl font-bold ${scoreColor}`}>
          {review.overallScore.toFixed(1)}
        </div>
        <p className="text-gray-500 mt-1">{scoreLabel}</p>
        <p className="text-sm text-gray-400 mt-2">
          Based on {review.answerReviews.length} questions answered
        </p>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {review.strengths.length > 0 && (
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-green-600" />
                <CardTitle className="text-green-700">Strengths</CardTitle>
              </div>
            </CardHeader>
            <ul className="space-y-2">
              {review.strengths.map((s, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                  <span className="text-green-500 mt-0.5">&#10003;</span>
                  {s}
                </li>
              ))}
            </ul>
          </Card>
        )}

        {review.weaknesses.length > 0 && (
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-orange-600" />
                <CardTitle className="text-orange-700">Areas to Improve</CardTitle>
              </div>
            </CardHeader>
            <ul className="space-y-2">
              {review.weaknesses.map((w, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                  <span className="text-orange-500 mt-0.5">&#9888;</span>
                  {w}
                </li>
              ))}
            </ul>
          </Card>
        )}
      </div>

      {review.priorityAreas.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Target className="w-5 h-5 text-blue-600" />
              <CardTitle>Priority Focus Areas</CardTitle>
            </div>
          </CardHeader>
          <ol className="space-y-2">
            {review.priorityAreas.map((area, i) => (
              <li key={i} className="flex items-start gap-3 text-sm text-gray-600">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-100 text-blue-700 text-xs font-bold flex items-center justify-center">
                  {i + 1}
                </span>
                {area}
              </li>
            ))}
          </ol>
        </Card>
      )}

      {review.followUpQuestions.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-blue-600" />
              <CardTitle>Practice These Next</CardTitle>
            </div>
          </CardHeader>
          <ul className="space-y-2">
            {review.followUpQuestions.map((q, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                <span className="text-gray-400">{i + 1}.</span>
                {q}
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
