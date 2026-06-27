"use client";

import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import type { QuestionCategory } from "@/lib/types";
import {
  MessageCircle,
  Code,
  Layers,
  Users,
  Lightbulb,
  BarChart3,
} from "lucide-react";

interface RoundPickerProps {
  categories: QuestionCategory[];
  onSelect: (roundType: string) => void;
}

const iconMap: Record<string, React.ReactNode> = {
  behavioral: <MessageCircle className="w-6 h-6" />,
  technical: <Code className="w-6 h-6" />,
  "system design": <Layers className="w-6 h-6" />,
  "culture fit": <Users className="w-6 h-6" />,
  "case study": <Lightbulb className="w-6 h-6" />,
  default: <BarChart3 className="w-6 h-6" />,
};

function getIcon(category: string) {
  return iconMap[category.toLowerCase()] || iconMap.default;
}

export function RoundPicker({ categories, onSelect }: RoundPickerProps) {
  return (
    <div>
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Choose a Round to Practice</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((cat) => (
          <button key={cat.category} onClick={() => onSelect(cat.category)} className="text-left">
            <Card className="hover:border-blue-300 hover:shadow-md transition-all cursor-pointer h-full">
              <div className="flex items-start gap-3">
                <div className="text-blue-600 mt-0.5">{getIcon(cat.category)}</div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-900">{cat.category}</h3>
                  <p className="text-sm text-gray-500 mt-1">
                    {cat.questions.length} practice questions
                  </p>
                  <Badge variant="blue" className="mt-2">
                    {Math.round(cat.weight * 100)}% of interview
                  </Badge>
                </div>
              </div>
            </Card>
          </button>
        ))}
      </div>
    </div>
  );
}
