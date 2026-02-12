"use client";

import { useState, useRef, useEffect, useCallback } from "react";

interface AudioPlayerProps {
  src: string;
  maxDuration?: number;
  compact?: boolean;
}

export default function AudioPlayer({
  src,
  maxDuration,
  compact,
}: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const effectiveDuration = maxDuration
    ? Math.min(maxDuration, duration)
    : duration;

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio.play();
      setIsPlaying(true);
    }
  }, [isPlaying]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
      if (maxDuration && audio.currentTime >= maxDuration) {
        audio.pause();
        audio.currentTime = 0;
        setIsPlaying(false);
      }
    };

    const onLoadedMetadata = () => {
      setDuration(audio.duration);
    };

    const onEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
    };

    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("loadedmetadata", onLoadedMetadata);
    audio.addEventListener("ended", onEnded);

    return () => {
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("loadedmetadata", onLoadedMetadata);
      audio.removeEventListener("ended", onEnded);
    };
  }, [maxDuration]);

  const formatTime = (t: number) => {
    const mins = Math.floor(t / 60);
    const secs = Math.floor(t % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const progress =
    effectiveDuration > 0 ? (currentTime / effectiveDuration) * 100 : 0;

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const audio = audioRef.current;
    if (!audio || effectiveDuration <= 0) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const pct = x / rect.width;
    audio.currentTime = pct * effectiveDuration;
  };

  if (!src) return null;

  return (
    <div
      className={`flex items-center gap-2 ${compact ? "gap-1.5" : "gap-3"}`}
    >
      <audio ref={audioRef} src={src} preload="metadata" />

      <button
        onClick={(e) => {
          e.stopPropagation();
          togglePlay();
        }}
        className={`flex-shrink-0 flex items-center justify-center rounded-full
          bg-violet-500/20 text-violet-400 hover:bg-violet-500/30 hover:text-violet-300
          transition-all ${compact ? "w-7 h-7" : "w-9 h-9"}`}
      >
        {isPlaying ? (
          <svg
            className={compact ? "w-3 h-3" : "w-4 h-4"}
            fill="currentColor"
            viewBox="0 0 24 24"
          >
            <rect x="6" y="4" width="4" height="16" />
            <rect x="14" y="4" width="4" height="16" />
          </svg>
        ) : (
          <svg
            className={compact ? "w-3 h-3" : "w-4 h-4"}
            fill="currentColor"
            viewBox="0 0 24 24"
          >
            <polygon points="5,3 19,12 5,21" />
          </svg>
        )}
      </button>

      <div className="flex-1 flex items-center gap-2">
        <div
          className="flex-1 h-1.5 bg-zinc-700 rounded-full cursor-pointer group"
          onClick={handleSeek}
        >
          <div
            className="h-full bg-violet-500 rounded-full relative transition-all"
            style={{ width: `${Math.min(progress, 100)}%` }}
          >
            <div
              className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-violet-400
              rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
            />
          </div>
        </div>
        {!compact && (
          <span className="text-xs text-zinc-500 font-mono min-w-[70px] text-right">
            {formatTime(currentTime)} / {formatTime(effectiveDuration)}
          </span>
        )}
      </div>
    </div>
  );
}
