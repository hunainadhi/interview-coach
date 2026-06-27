"use client";

import { useState } from "react";
import { Card, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import type { QuestionCategory } from "@/lib/types";
import { MessageSquare, ChevronDown, ChevronRight } from "lucide-react";

interface QuestionCategoriesProps {
  categories: QuestionCategory[];
}

export function QuestionCategories({ categories }: QuestionCategoriesProps) {
  const [expanded, setExpanded] = useState<Set<number>>(new Set());

  const toggle = (i: number) => {
    const next = new Set(expanded);
    if (next.has(i)) next.delete(i);
    else next.add(i);
    setExpanded(next);
  };

  if (categories.length === 0) return null;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-blue-600" />
          <CardTitle>Common Questions by Category</CardTitle>
        </div>
      </CardHeader>
      <div className="space-y-3">
        {categories.map((cat, i) => (
          <div key={i} className="border border-gray-100 rounded-lg">
            <button
              onClick={() => toggle(i)}
              className="w-full flex items-center justify-between px-4 py-3 hover:bg-gray-50 transition-colors rounded-lg"
            >
              <div className="flex items-center gap-3">
                {expanded.has(i) ? (
                  <ChevronDown className="w-4 h-4 text-gray-400" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-gray-400" />
                )}
                <span className="font-medium text-gray-900">{cat.category}</span>
                <Badge variant="blue">{cat.questions.length} questions</Badge>
              </div>
              <Badge variant="default">{Math.round(cat.weight * 100)}% weight</Badge>
            </button>
            {expanded.has(i) && (
              <ul className="px-4 pb-3 pl-11 space-y-2">
                {cat.questions.map((q, j) => (
                  <li key={j} className="text-sm text-gray-600 flex items-start gap-2">
                    <span className="text-gray-400 mt-0.5">{j + 1}.</span>
                    {q}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
    </Card>
  );
}
