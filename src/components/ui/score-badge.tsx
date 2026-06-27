interface ScoreBadgeProps {
  score: number;
  size?: "sm" | "md" | "lg";
}

export function ScoreBadge({ score, size = "md" }: ScoreBadgeProps) {
  const color =
    score >= 7 ? "bg-green-100 text-green-800 border-green-200" :
    score >= 4 ? "bg-yellow-100 text-yellow-800 border-yellow-200" :
    "bg-red-100 text-red-800 border-red-200";

  const sizeStyles = {
    sm: "w-8 h-8 text-sm",
    md: "w-12 h-12 text-lg",
    lg: "w-16 h-16 text-2xl",
  };

  return (
    <div
      className={`${sizeStyles[size]} ${color} rounded-full border-2 flex items-center justify-center font-bold`}
    >
      {score}
    </div>
  );
}
