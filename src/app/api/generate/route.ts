import { NextRequest, NextResponse } from "next/server";
import { sunoGenerate } from "@/lib/suno";
import { generateDemoSamples } from "@/lib/demo-provider";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const {
    prompt,
    duration,
    instrumental = false,
    style,
    model = "V4_5ALL",
    provider = "suno",
    apiKey,
  } = body;

  if (!prompt) {
    return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
  }

  // Demo mode - return fake samples immediately
  if (provider === "demo") {
    const samples = generateDemoSamples(prompt, 5, duration);
    return NextResponse.json({
      provider: "demo",
      tasks: [],
      samples,
    });
  }

  // Suno API - need 3 requests (2 songs each) to get 5+ samples
  if (provider === "suno") {
    if (!apiKey) {
      return NextResponse.json(
        { error: "API key is required for Suno provider" },
        { status: 400 }
      );
    }

    const durationHint =
      duration <= 15
        ? "Keep it short, around 10-15 seconds."
        : duration <= 20
          ? "Make it approximately 20 seconds long."
          : "Make it approximately 25-30 seconds long.";

    const fullPrompt = `${prompt}. ${durationHint}`;

    try {
      // Fire 3 parallel generation requests to get 6 songs (show 5)
      const tasks = await Promise.all(
        Array.from({ length: 3 }, () =>
          sunoGenerate(apiKey, {
            prompt: fullPrompt,
            customMode: false,
            instrumental,
            model,
            callBackUrl: "",
            ...(style ? { style } : {}),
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
      const message =
        error instanceof Error ? error.message : "Unknown error";
      return NextResponse.json({ error: message }, { status: 500 });
    }
  }

  return NextResponse.json({ error: "Unknown provider" }, { status: 400 });
}
