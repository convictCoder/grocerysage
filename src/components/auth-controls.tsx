"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

interface AuthControlsProps {
  initialEmail: string | null;
}

export function AuthControls({ initialEmail }: AuthControlsProps) {
  const router = useRouter();
  const [email, setEmail] = useState<string | null>(initialEmail);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setEmail(session?.user?.email ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await fetch("/auth/signout", { method: "POST" });
      setEmail(null);
      router.push("/login");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }

  if (!email) {
    return (
      <Link
        href="/login"
        className="rounded-lg bg-emerald-700 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-emerald-800"
      >
        Sign in
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <span className="hidden max-w-[180px] truncate text-xs font-medium text-slate-500 sm:inline">
        {email}
      </span>
      <button
        type="button"
        onClick={() => void handleSignOut()}
        disabled={signingOut}
        className="rounded-lg border border-emerald-200 bg-white px-3 py-1.5 text-sm font-semibold text-emerald-900 transition hover:bg-emerald-50 disabled:opacity-60"
      >
        {signingOut ? "Signing out..." : "Sign out"}
      </button>
    </div>
  );
}
