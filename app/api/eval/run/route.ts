import { NextResponse } from "next/server";
import { runEvaluationSuite } from "@/lib/eval/suite";

export const maxDuration = 120;

export async function POST() {
  try {
    const result = await runEvaluationSuite();
    return NextResponse.json(result);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Evaluation failed.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
