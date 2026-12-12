"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { Notice } from "@/components/notice";
import { PageHeading } from "@/components/page-heading";
import { api } from "@/lib/api";
import { createClient } from "@/lib/supabase/client";
import type { ShoppingItem } from "@/types";

const suggestions = ["Milk", "Eggs", "Bananas", "Bread", "Avocado", "Chicken", "Rice", "Spinach"];
const stores = ["Any store", "Walmart", "Target", "Kroger", "Costco"];

export default function ShoppingListPage() {
  const [items, setItems] = useState<ShoppingItem[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const loadItems = useCallback(async () => {
    try {
      setItems(await api.shoppingList());
      setError("");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not load your list.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadItems();

    const supabase = createClient();
    const channel = supabase
      .channel("shopping-list-updates")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "shopping_list_items" },
        () => {
          void loadItems();
        },
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [loadItems]);

  async function addItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const element = event.currentTarget;
    const form = new FormData(element);
    try {
      await api.addShoppingItem({
        name: String(form.get("name")),
        quantity: Number(form.get("quantity") || 1),
        store: String(form.get("store") || ""),
      });
      element.reset();
      await loadItems();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not add this item.");
    }
  }

  async function toggle(item: ShoppingItem) {
    try {
      await api.updateShoppingItem(item.id, { checked: !item.checked });
      await loadItems();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not update this item.");
    }
  }

  async function remove(id: string) {
    try {
      await api.removeShoppingItem(id);
      await loadItems();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not remove this item.");
    }
  }

  return (
    <div>
      <PageHeading title="Your shopping list" description="Add the things you need and choose a preferred store. Updates sync live across your household." />
      {error && <div className="mb-5"><Notice>{error}</Notice></div>}
      <section className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm sm:p-7">
        <form onSubmit={addItem} className="grid gap-3 sm:grid-cols-[1fr_100px_160px_auto]">
          <label className="sr-only" htmlFor="item-name">Item name</label>
          <input id="item-name" name="name" list="item-suggestions" required maxLength={100} placeholder="What do you need?" className="form-field" />
          <datalist id="item-suggestions">{suggestions.map((item) => <option key={item} value={item} />)}</datalist>
          <label className="sr-only" htmlFor="item-quantity">Quantity</label>
          <input id="item-quantity" name="quantity" type="number" min="1" max="99" defaultValue="1" className="form-field" />
          <label className="sr-only" htmlFor="item-store">Store</label>
          <select id="item-store" name="store" className="form-field">{stores.map((store) => <option key={store} value={store === "Any store" ? "" : store}>{store}</option>)}</select>
          <button className="rounded-xl bg-emerald-700 px-5 py-3 font-semibold text-white hover:bg-emerald-800">Add item</button>
        </form>
        <div className="mt-7 border-t border-slate-100 pt-5">
          {loading ? <p className="py-8 text-center text-slate-500">Loading your list...</p> : items.length === 0 ? (
            <p className="py-8 text-center text-slate-500">Your list is empty. Add something above to get started.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {items.map((item) => (
                <li key={item.id} className="flex items-center gap-3 py-4">
                  <input type="checkbox" checked={item.checked} onChange={() => void toggle(item)} aria-label={`Mark ${item.name} ${item.checked ? "needed" : "done"}`} className="size-5 accent-emerald-700" />
                  <span className={`flex-1 font-medium ${item.checked ? "text-slate-400 line-through" : "text-slate-800"}`}>{item.name}</span>
                  <span className="text-sm text-slate-500">× {item.quantity}{item.store ? ` · ${item.store}` : ""}</span>
                  <button onClick={() => void remove(item.id)} className="rounded-lg px-3 py-2 text-sm text-slate-500 hover:bg-rose-50 hover:text-rose-700" aria-label={`Remove ${item.name}`}>Remove</button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
