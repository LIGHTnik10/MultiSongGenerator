const SUNO_API_BASE = "https://api.sunoapi.org/api/v1";

interface SunoGenerateParams {
  prompt: string;
  customMode: boolean;
  instrumental: boolean;
  model: string;
  style?: string;
  title?: string;
  callBackUrl?: string;
}

interface SunoExtendParams {
  audioId: string;
  model: string;
  defaultParamFlag: boolean;
  prompt?: string;
  style?: string;
  title?: string;
  continueAt?: number;
}

interface SunoGenerateResponse {
  code: number;
  msg: string;
  data: {
    taskId: string;
  };
}

interface SunoRecordInfoResponse {
  code: number;
  msg: string;
  data: {
    taskId: string;
    status: string;
    type: string;
    errorCode?: string;
    errorMessage?: string;
    response?: {
      taskId: string;
      sunoData: Array<{
        id: string;
        audioUrl: string;
        streamAudioUrl: string;
        imageUrl: string;
        prompt: string;
        modelName: string;
        title: string;
        tags: string;
        createTime: string;
        duration: number;
      }>;
    };
  };
}

export async function sunoGenerate(
  apiKey: string,
  params: SunoGenerateParams
): Promise<SunoGenerateResponse> {
  const res = await fetch(`${SUNO_API_BASE}/generate`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(params),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Suno API error (${res.status}): ${text}`);
  }

  return res.json();
}

export async function sunoExtend(
  apiKey: string,
  params: SunoExtendParams
): Promise<SunoGenerateResponse> {
  const res = await fetch(`${SUNO_API_BASE}/generate/extend`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(params),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Suno extend error (${res.status}): ${text}`);
  }

  return res.json();
}

export async function sunoGetStatus(
  apiKey: string,
  taskId: string
): Promise<SunoRecordInfoResponse> {
  const res = await fetch(
    `${SUNO_API_BASE}/generate/record-info?taskId=${encodeURIComponent(taskId)}`,
    {
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
    }
  );

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Suno status error (${res.status}): ${text}`);
  }

  return res.json();
}
