"use client";

import { Card } from "./ui/card";
import { ScoreBadge } from "./ui/score-badge";
import type { AnswerReview } from "@/lib/types";
import { CheckCircle, AlertCircle, Lightbulb, BookOpen } from "lucide-react";

interface ReviewCardProps {
  review: AnswerReview;
  index: number;
}

export function ReviewCard({ review, index }: ReviewCardProps) {
  return (
    <Card className="overflow-hidden">
      <div className="flex items-start gap-4">
        <ScoreBadge score={review.score} />
        <div className="flex-1 min-w-0">
          <p className="text-xs text-gray-400 mb-1">Question {index + 1}</p>
          <h4 className="font-semibold text-gray-900">{review.questionText}</h4>
        </div>
      </div>

      <div className="mt-4 p-3 bg-gray-50 rounded-lg">
        <p className="text-sm text-gray-600">
          <span className="font-medium text-gray-700">Your answer: </span>
          {review.userAnswer}
        </p>
      </div>

      <div className="mt-4 flex items-start gap-2 text-sm text-gray-500">
        <Lightbulb className="w-4 h-4 mt-0.5 flex-shrink-0 text-blue-500" />
        <p>{review.interviewerLookingFor}</p>
      </div>

      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
        {review.strengths.length > 0 && (
          <div>
            <h5 className="flex items-center gap-1.5 text-sm font-medium text-green-700 mb-2">
              <CheckCircle className="w-4 h-4" />
              Strengths
            </h5>
            <ul className="space-y-1">
              {review.strengths.map((s, i) => (
                <li key={i} className="text-sm text-gray-600 pl-5 relative">
                  <span className="absolute left-0 text-green-500">+</span>
                  {s}
                </li>
              ))}
            </ul>
          </div>
        )}

        {review.improvements.length > 0 && (
          <div>
            <h5 className="flex items-center gap-1.5 text-sm font-medium text-orange-700 mb-2">
              <AlertCircle className="w-4 h-4" />
              To Improve
            </h5>
            <ul className="space-y-1">
              {review.improvements.map((s, i) => (
                <li key={i} className="text-sm text-gray-600 pl-5 relative">
                  <span className="absolute left-0 text-orange-500">-</span>
                  {s}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="mt-4 p-3 bg-green-50 rounded-lg border border-green-100">
        <h5 className="flex items-center gap-1.5 text-sm font-medium text-green-800 mb-1">
          <BookOpen className="w-4 h-4" />
          Sample Strong Answer
        </h5>
        <p className="text-sm text-green-700">{review.sampleAnswer}</p>
      </div>

      {review.starGuidance && (
        <div className="mt-3 p-3 bg-blue-50 rounded-lg border border-blue-100">
          <h5 className="text-sm font-medium text-blue-800 mb-1">STAR Framework Guidance</h5>
          <p className="text-sm text-blue-700">{review.starGuidance}</p>
        </div>
      )}
    </Card>
  );
}
