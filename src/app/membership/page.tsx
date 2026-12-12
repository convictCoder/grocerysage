"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { Notice } from "@/components/notice";
import { PageHeading } from "@/components/page-heading";
import { api } from "@/lib/api";
import type { Membership } from "@/types";

const stores = ["Walmart", "Target", "Kroger", "Costco", "Aldi", "Sam's Club", "Other"];

export default function MembershipPage() {
  const [memberships, setMemberships] = useState<Membership[]>([]);
  const [error, setError] = useState("");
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

  useEffect(() => { void loadMemberships(); }, [loadMemberships]);

  async function addMembership(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setSaving(true);
    setError("");
    const form = new FormData(formElement);
    try {
      await api.addMembership({
        storeName: String(form.get("storeName")),
        memberName: String(form.get("memberName")),
        membershipNumber: String(form.get("membershipNumber")),
        expirationDate: String(form.get("expirationDate") || ""),
        notes: String(form.get("notes") || ""),
      });
      formElement.reset();
      await loadMemberships();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not save membership.");
    } finally {
      setSaving(false);
    }
  }

  async function removeMembership(id: string) {
    try {
      await api.removeMembership(id);
      await loadMemberships();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not remove membership.");
    }
  }

  return (
    <div>
      <PageHeading title="Store memberships" description="Keep your grocery and warehouse club details together for your household." />
      {error && <div className="mb-5"><Notice>{error}</Notice></div>}
      <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <form onSubmit={addMembership} className="h-fit rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-lg font-bold">Add a membership</h2>
          <div className="space-y-4">
            <label className="block text-sm font-medium text-slate-700">Store
              <select name="storeName" required className="form-field mt-1.5">
                {stores.map((store) => <option key={store}>{store}</option>)}
              </select>
            </label>
            <label className="block text-sm font-medium text-slate-700">Member name
              <input name="memberName" required maxLength={100} className="form-field mt-1.5" placeholder="Name on membership" />
            </label>
            <label className="block text-sm font-medium text-slate-700">Membership number
              <input name="membershipNumber" required maxLength={100} className="form-field mt-1.5" placeholder="Enter your member ID" />
            </label>
            <label className="block text-sm font-medium text-slate-700">Expiration date <span className="font-normal text-slate-400">(optional)</span>
              <input name="expirationDate" type="date" className="form-field mt-1.5" />
            </label>
            <label className="block text-sm font-medium text-slate-700">Notes <span className="font-normal text-slate-400">(optional)</span>
              <textarea name="notes" maxLength={500} rows={2} className="form-field mt-1.5" placeholder="Anything useful to remember?" />
            </label>
          </div>
          <button disabled={saving} className="mt-5 w-full rounded-xl bg-emerald-700 px-4 py-3 font-semibold text-white hover:bg-emerald-800 disabled:opacity-60">{saving ? "Saving..." : "Save membership"}</button>
        </form>
        <section>
          <h2 className="mb-4 text-lg font-bold">Your memberships <span className="text-sm font-normal text-slate-500">({memberships.length})</span></h2>
          {loading ? <p className="text-slate-500">Loading memberships...</p> : memberships.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-emerald-200 bg-white p-8 text-center text-slate-500">Your saved memberships will show up here.</div>
          ) : (
            <ul className="space-y-3">
              {memberships.map((membership) => (
                <li key={membership.id} className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-bold">{membership.storeName}</p>
                      <p className="mt-1 text-sm text-slate-600">{membership.memberName}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {membership.expirationDate && (
                        <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800">
                          Expires {new Date(`${membership.expirationDate}T00:00:00`).toLocaleDateString()}
                        </span>
                      )}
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
                  <p className="mt-3 text-sm text-slate-500">Member # {membership.membershipNumber}</p>
                  {membership.notes && <p className="mt-2 text-sm text-slate-500">{membership.notes}</p>}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
