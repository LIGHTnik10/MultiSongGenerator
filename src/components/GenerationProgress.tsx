"use client";

interface GenerationProgressProps {
  stage: "idle" | "generating" | "polling" | "complete" | "error";
  completedCount: number;
  totalCount: number;
  message?: string;
}

export default function GenerationProgress({
  stage,
  completedCount,
  totalCount,
  message,
}: GenerationProgressProps) {
  if (stage === "idle") return null;

  const progress = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  return (
    <div className="w-full space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {(stage === "generating" || stage === "polling") && (
            <div className="flex gap-1">
              <div
                className="w-1.5 h-1.5 bg-violet-400 rounded-full animate-bounce"
                style={{ animationDelay: "0s" }}
              />
              <div
                className="w-1.5 h-1.5 bg-violet-400 rounded-full animate-bounce"
                style={{ animationDelay: "0.15s" }}
              />
              <div
                className="w-1.5 h-1.5 bg-violet-400 rounded-full animate-bounce"
                style={{ animationDelay: "0.3s" }}
              />
            </div>
          )}
          <span className="text-sm text-zinc-300">
            {stage === "generating" && "Sending generation requests..."}
            {stage === "polling" &&
              `Waiting for samples (${completedCount}/${totalCount})...`}
            {stage === "complete" && "All samples ready!"}
            {stage === "error" && (message || "Something went wrong")}
          </span>
        </div>
        {stage === "polling" && (
          <span className="text-xs text-zinc-500 font-mono">{Math.round(progress)}%</span>
        )}
      </div>

      {(stage === "generating" || stage === "polling") && (
        <div className="w-full h-1 bg-zinc-700 rounded-full overflow-hidden">
          {stage === "generating" ? (
            <div className="h-full bg-gradient-to-r from-violet-500 to-fuchsia-500 rounded-full animate-pulse w-full opacity-30" />
          ) : (
            <div
              className="h-full bg-gradient-to-r from-violet-500 to-fuchsia-500 rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          )}
        </div>
      )}
    </div>
  );
}
