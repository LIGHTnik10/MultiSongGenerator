"use client";

import { useState, useCallback } from "react";
import DurationSlider from "@/components/DurationSlider";
import SampleCard from "@/components/SampleCard";
import ProviderSelector from "@/components/ProviderSelector";
import GenerationProgress from "@/components/GenerationProgress";
import { useGeneration } from "@/hooks/useGeneration";
import { GeneratedSample } from "@/lib/types";

type AppView = "prompt" | "samples" | "variants";

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [duration, setDuration] = useState(20);
  const [instrumental, setInstrumental] = useState(false);
  const [provider, setProvider] = useState("demo");
  const [apiKey, setApiKey] = useState("");
  const [view, setView] = useState<AppView>("prompt");
  const [selectedSample, setSelectedSample] = useState<GeneratedSample | null>(
    null
  );
  const [parentSamples, setParentSamples] = useState<GeneratedSample[]>([]);

  const generation = useGeneration({ provider, apiKey, maxDuration: duration });

  const handleGenerate = useCallback(async () => {
    if (!prompt.trim()) return;
    if (provider !== "demo" && !apiKey) return;

    setView("samples");
    setSelectedSample(null);
    await generation.generate(prompt.trim(), instrumental);
  }, [prompt, provider, apiKey, instrumental, generation]);

  const handleSelectSample = useCallback(
    async (sample: GeneratedSample) => {
      if (sample.status !== "complete") return;
      setSelectedSample(sample);
      setParentSamples(generation.samples);
      setView("variants");
      await generation.generateVariants(sample);
    },
    [generation]
  );

  const handleBackToSamples = useCallback(() => {
    generation.stopPolling();
    if (parentSamples.length > 0) {
      generation.restoreSamples(parentSamples);
    }
    setView("samples");
    setSelectedSample(null);
  }, [generation, parentSamples]);

  const handleStartOver = useCallback(() => {
    generation.reset();
    setView("prompt");
    setSelectedSample(null);
    setParentSamples([]);
  }, [generation]);

  const isGenerating =
    generation.stage === "generating" || generation.stage === "polling";

  return (
    <div className="min-h-screen bg-grid">
      {/* Ambient glow */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-violet-500/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-0 right-0 w-[600px] h-[300px] bg-fuchsia-500/5 blur-[120px] rounded-full" />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-4 py-8 sm:py-12">
        {/* Header */}
        <header className="text-center mb-8 sm:mb-12">
          <div className="flex items-center justify-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center">
              <svg
                className="w-6 h-6 text-white"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"
                />
              </svg>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
              SoundForge
            </h1>
          </div>
          <p className="text-sm text-zinc-400 max-w-md mx-auto">
            {view === "prompt" &&
              "Describe the music you want. We'll generate 5 unique samples for you to explore."}
            {view === "samples" &&
              "Listen to your samples. Click any to generate 5 refined variants."}
            {view === "variants" &&
              "Explore variants of your selected sample. Pick your favorite."}
          </p>
        </header>

        {/* Breadcrumb navigation */}
        {view !== "prompt" && (
          <nav className="flex items-center gap-2 mb-6 text-sm animate-fade-in">
            <button
              onClick={handleStartOver}
              className="text-zinc-400 hover:text-violet-400 transition-colors"
            >
              New Prompt
            </button>
            <span className="text-zinc-600">/</span>
            {view === "variants" ? (
              <>
                <button
                  onClick={handleBackToSamples}
                  className="text-zinc-400 hover:text-violet-400 transition-colors"
                >
                  Samples
                </button>
                <span className="text-zinc-600">/</span>
                <span className="text-violet-400">Variants</span>
              </>
            ) : (
              <span className="text-violet-400">Samples</span>
            )}
          </nav>
        )}

        {/* === PROMPT VIEW === */}
        {view === "prompt" && (
          <div className="space-y-6 animate-slide-up">
            {/* Provider selection */}
            <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-5 backdrop-blur-sm">
              <ProviderSelector
                selected={provider}
                onChange={setProvider}
                apiKey={apiKey}
                onApiKeyChange={setApiKey}
              />
            </div>

            {/* Prompt input */}
            <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-5 backdrop-blur-sm space-y-4">
              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-2">
                  Describe your music
                </label>
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="e.g., Upbeat lo-fi hip hop beat with jazzy piano chords and vinyl crackle, perfect for studying..."
                  rows={3}
                  className="w-full px-4 py-3 bg-zinc-800/50 border border-zinc-700 rounded-lg text-zinc-100
                    placeholder-zinc-500 focus:outline-none focus:border-violet-500 focus:ring-1
                    focus:ring-violet-500/50 resize-none transition-all text-sm"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                      handleGenerate();
                    }
                  }}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <DurationSlider
                  value={duration}
                  onChange={setDuration}
                />

                <div>
                  <label className="block text-sm font-medium text-zinc-300 mb-2">
                    Type
                  </label>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setInstrumental(false)}
                      className={`flex-1 px-3 py-2 rounded-lg border text-sm font-medium transition-all
                        ${
                          !instrumental
                            ? "border-violet-500 bg-violet-500/10 text-violet-300"
                            : "border-zinc-700 bg-zinc-800/50 text-zinc-400 hover:border-zinc-600"
                        }`}
                    >
                      With Vocals
                    </button>
                    <button
                      onClick={() => setInstrumental(true)}
                      className={`flex-1 px-3 py-2 rounded-lg border text-sm font-medium transition-all
                        ${
                          instrumental
                            ? "border-violet-500 bg-violet-500/10 text-violet-300"
                            : "border-zinc-700 bg-zinc-800/50 text-zinc-400 hover:border-zinc-600"
                        }`}
                    >
                      Instrumental
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Generate button */}
            <button
              onClick={handleGenerate}
              disabled={
                !prompt.trim() || (provider !== "demo" && !apiKey)
              }
              className="w-full py-3.5 px-6 rounded-xl font-semibold text-white
                bg-gradient-to-r from-violet-600 to-fuchsia-600
                hover:from-violet-500 hover:to-fuchsia-500
                disabled:from-zinc-700 disabled:to-zinc-700 disabled:text-zinc-500 disabled:cursor-not-allowed
                transition-all duration-200 shadow-lg shadow-violet-500/20
                hover:shadow-violet-500/30 active:scale-[0.98]"
            >
              Generate 5 Samples
              <span className="ml-2 text-sm opacity-70">
                {"\u2318"}+Enter
              </span>
            </button>

            {provider !== "demo" && !apiKey && (
              <p className="text-xs text-center text-amber-400/70">
                Enter your API key above, or switch to Demo Mode to try the
                interface.
              </p>
            )}
          </div>
        )}

        {/* === SAMPLES VIEW === */}
        {view === "samples" && (
          <div className="space-y-6 animate-slide-up">
            {/* Current prompt display */}
            <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4 backdrop-blur-sm">
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-zinc-500 mb-1">Prompt</p>
                  <p className="text-sm text-zinc-200 truncate">{prompt}</p>
                </div>
                <div className="flex items-center gap-3 ml-4">
                  <span className="text-xs text-zinc-500 bg-zinc-800 px-2 py-1 rounded">
                    {duration}s
                  </span>
                  <span className="text-xs text-zinc-500 bg-zinc-800 px-2 py-1 rounded">
                    {instrumental ? "Instrumental" : "Vocals"}
                  </span>
                </div>
              </div>
            </div>

            {/* Progress */}
            {isGenerating && (
              <GenerationProgress
                stage={generation.stage}
                completedCount={generation.completedCount}
                totalCount={generation.totalCount}
              />
            )}

            {/* Error state */}
            {generation.stage === "error" && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 text-center">
                <p className="text-sm text-red-400">
                  {generation.errorMessage || "Generation failed"}
                </p>
                <button
                  onClick={handleStartOver}
                  className="mt-3 text-sm text-red-300 hover:text-red-200 underline"
                >
                  Try again
                </button>
              </div>
            )}

            {/* Sample grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 stagger-children">
              {generation.samples.map((sample, i) => (
                <SampleCard
                  key={sample.id}
                  sample={sample}
                  index={i}
                  maxDuration={duration}
                  onClick={() => handleSelectSample(sample)}
                  showSelectHint={
                    generation.stage === "complete" &&
                    sample.status === "complete"
                  }
                />
              ))}
            </div>

            {/* Help text */}
            {generation.stage === "complete" && (
              <p className="text-center text-xs text-zinc-500 animate-fade-in">
                Click any sample above to generate 5 refined variants based on
                it
              </p>
            )}
          </div>
        )}

        {/* === VARIANTS VIEW === */}
        {view === "variants" && (
          <div className="space-y-6 animate-slide-up">
            {/* Selected sample info */}
            {selectedSample && (
              <div className="bg-violet-500/5 border border-violet-500/20 rounded-xl p-4 backdrop-blur-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-violet-400 mb-1">
                      Generating variants of
                    </p>
                    <p className="text-sm font-medium text-zinc-200">
                      {selectedSample.title}
                    </p>
                    {selectedSample.style && (
                      <p className="text-xs text-zinc-400 mt-0.5">
                        {selectedSample.style}
                      </p>
                    )}
                  </div>
                  <button
                    onClick={handleBackToSamples}
                    className="text-sm text-zinc-400 hover:text-violet-400 transition-colors
                      bg-zinc-800/50 px-3 py-1.5 rounded-lg border border-zinc-700"
                  >
                    Back to samples
                  </button>
                </div>
              </div>
            )}

            {/* Progress */}
            {isGenerating && (
              <GenerationProgress
                stage={generation.stage}
                completedCount={generation.completedCount}
                totalCount={generation.totalCount}
              />
            )}

            {/* Error state */}
            {generation.stage === "error" && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 text-center">
                <p className="text-sm text-red-400">
                  {generation.errorMessage || "Variant generation failed"}
                </p>
                <button
                  onClick={handleBackToSamples}
                  className="mt-3 text-sm text-red-300 hover:text-red-200 underline"
                >
                  Go back
                </button>
              </div>
            )}

            {/* Variant grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 stagger-children">
              {generation.samples.map((sample, i) => (
                <SampleCard
                  key={sample.id}
                  sample={sample}
                  index={i}
                  maxDuration={duration}
                />
              ))}
            </div>

            {/* Actions */}
            {generation.stage === "complete" && (
              <div className="flex justify-center gap-3 animate-fade-in">
                <button
                  onClick={handleBackToSamples}
                  className="px-5 py-2.5 rounded-lg border border-zinc-700 text-sm text-zinc-300
                    hover:border-zinc-600 hover:text-zinc-200 transition-all"
                >
                  Pick another sample
                </button>
                <button
                  onClick={handleStartOver}
                  className="px-5 py-2.5 rounded-lg bg-gradient-to-r from-violet-600 to-fuchsia-600
                    text-sm font-medium text-white hover:from-violet-500 hover:to-fuchsia-500
                    transition-all shadow-lg shadow-violet-500/20"
                >
                  New prompt
                </button>
              </div>
            )}
          </div>
        )}

        {/* Footer */}
        <footer className="mt-16 text-center">
          <p className="text-xs text-zinc-600">
            Powered by{" "}
            <span className="text-zinc-500">Suno API</span>
            {" "}&middot;{" "}
            <span className="text-zinc-500">SoundForge</span>
          </p>
        </footer>
      </div>
    </div>
  );
}
