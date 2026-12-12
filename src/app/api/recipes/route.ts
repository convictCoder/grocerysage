import { NextResponse, type NextRequest } from "next/server";
import { filterRecipesByMeals } from "@/lib/data/suggestions";

export async function GET(request: NextRequest) {
  const requestedMeals = request.nextUrl.searchParams.get("meals");
  return NextResponse.json(filterRecipesByMeals(requestedMeals));
}
