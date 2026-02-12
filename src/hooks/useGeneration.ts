"use client";

import { useState, useRef, useCallback } from "react";
import { GeneratedSample } from "@/lib/types";

interface UseGenerationOptions {
  provider: string;
  apiKey: string;
  maxDuration: number;
}

interface GenerationState {
  stage: "idle" | "generating" | "polling" | "complete" | "error";
  samples: GeneratedSample[];
  completedCount: number;
  totalCount: number;
  errorMessage?: string;
}

// Demo audio generation using Web Audio API
function generateDemoAudioBlob(
  duration: number,
  variant: number
): Promise<string> {
  return new Promise((resolve) => {
    const sampleRate = 44100;
    const length = sampleRate * duration;
    const offlineCtx = new OfflineAudioContext(2, length, sampleRate);

    // Create a more interesting sound per variant
    const baseFreq = 220 + variant * 50;
    const freqs = [baseFreq, baseFreq * 1.25, baseFreq * 1.5, baseFreq * 2];

    freqs.forEach((freq, i) => {
      const osc = offlineCtx.createOscillator();
      const gain = offlineCtx.createGain();
      osc.type = (["sine", "triangle", "sawtooth", "square"] as OscillatorType[])[i % 4];
      osc.frequency.setValueAtTime(freq, 0);

      // Envelope
      gain.gain.setValueAtTime(0, 0);
      gain.gain.linearRampToValueAtTime(0.08 / (i + 1), 0.1);
      gain.gain.exponentialRampToValueAtTime(0.02 / (i + 1), duration * 0.5);
      gain.gain.linearRampToValueAtTime(0.001, duration);

      // Slight frequency modulation
      osc.frequency.linearRampToValueAtTime(freq * 1.02, duration * 0.3);
      osc.frequency.linearRampToValueAtTime(freq * 0.98, duration * 0.7);
      osc.frequency.linearRampToValueAtTime(freq, duration);

      osc.connect(gain);
      gain.connect(offlineCtx.destination);
      osc.start(0);
      osc.stop(duration);
    });

    offlineCtx.startRendering().then((buffer) => {
      // Convert to WAV blob
      const wavBlob = audioBufferToWav(buffer);
      const url = URL.createObjectURL(wavBlob);
      resolve(url);
    });
  });
}

function audioBufferToWav(buffer: AudioBuffer): Blob {
  const numChannels = buffer.numberOfChannels;
  const sampleRate = buffer.sampleRate;
  const format = 1; // PCM
  const bitDepth = 16;
  const bytesPerSample = bitDepth / 8;
  const blockAlign = numChannels * bytesPerSample;
  const dataSize = buffer.length * blockAlign;
  const headerSize = 44;
  const arrayBuffer = new ArrayBuffer(headerSize + dataSize);
  const view = new DataView(arrayBuffer);

  // WAV header
  writeString(view, 0, "RIFF");
  view.setUint32(4, 36 + dataSize, true);
  writeString(view, 8, "WAVE");
  writeString(view, 12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, format, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitDepth, true);
  writeString(view, 36, "data");
  view.setUint32(40, dataSize, true);

  // Interleave samples
  const channels = [];
  for (let ch = 0; ch < numChannels; ch++) {
    channels.push(buffer.getChannelData(ch));
  }

  let offset = 44;
  for (let i = 0; i < buffer.length; i++) {
    for (let ch = 0; ch < numChannels; ch++) {
      const sample = Math.max(-1, Math.min(1, channels[ch][i]));
      view.setInt16(
        offset,
        sample < 0 ? sample * 0x8000 : sample * 0x7fff,
        true
      );
      offset += 2;
    }
  }

  return new Blob([arrayBuffer], { type: "audio/wav" });
}

function writeString(view: DataView, offset: number, string: string) {
  for (let i = 0; i < string.length; i++) {
    view.setUint8(offset + i, string.charCodeAt(i));
  }
}

const DEMO_TITLES = [
  "Sunset Groove", "Electric Dreams", "Midnight Jazz",
  "Ocean Waves", "Neon Lights", "Crystal Rain",
  "Urban Pulse", "Golden Hour", "Deep Forest", "Starlight",
];

const DEMO_STYLES = [
  "Lo-fi Chill", "Electronic", "Jazz Fusion",
  "Ambient", "Synthwave", "Acoustic",
  "Hip Hop", "Classical", "R&B", "Indie Pop",
];

export function useGeneration({ provider, apiKey, maxDuration }: UseGenerationOptions) {
  const [state, setState] = useState<GenerationState>({
    stage: "idle",
    samples: [],
    completedCount: 0,
    totalCount: 5,
  });
  const pollingRef = useRef<NodeJS.Timeout[]>([]);
  const abortRef = useRef(false);

  const stopPolling = useCallback(() => {
    pollingRef.current.forEach(clearInterval);
    pollingRef.current = [];
    abortRef.current = true;
  }, []);

  const generate = useCallback(
    async (prompt: string, instrumental: boolean) => {
      abortRef.current = false;
      stopPolling();

      setState({
        stage: "generating",
        samples: Array.from({ length: 5 }, (_, i) => ({
          id: `placeholder-${i}`,
          taskId: "",
          audioUrl: "",
          title: "",
          style: "",
          prompt,
          duration: maxDuration,
          status: "pending" as const,
          provider,
        })),
        completedCount: 0,
        totalCount: 5,
      });

      if (provider === "demo") {
        // Simulate async generation with demo audio
        setState((prev) => ({ ...prev, stage: "polling" }));

        const samples: GeneratedSample[] = [];
        for (let i = 0; i < 5; i++) {
          if (abortRef.current) return;

          // Stagger generation to show progress
          await new Promise((r) => setTimeout(r, 400 + Math.random() * 300));

          const audioUrl = await generateDemoAudioBlob(maxDuration, i);
          const sample: GeneratedSample = {
            id: `demo-${Date.now()}-${i}`,
            taskId: `demo-task-${i}`,
            audioUrl,
            title: `${DEMO_TITLES[i % DEMO_TITLES.length]} - "${prompt.slice(0, 30)}"`,
            style: DEMO_STYLES[i % DEMO_STYLES.length],
            prompt,
            duration: maxDuration,
            status: "complete",
            provider: "demo",
          };
          samples.push(sample);

          setState((prev) => ({
            ...prev,
            samples: [
              ...samples,
              ...prev.samples.slice(samples.length),
            ],
            completedCount: samples.length,
          }));
        }

        setState((prev) => ({
          ...prev,
          stage: "complete",
          samples,
          completedCount: 5,
        }));
        return;
      }

      // Suno API flow
      try {
        const res = await fetch("/api/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            prompt,
            duration: maxDuration,
            instrumental,
            provider,
            apiKey,
          }),
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Generation failed");

        const taskIds: string[] = data.tasks;
        setState((prev) => ({ ...prev, stage: "polling" }));

        // Poll each task
        const allSamples: GeneratedSample[] = [];
        let completed = 0;

        const pollTask = (taskId: string): Promise<GeneratedSample[]> => {
          return new Promise((resolve, reject) => {
            const interval = setInterval(async () => {
              if (abortRef.current) {
                clearInterval(interval);
                reject(new Error("Aborted"));
                return;
              }

              try {
                const statusRes = await fetch(
                  `/api/status?taskId=${encodeURIComponent(taskId)}&apiKey=${encodeURIComponent(apiKey)}`
                );
                const statusData = await statusRes.json();

                if (statusData.data?.status === "SUCCESS") {
                  clearInterval(interval);
                  const sunoData =
                    statusData.data?.response?.sunoData || [];
                  const samples: GeneratedSample[] = sunoData.map(
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    (s: any) => ({
                      id: s.id,
                      taskId,
                      audioUrl: s.audioUrl || s.streamAudioUrl,
                      streamAudioUrl: s.streamAudioUrl,
                      imageUrl: s.imageUrl,
                      title: s.title || "Untitled",
                      style: s.tags || "",
                      prompt: s.prompt || prompt,
                      duration: s.duration || maxDuration,
                      status: "complete" as const,
                      provider: "suno",
                    })
                  );
                  resolve(samples);
                } else if (
                  statusData.data?.status === "FAILED" ||
                  statusData.data?.errorMessage
                ) {
                  clearInterval(interval);
                  reject(
                    new Error(
                      statusData.data?.errorMessage || "Task failed"
                    )
                  );
                }
                // else still pending, keep polling
              } catch {
                // Network error - continue polling
              }
            }, 5000);

            pollingRef.current.push(interval);
          });
        };

        // Poll all tasks in parallel
        const results = await Promise.allSettled(
          taskIds.map((taskId) => pollTask(taskId))
        );

        results.forEach((result) => {
          if (result.status === "fulfilled") {
            allSamples.push(...result.value);
            completed += result.value.length;
          }
        });

        // Take first 5 samples
        const finalSamples = allSamples.slice(0, 5);

        // Pad with errors if we don't have enough
        while (finalSamples.length < 5) {
          finalSamples.push({
            id: `error-${finalSamples.length}`,
            taskId: "",
            audioUrl: "",
            title: "Generation Failed",
            style: "",
            prompt,
            duration: maxDuration,
            status: "error",
            errorMessage: "Could not generate this sample",
            provider: "suno",
          });
        }

        setState({
          stage: "complete",
          samples: finalSamples,
          completedCount: Math.min(completed, 5),
          totalCount: 5,
        });
      } catch (error) {
        if (abortRef.current) return;
        setState((prev) => ({
          ...prev,
          stage: "error",
          errorMessage:
            error instanceof Error ? error.message : "Unknown error",
        }));
      }
    },
    [provider, apiKey, maxDuration, stopPolling]
  );

  const generateVariants = useCallback(
    async (parentSample: GeneratedSample) => {
      abortRef.current = false;
      stopPolling();

      setState({
        stage: "generating",
        samples: Array.from({ length: 5 }, (_, i) => ({
          id: `variant-placeholder-${i}`,
          taskId: "",
          audioUrl: "",
          title: "",
          style: parentSample.style,
          prompt: parentSample.prompt,
          duration: maxDuration,
          status: "pending" as const,
          provider,
        })),
        completedCount: 0,
        totalCount: 5,
      });

      if (provider === "demo") {
        setState((prev) => ({ ...prev, stage: "polling" }));

        const samples: GeneratedSample[] = [];
        for (let i = 0; i < 5; i++) {
          if (abortRef.current) return;

          await new Promise((r) => setTimeout(r, 400 + Math.random() * 300));

          const audioUrl = await generateDemoAudioBlob(maxDuration, i + 5);
          const sample: GeneratedSample = {
            id: `demo-variant-${Date.now()}-${i}`,
            taskId: `demo-variant-task-${i}`,
            audioUrl,
            title: `${parentSample.title.split(" - ")[0]} v${i + 1}`,
            style: parentSample.style,
            prompt: parentSample.prompt,
            duration: maxDuration,
            status: "complete",
            provider: "demo",
          };
          samples.push(sample);

          setState((prev) => ({
            ...prev,
            samples: [...samples, ...prev.samples.slice(samples.length)],
            completedCount: samples.length,
          }));
        }

        setState((prev) => ({
          ...prev,
          stage: "complete",
          samples,
          completedCount: 5,
        }));
        return;
      }

      // Suno API extend flow
      try {
        const res = await fetch("/api/extend", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            audioId: parentSample.id,
            provider,
            apiKey,
          }),
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Extend failed");

        const taskIds: string[] = data.tasks;
        setState((prev) => ({ ...prev, stage: "polling" }));

        const allSamples: GeneratedSample[] = [];

        const pollTask = (taskId: string): Promise<GeneratedSample[]> => {
          return new Promise((resolve, reject) => {
            const interval = setInterval(async () => {
              if (abortRef.current) {
                clearInterval(interval);
                reject(new Error("Aborted"));
                return;
              }

              try {
                const statusRes = await fetch(
                  `/api/status?taskId=${encodeURIComponent(taskId)}&apiKey=${encodeURIComponent(apiKey)}`
                );
                const statusData = await statusRes.json();

                if (statusData.data?.status === "SUCCESS") {
                  clearInterval(interval);
                  const sunoData = statusData.data?.response?.sunoData || [];
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  const samples: GeneratedSample[] = sunoData.map((s: any) => ({
                    id: s.id,
                    taskId,
                    audioUrl: s.audioUrl || s.streamAudioUrl,
                    streamAudioUrl: s.streamAudioUrl,
                    imageUrl: s.imageUrl,
                    title: s.title || parentSample.title,
                    style: s.tags || parentSample.style,
                    prompt: s.prompt || parentSample.prompt,
                    duration: s.duration || maxDuration,
                    status: "complete" as const,
                    provider: "suno",
                  }));
                  resolve(samples);
                } else if (
                  statusData.data?.status === "FAILED" ||
                  statusData.data?.errorMessage
                ) {
                  clearInterval(interval);
                  reject(new Error(statusData.data?.errorMessage || "Task failed"));
                }
              } catch {
                // continue polling
              }
            }, 5000);

            pollingRef.current.push(interval);
          });
        };

        const results = await Promise.allSettled(
          taskIds.map((taskId) => pollTask(taskId))
        );

        results.forEach((result) => {
          if (result.status === "fulfilled") {
            allSamples.push(...result.value);
          }
        });

        const finalSamples = allSamples.slice(0, 5);
        while (finalSamples.length < 5) {
          finalSamples.push({
            id: `error-${finalSamples.length}`,
            taskId: "",
            audioUrl: "",
            title: "Variant Failed",
            style: parentSample.style,
            prompt: parentSample.prompt,
            duration: maxDuration,
            status: "error",
            errorMessage: "Could not generate this variant",
            provider: "suno",
          });
        }

        setState({
          stage: "complete",
          samples: finalSamples,
          completedCount: Math.min(allSamples.length, 5),
          totalCount: 5,
        });
      } catch (error) {
        if (abortRef.current) return;
        setState((prev) => ({
          ...prev,
          stage: "error",
          errorMessage: error instanceof Error ? error.message : "Unknown error",
        }));
      }
    },
    [provider, apiKey, maxDuration, stopPolling]
  );

  const restoreSamples = useCallback((samples: GeneratedSample[]) => {
    stopPolling();
    setState({
      stage: "complete",
      samples,
      completedCount: samples.length,
      totalCount: 5,
    });
  }, [stopPolling]);

  const reset = useCallback(() => {
    stopPolling();
    setState({
      stage: "idle",
      samples: [],
      completedCount: 0,
      totalCount: 5,
    });
  }, [stopPolling]);

  return {
    ...state,
    generate,
    generateVariants,
    restoreSamples,
    reset,
    stopPolling,
  };
}
