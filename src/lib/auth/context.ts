import { NextResponse } from "next/server";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { getActiveHouseholdContext } from "@/lib/repositories/household";
import type { Database } from "@/types/database";
import type { HouseholdSummary } from "@/types";

export interface AuthenticatedContext {
  supabase: SupabaseClient<Database>;
  user: User;
  household: HouseholdSummary;
}

export async function requireAuthenticatedContext(): Promise<
  | { ok: true; context: AuthenticatedContext }
  | { ok: false; response: NextResponse }
> {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Sign in to continue." }, { status: 401 }),
    };
  }

  try {
    const household = await getActiveHouseholdContext(supabase, user.id);
    return {
      ok: true,
      context: { supabase, user, household },
    };
  } catch (reason) {
    const message = reason instanceof Error ? reason.message : "Could not load household context.";
    return {
      ok: false,
      response: NextResponse.json({ error: message }, { status: 500 }),
    };
  }
}

export function parsePositiveIntId(raw: string): number | null {
  if (!/^\d+$/.test(raw)) {
    return null;
  }
  const value = Number(raw);
  return Number.isSafeInteger(value) && value > 0 ? value : null;
}
