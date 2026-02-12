export interface GeneratedSample {
  id: string;
  taskId: string;
  audioUrl: string;
  streamAudioUrl?: string;
  imageUrl?: string;
  title: string;
  style: string;
  prompt: string;
  duration: number;
  status: "pending" | "generating" | "streaming" | "complete" | "error";
  errorMessage?: string;
  provider: string;
}

export interface GenerationRequest {
  prompt: string;
  duration: number;
  instrumental: boolean;
  style?: string;
  model?: string;
  provider?: string;
}

export interface ExtendRequest {
  audioId: string;
  provider?: string;
  model?: string;
  prompt?: string;
  style?: string;
  title?: string;
}

export interface GenerationTask {
  taskId: string;
  status: "pending" | "processing" | "complete" | "error";
  samples: GeneratedSample[];
  errorMessage?: string;
}

export interface ApiProvider {
  name: string;
  displayName: string;
  description: string;
  requiresKey: boolean;
}

export const API_PROVIDERS: ApiProvider[] = [
  {
    name: "suno",
    displayName: "Suno API",
    description: "High-quality AI music generation via SunoAPI.org",
    requiresKey: true,
  },
  {
    name: "demo",
    displayName: "Demo Mode",
    description: "Try the interface with sample audio (no API key needed)",
    requiresKey: false,
  },
];
