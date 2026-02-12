import { NextRequest, NextResponse } from "next/server";
import { sunoGetStatus } from "@/lib/suno";

export async function GET(req: NextRequest) {
  const taskId = req.nextUrl.searchParams.get("taskId");
  const apiKey = req.nextUrl.searchParams.get("apiKey");

  if (!taskId || !apiKey) {
    return NextResponse.json(
      { error: "taskId and apiKey are required" },
      { status: 400 }
    );
  }

  try {
    const result = await sunoGetStatus(apiKey, taskId);
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
