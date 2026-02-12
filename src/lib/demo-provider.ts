// Demo provider that returns sample audio for testing the UI without API keys.
// Uses royalty-free sample audio from the Web Audio API.

let demoCounter = 0;

const DEMO_TITLES = [
  "Sunset Groove",
  "Electric Dreams",
  "Midnight Jazz",
  "Ocean Waves",
  "Neon Lights",
  "Crystal Rain",
  "Urban Pulse",
  "Golden Hour",
  "Deep Forest",
  "Starlight",
  "Cosmic Drift",
  "Velvet Thunder",
];

const DEMO_STYLES = [
  "Lo-fi Chill",
  "Electronic",
  "Jazz Fusion",
  "Ambient",
  "Synthwave",
  "Acoustic",
  "Hip Hop",
  "Classical",
  "R&B",
  "Indie Pop",
];

export interface DemoSample {
  id: string;
  taskId: string;
  audioUrl: string;
  title: string;
  style: string;
  prompt: string;
  duration: number;
}

export function generateDemoSamples(
  prompt: string,
  count: number,
  duration: number
): DemoSample[] {
  const samples: DemoSample[] = [];
  for (let i = 0; i < count; i++) {
    const idx = (demoCounter + i) % DEMO_TITLES.length;
    const styleIdx = (demoCounter + i) % DEMO_STYLES.length;
    samples.push({
      id: `demo-${Date.now()}-${i}`,
      taskId: `demo-task-${Date.now()}-${i}`,
      audioUrl: "", // Will be generated client-side with Web Audio API
      title: DEMO_TITLES[idx],
      style: DEMO_STYLES[styleIdx],
      prompt,
      duration,
    });
  }
  demoCounter += count;
  return samples;
}

