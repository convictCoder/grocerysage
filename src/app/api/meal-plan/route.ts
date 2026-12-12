import { NextResponse } from "next/server";
import { generateMealPlan } from "@/lib/data/suggestions";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const { preferences = "" } = body ?? {};

  if (typeof preferences !== "string") {
    return NextResponse.json({ error: "Preferences must be text." }, { status: 400 });
  }

  return NextResponse.json(generateMealPlan(preferences));
}
