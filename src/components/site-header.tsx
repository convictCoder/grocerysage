import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { AuthControls } from "@/components/auth-controls";

const links = [
  { href: "/membership", label: "Memberships" },
  { href: "/shopping-list", label: "Shopping list" },
  { href: "/deals", label: "Deals" },
  { href: "/meal-plan", label: "Meal plan" },
  { href: "/recipes", label: "Recipes" },
];

export async function SiteHeader() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <header className="border-b border-emerald-100 bg-white/90">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-4">
        <Link href="/" className="flex items-center gap-2 text-xl font-bold tracking-tight text-emerald-950">
          <span aria-hidden="true" className="grid size-9 place-items-center rounded-xl bg-emerald-600 text-lg text-white">G</span>
          GrocerySage
        </Link>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <nav aria-label="Main navigation" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-medium text-slate-600">
            {links.map((link) => (
              <Link key={link.href} href={link.href} className="transition hover:text-emerald-700">
                {link.label}
              </Link>
            ))}
          </nav>
          <AuthControls initialEmail={user?.email ?? null} />
        </div>
      </div>
    </header>
  );
}
