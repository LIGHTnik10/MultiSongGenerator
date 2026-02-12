"use client";

interface DurationSliderProps {
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
}

export default function DurationSlider({
  value,
  onChange,
  disabled,
}: DurationSliderProps) {
  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-2">
        <label className="text-sm font-medium text-zinc-300">
          Duration
        </label>
        <span className="text-sm font-mono text-violet-400 bg-violet-400/10 px-2 py-0.5 rounded">
          {value}s
        </span>
      </div>
      <div className="relative">
        <input
          type="range"
          min={10}
          max={30}
          step={1}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          disabled={disabled}
          className="w-full h-2 bg-zinc-700 rounded-lg appearance-none cursor-pointer
            [&::-webkit-slider-thumb]:appearance-none
            [&::-webkit-slider-thumb]:w-5
            [&::-webkit-slider-thumb]:h-5
            [&::-webkit-slider-thumb]:rounded-full
            [&::-webkit-slider-thumb]:bg-violet-500
            [&::-webkit-slider-thumb]:shadow-[0_0_10px_rgba(139,92,246,0.5)]
            [&::-webkit-slider-thumb]:cursor-pointer
            [&::-webkit-slider-thumb]:transition-all
            [&::-webkit-slider-thumb]:hover:bg-violet-400
            [&::-webkit-slider-thumb]:hover:shadow-[0_0_15px_rgba(139,92,246,0.7)]
            [&::-moz-range-thumb]:w-5
            [&::-moz-range-thumb]:h-5
            [&::-moz-range-thumb]:rounded-full
            [&::-moz-range-thumb]:bg-violet-500
            [&::-moz-range-thumb]:border-0
            [&::-moz-range-thumb]:cursor-pointer
            disabled:opacity-50 disabled:cursor-not-allowed"
          style={{
            background: `linear-gradient(to right, #8b5cf6 0%, #8b5cf6 ${((value - 10) / 20) * 100}%, #3f3f46 ${((value - 10) / 20) * 100}%, #3f3f46 100%)`,
          }}
        />
        <div className="flex justify-between mt-1">
          <span className="text-xs text-zinc-500">10s</span>
          <span className="text-xs text-zinc-500">20s</span>
          <span className="text-xs text-zinc-500">30s</span>
        </div>
      </div>
    </div>
  );
}
