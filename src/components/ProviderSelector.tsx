"use client";

import { API_PROVIDERS } from "@/lib/types";

interface ProviderSelectorProps {
  selected: string;
  onChange: (provider: string) => void;
  apiKey: string;
  onApiKeyChange: (key: string) => void;
}

export default function ProviderSelector({
  selected,
  onChange,
  apiKey,
  onApiKeyChange,
}: ProviderSelectorProps) {
  const currentProvider = API_PROVIDERS.find((p) => p.name === selected);

  return (
    <div className="space-y-3">
      <label className="text-sm font-medium text-zinc-300">
        API Provider
      </label>

      <div className="flex gap-2">
        {API_PROVIDERS.map((provider) => (
          <button
            key={provider.name}
            onClick={() => onChange(provider.name)}
            className={`flex-1 px-3 py-2 rounded-lg border text-sm font-medium transition-all
              ${
                selected === provider.name
                  ? "border-violet-500 bg-violet-500/10 text-violet-300"
                  : "border-zinc-700 bg-zinc-800/50 text-zinc-400 hover:border-zinc-600 hover:text-zinc-300"
              }`}
          >
            {provider.displayName}
          </button>
        ))}
      </div>

      {currentProvider && (
        <p className="text-xs text-zinc-500">{currentProvider.description}</p>
      )}

      {currentProvider?.requiresKey && (
        <div className="relative">
          <input
            type="password"
            value={apiKey}
            onChange={(e) => onApiKeyChange(e.target.value)}
            placeholder="Enter your API key..."
            className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm
              text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-violet-500
              focus:ring-1 focus:ring-violet-500/50 transition-all"
          />
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            <svg
              className="w-4 h-4 text-zinc-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"
              />
            </svg>
          </div>
        </div>
      )}
    </div>
  );
}
