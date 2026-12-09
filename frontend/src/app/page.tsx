import Link from "next/link";

const features = [
  { number: "01", title: "Keep memberships handy", description: "Save your store cards and membership details in one easy-to-find place." },
  { number: "02", title: "Plan your next shop", description: "Build a simple list, then find sample deals matched to the items you need." },
  { number: "03", title: "Make dinner easier", description: "Get a fresh weekly dinner plan and recipes to bring it to life." },
];

export default function HomePage() {
  return (
    <div>
      <section className="relative overflow-hidden rounded-[2rem] bg-emerald-950 px-7 py-14 text-white sm:px-14 sm:py-20">
        <div aria-hidden="true" className="absolute -right-16 -top-24 size-80 rounded-full border-[40px] border-emerald-800/50" />
        <div className="relative max-w-2xl">
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-emerald-300">A little wiser at the grocery store</p>
          <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-6xl">Good food. Better plans. Less guesswork.</h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-emerald-100">Bring your memberships, shopping list, deals, and dinner ideas together in one calm corner of your week.</p>
          <Link href="/membership" className="mt-9 inline-flex rounded-xl bg-lime-300 px-6 py-3.5 font-bold text-emerald-950 transition hover:bg-lime-200">
            Start Adding Memberships
          </Link>
        </div>
      </section>
      <section className="grid gap-5 py-12 sm:grid-cols-3 sm:py-16">
        {features.map((feature) => (
          <article key={feature.number} className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
            <span className="text-sm font-bold text-emerald-600">{feature.number}</span>
            <h2 className="mt-4 text-lg font-bold text-slate-900">{feature.title}</h2>
            <p className="mt-2 leading-7 text-slate-600">{feature.description}</p>
          </article>
        ))}
      </section>
      <div className="flex flex-wrap gap-3">
        <Link href="/shopping-list" className="rounded-xl border border-emerald-200 bg-white px-5 py-3 text-sm font-semibold text-emerald-800 hover:bg-emerald-50">Build a shopping list</Link>
        <Link href="/meal-plan" className="rounded-xl border border-emerald-200 bg-white px-5 py-3 text-sm font-semibold text-emerald-800 hover:bg-emerald-50">Plan this week&apos;s meals</Link>
      </div>
    </div>
  );
}
