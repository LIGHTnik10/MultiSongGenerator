import { NextRequest, NextResponse } from "next/server";
import { sunoExtend } from "@/lib/suno";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const {
    audioId,
    model = "V4_5ALL",
    apiKey,
    prompt: extendPrompt,
    style: extendStyle,
    title: extendTitle,
  } = body;

  if (!audioId) {
    return NextResponse.json(
      { error: "audioId is required" },
      { status: 400 }
    );
  }

  if (!apiKey) {
    return NextResponse.json(
      { error: "API key is required" },
      { status: 400 }
    );
  }

  try {
    // Fire 3 parallel extend requests to get 6 variants (show 5)
    const tasks = await Promise.all(
      Array.from({ length: 3 }, () =>
        sunoExtend(apiKey, {
          audioId,
          model,
          defaultParamFlag: !!(extendPrompt && extendStyle && extendTitle),
          callBackUrl: "",
          ...(extendPrompt ? { prompt: extendPrompt } : {}),
          ...(extendStyle ? { style: extendStyle } : {}),
          ...(extendTitle ? { title: extendTitle } : {}),
        })
      )
    );

    const taskIds = tasks.map((t) => t.data.taskId);

    return NextResponse.json({
      provider: "suno",
      tasks: taskIds,
      samples: [],
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
