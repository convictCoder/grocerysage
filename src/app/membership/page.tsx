"use client";

import { FormEvent, Suspense, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Notice } from "@/components/notice";
import { PageHeading } from "@/components/page-heading";
import { api } from "@/lib/api";
import {
  getCategoryLabel,
  getMembershipExpirationStatus,
  getStorePreset,
  MEMBERSHIP_CATEGORIES,
  STORE_PRESETS,
} from "@/lib/data/memberships";
import type { Membership, MembershipCategory } from "@/types";

type CategoryFilter = "all" | MembershipCategory;

function MembershipManager() {
  const searchParams = useSearchParams();
  const requestedStore = searchParams.get("store");

  const [memberships, setMemberships] = useState<Membership[]>([]);
  const [activeFilter, setActiveFilter] = useState<CategoryFilter>("all");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [storeName, setStoreName] = useState<string>(STORE_PRESETS[0].name);
  const [category, setCategory] = useState<MembershipCategory>(STORE_PRESETS[0].defaultCategory);
  const [tier, setTier] = useState("");
  const [memberName, setMemberName] = useState("");
  const [membershipNumber, setMembershipNumber] = useState("");
  const [expirationDate, setExpirationDate] = useState("");
  const [notes, setNotes] = useState("");

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadMemberships = useCallback(async () => {
    try {
      setMemberships(await api.memberships());
      setError("");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not load memberships.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadMemberships();
  }, [loadMemberships]);

  // Pre-select a store if navigated from Deals ("Add Costco membership")
  useEffect(() => {
    if (!requestedStore || editingId) return;
    const preset = getStorePreset(requestedStore);
    if (preset) {
      setStoreName(preset.name);
      setCategory(preset.defaultCategory);
    }
  }, [requestedStore, editingId]);

  const currentPreset = useMemo(() => getStorePreset(storeName), [storeName]);

  const categoryCounts = useMemo(() => {
    const counts: Record<CategoryFilter, number> = {
      all: memberships.length,
      warehouse_club: 0,
      grocery_loyalty: 0,
      delivery_plan: 0,
      other: 0,
    };
    for (const item of memberships) {
      counts[item.category] = (counts[item.category] ?? 0) + 1;
    }
    return counts;
  }, [memberships]);

  const filteredMemberships = useMemo(() => {
    if (activeFilter === "all") return memberships;
    return memberships.filter((item) => item.category === activeFilter);
  }, [memberships, activeFilter]);

  function resetForm() {
    setEditingId(null);
    setStoreName(STORE_PRESETS[0].name);
    setCategory(STORE_PRESETS[0].defaultCategory);
    setTier("");
    setMemberName("");
    setMembershipNumber("");
    setExpirationDate("");
    setNotes("");
  }

  function handleStoreChange(nextStore: string) {
    setStoreName(nextStore);
    const preset = getStorePreset(nextStore);
    if (preset) {
      setCategory(preset.defaultCategory);
      if (tier && !preset.tierSuggestions.includes(tier)) {
        setTier("");
      }
    }
  }

  function startEditing(membership: Membership) {
    setEditingId(membership.id);
    setStoreName(membership.storeName);
    setCategory(membership.category);
    setTier(membership.tier ?? "");
    setMemberName(membership.memberName);
    setMembershipNumber(membership.membershipNumber);
    setExpirationDate(membership.expirationDate ?? "");
    setNotes(membership.notes ?? "");
    setError("");
    setNotice("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");

    const payload = {
      storeName,
      category,
      tier,
      memberName,
      membershipNumber,
      expirationDate,
      notes,
    };

    try {
      if (editingId) {
        await api.updateMembership(editingId, payload);
        setNotice(`Updated ${storeName} membership.`);
      } else {
        await api.addMembership(payload);
        setNotice(`Saved ${storeName} membership. Matching club deals are now unlocked.`);
      }
      resetForm();
      await loadMemberships();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not save membership.");
    } finally {
      setSaving(false);
    }
  }

  async function removeMembership(id: string) {
    setError("");
    setNotice("");
    try {
      await api.removeMembership(id);
      if (editingId === id) {
        resetForm();
      }
      await loadMemberships();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not remove membership.");
    }
  }

  async function copyMemberNumber(membership: Membership) {
    try {
      await navigator.clipboard.writeText(membership.membershipNumber);
      setCopiedId(membership.id);
      setTimeout(() => {
        setCopiedId((current) => (current === membership.id ? null : current));
      }, 2000);
    } catch {
      setError("Could not copy membership number to clipboard.");
    }
  }

  const activeCount = memberships.filter(
    (item) => getMembershipExpirationStatus(item.expirationDate) !== "expired",
  ).length;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <PageHeading
          title="Store & club memberships"
          description="Keep warehouse club cards, grocery loyalty accounts, and delivery plans together—and unlock member-only deals automatically."
        />
        <Link
          href="/deals"
          className="mb-8 inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-white px-4 py-2.5 text-sm font-semibold text-emerald-800 shadow-sm transition hover:bg-emerald-50"
        >
          See unlocked deals →
        </Link>
      </div>

      {error && (
        <div className="mb-5">
          <Notice>{error}</Notice>
        </div>
      )}
      {notice && (
        <div className="mb-5">
          <Notice kind="success">{notice}</Notice>
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <form
          onSubmit={handleSubmit}
          className="h-fit rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm"
        >
          <div className="mb-5 flex items-center justify-between gap-2">
            <h2 className="text-lg font-bold">
              {editingId ? "Edit membership" : "Add a membership"}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs font-semibold text-slate-500 hover:text-slate-800"
              >
                Cancel edit
              </button>
            )}
          </div>

          <div className="space-y-4">
            <label className="block text-sm font-medium text-slate-700">
              Store or club
              <select
                name="storeName"
                value={storeName}
                onChange={(event) => handleStoreChange(event.target.value)}
                required
                className="form-field mt-1.5"
              >
                {STORE_PRESETS.map((preset) => (
                  <option key={preset.name} value={preset.name}>
                    {preset.name}
                  </option>
                ))}
                {!STORE_PRESETS.some((preset) => preset.name === storeName) && (
                  <option value={storeName}>{storeName}</option>
                )}
              </select>
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-medium text-slate-700">
                Category
                <select
                  name="category"
                  value={category}
                  onChange={(event) => setCategory(event.target.value as MembershipCategory)}
                  required
                  className="form-field mt-1.5"
                >
                  {MEMBERSHIP_CATEGORIES.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-sm font-medium text-slate-700">
                Tier <span className="font-normal text-slate-400">(optional)</span>
                <input
                  name="tier"
                  list="tier-suggestions"
                  value={tier}
                  onChange={(event) => setTier(event.target.value)}
                  maxLength={80}
                  className="form-field mt-1.5"
                  placeholder={currentPreset?.tierSuggestions[0] ?? "e.g. Executive, Plus"}
                />
                <datalist id="tier-suggestions">
                  {(currentPreset?.tierSuggestions ?? []).map((suggestion) => (
                    <option key={suggestion} value={suggestion} />
                  ))}
                </datalist>
              </label>
            </div>

            <label className="block text-sm font-medium text-slate-700">
              Member name
              <input
                name="memberName"
                value={memberName}
                onChange={(event) => setMemberName(event.target.value)}
                required
                maxLength={100}
                className="form-field mt-1.5"
                placeholder="Name on membership"
              />
            </label>

            <label className="block text-sm font-medium text-slate-700">
              Membership number
              <input
                name="membershipNumber"
                value={membershipNumber}
                onChange={(event) => setMembershipNumber(event.target.value)}
                required
                maxLength={100}
                className="form-field mt-1.5"
                placeholder="Enter your member ID"
              />
            </label>

            <label className="block text-sm font-medium text-slate-700">
              Expiration date <span className="font-normal text-slate-400">(optional)</span>
              <input
                name="expirationDate"
                type="date"
                value={expirationDate}
                onChange={(event) => setExpirationDate(event.target.value)}
                className="form-field mt-1.5"
              />
            </label>

            <label className="block text-sm font-medium text-slate-700">
              Notes <span className="font-normal text-slate-400">(optional)</span>
              <textarea
                name="notes"
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                maxLength={500}
                rows={2}
                className="form-field mt-1.5"
                placeholder="Renewal reminder, shared card holder, or perks..."
              />
            </label>
          </div>

          <button
            disabled={saving}
            className="mt-5 w-full rounded-xl bg-emerald-700 px-4 py-3 font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-60"
          >
            {saving
              ? "Saving..."
              : editingId
                ? "Save changes"
                : "Save membership"}
          </button>
        </form>

        <section>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold">
              Your memberships{" "}
              <span className="text-sm font-normal text-slate-500">
                ({memberships.length} total · {activeCount} active)
              </span>
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Filter memberships by category"
            className="mb-5 flex flex-wrap gap-2"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeFilter === "all"}
              onClick={() => setActiveFilter("all")}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                activeFilter === "all"
                  ? "bg-emerald-800 text-white"
                  : "border border-emerald-100 bg-white text-slate-600 hover:bg-emerald-50"
              }`}
            >
              All ({categoryCounts.all})
            </button>
            {MEMBERSHIP_CATEGORIES.map((item) => (
              <button
                key={item.value}
                type="button"
                role="tab"
                aria-selected={activeFilter === item.value}
                onClick={() => setActiveFilter(item.value)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  activeFilter === item.value
                    ? "bg-emerald-800 text-white"
                    : "border border-emerald-100 bg-white text-slate-600 hover:bg-emerald-50"
                }`}
              >
                {item.shortLabel} ({categoryCounts[item.value]})
              </button>
            ))}
          </div>

          {loading ? (
            <p className="text-slate-500">Loading memberships...</p>
          ) : filteredMemberships.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-emerald-200 bg-white p-8 text-center text-slate-500">
              {memberships.length === 0
                ? "Your saved memberships will show up here. Add Costco, Sam's Club, Kroger, or Walmart+ to unlock club deals."
                : "No memberships in this category yet."}
            </div>
          ) : (
            <ul className="space-y-3">
              {filteredMemberships.map((membership) => {
                const status = getMembershipExpirationStatus(membership.expirationDate);
                return (
                  <li
                    key={membership.id}
                    className={`rounded-2xl border bg-white p-5 shadow-sm transition ${
                      editingId === membership.id
                        ? "border-emerald-500 ring-2 ring-emerald-100"
                        : "border-emerald-100"
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-bold text-slate-900">{membership.storeName}</p>
                          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                            {getCategoryLabel(membership.category)}
                          </span>
                          {membership.tier && (
                            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                              {membership.tier}
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-sm text-slate-600">{membership.memberName}</p>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        {membership.expirationDate && status === "expired" && (
                          <span className="rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700">
                            Expired {new Date(`${membership.expirationDate}T00:00:00`).toLocaleDateString()}
                          </span>
                        )}
                        {membership.expirationDate && status === "expiring_soon" && (
                          <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
                            Renews {new Date(`${membership.expirationDate}T00:00:00`).toLocaleDateString()}
                          </span>
                        )}
                        {membership.expirationDate && status === "active" && (
                          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">
                            Valid thru {new Date(`${membership.expirationDate}T00:00:00`).toLocaleDateString()}
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => startEditing(membership)}
                          className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-emerald-50 hover:text-emerald-800"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => void removeMembership(membership.id)}
                          className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:bg-rose-50 hover:text-rose-700"
                          aria-label={`Remove ${membership.storeName} membership`}
                        >
                          Remove
                        </button>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-3.5 py-2.5">
                      <span className="font-mono text-sm text-slate-700">
                        Member # {membership.membershipNumber}
                      </span>
                      <button
                        type="button"
                        onClick={() => void copyMemberNumber(membership)}
                        className="rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-emerald-800 shadow-xs ring-1 ring-slate-200 transition hover:bg-emerald-50"
                      >
                        {copiedId === membership.id ? "Copied!" : "Copy ID"}
                      </button>
                    </div>

                    {membership.notes && (
                      <p className="mt-2.5 text-sm text-slate-500">{membership.notes}</p>
                    )}

                    {status !== "expired" && (
                      <p className="mt-2.5 text-xs font-medium text-emerald-700">
                        Active — automatically unlocks matching {membership.storeName} deals
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

export default function MembershipPage() {
  return (
    <Suspense fallback={<p className="text-slate-500">Loading memberships...</p>}>
      <MembershipManager />
    </Suspense>
  );
}
