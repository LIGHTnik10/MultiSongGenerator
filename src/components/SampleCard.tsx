"use client";

import { GeneratedSample } from "@/lib/types";
import AudioPlayer from "./AudioPlayer";

interface SampleCardProps {
  sample: GeneratedSample;
  index: number;
  isSelected?: boolean;
  maxDuration?: number;
  onClick?: () => void;
  showSelectHint?: boolean;
}

export default function SampleCard({
  sample,
  index,
  isSelected,
  maxDuration,
  onClick,
  showSelectHint,
}: SampleCardProps) {
  const isReady = sample.status === "complete";
  const isLoading =
    sample.status === "pending" || sample.status === "generating" || sample.status === "streaming";
  const isError = sample.status === "error";

  return (
    <div
      onClick={isReady && onClick ? onClick : undefined}
      className={`relative rounded-xl border transition-all duration-300
        ${
          isReady && onClick
            ? "cursor-pointer hover:scale-[1.02] hover:shadow-lg hover:shadow-violet-500/10"
            : ""
        }
        ${
          isSelected
            ? "border-violet-500 bg-violet-500/10 shadow-lg shadow-violet-500/20"
            : "border-zinc-700/50 bg-zinc-800/50"
        }
        ${isLoading ? "animate-pulse" : ""}
        backdrop-blur-sm overflow-hidden`}
    >
      {/* Top accent bar */}
      <div
        className={`h-1 w-full ${
          isSelected
            ? "bg-gradient-to-r from-violet-500 to-fuchsia-500"
            : isReady
              ? "bg-gradient-to-r from-violet-500/50 to-fuchsia-500/50"
              : isError
                ? "bg-red-500/50"
                : "bg-zinc-600/50"
        }`}
      />

      <div className="p-4">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2">
            <span
              className={`flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold
              ${isSelected ? "bg-violet-500 text-white" : "bg-zinc-700 text-zinc-300"}`}
            >
              {index + 1}
            </span>
            <div>
              <h3 className="text-sm font-semibold text-zinc-100 truncate max-w-[180px]">
                {isLoading ? "Generating..." : sample.title || `Sample ${index + 1}`}
              </h3>
              {sample.style && (
                <span className="text-xs text-zinc-400">{sample.style}</span>
              )}
            </div>
          </div>

          {isReady && showSelectHint && (
            <span className="text-xs text-violet-400 bg-violet-400/10 px-2 py-0.5 rounded-full">
              Click to refine
            </span>
          )}
        </div>

        {/* Content area */}
        {isLoading && (
          <div className="flex items-center gap-3 py-4">
            <div className="flex gap-1">
              {[...Array(5)].map((_, i) => (
                <div
                  key={i}
                  className="w-1 bg-violet-500/40 rounded-full animate-bounce"
                  style={{
                    height: `${12 + Math.random() * 16}px`,
                    animationDelay: `${i * 0.1}s`,
                    animationDuration: "0.8s",
                  }}
                />
              ))}
            </div>
            <span className="text-xs text-zinc-400">
              {sample.status === "streaming"
                ? "Almost ready..."
                : "Creating your track..."}
            </span>
          </div>
        )}

        {isError && (
          <div className="flex items-center gap-2 py-3">
            <svg
              className="w-4 h-4 text-red-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z"
              />
            </svg>
            <span className="text-xs text-red-400">
              {sample.errorMessage || "Generation failed"}
            </span>
          </div>
        )}

        {isReady && sample.audioUrl && (
          <AudioPlayer src={sample.audioUrl} maxDuration={maxDuration} />
        )}

        {isReady && !sample.audioUrl && (
          <div className="flex items-center gap-2 py-3">
            <div className="flex gap-0.5">
              {[...Array(20)].map((_, i) => (
                <div
                  key={i}
                  className="w-0.5 bg-zinc-600 rounded-full"
                  style={{ height: `${4 + Math.sin(i * 0.5) * 8 + Math.random() * 4}px` }}
                />
              ))}
            </div>
            <span className="text-xs text-zinc-500">Demo sample</span>
          </div>
        )}
      </div>
    </div>
  );
}
