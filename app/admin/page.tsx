"use client";

import { useState } from "react";
import { siteConfig } from "@/lib/siteConfig";

type DateResponse = {
  id: string;
  dateType: string;
  cuisine: string;
  dessert: string;
  date: string;
  time?: string;
  note?: string;
  submittedAt: string;
};

function labelFor(stepId: string, value?: string) {
  const step = siteConfig.quizSteps.find((s) => s.id === stepId);
  return step?.options.find((o) => o.value === value)?.label ?? value ?? "-";
}

export default function AdminPage() {
  const [key, setKey] = useState("");
  const [items, setItems] = useState<DateResponse[] | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/responses", {
        headers: { "x-admin-key": key },
      });
      if (!res.ok) {
        throw new Error(
          res.status === 401 ? "Wrong passphrase." : "Failed to load responses."
        );
      }
      const body = await res.json();
      setItems(body.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-950 text-white px-4 py-10">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold mb-1">Responses</h1>
        <p className="text-sm text-gray-400 mb-6">
          Enter the ADMIN_SECRET you set as an environment variable to view submissions.
        </p>

        <div className="flex gap-2 mb-6">
          <input
            type="password"
            value={key}
            onChange={(e) => setKey(e.target.value)}
            placeholder="Passphrase"
            className="flex-1 rounded-lg px-4 py-2 text-gray-900 focus:outline-none"
          />
          <button
            onClick={load}
            disabled={loading || !key}
            className="rounded-lg bg-grape px-4 py-2 font-semibold disabled:opacity-40"
          >
            {loading ? "Loading..." : "View"}
          </button>
        </div>

        {error && <p className="text-red-400 text-sm mb-4">{error}</p>}

        {items && items.length === 0 && (
          <p className="text-gray-400">No responses yet.</p>
        )}

        {items && items.length > 0 && (
          <ul className="space-y-4">
            {items.map((item) => (
              <li
                key={item.id}
                className="rounded-xl border border-gray-800 bg-gray-900 p-4"
              >
                <div className="text-xs text-gray-500 mb-2">
                  Submitted {new Date(item.submittedAt).toLocaleString()}
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <span className="text-gray-400">Date type</span>
                  <span>{labelFor("dateType", item.dateType)}</span>
                  <span className="text-gray-400">Cuisine</span>
                  <span>{labelFor("cuisine", item.cuisine)}</span>
                  <span className="text-gray-400">Dessert</span>
                  <span>{labelFor("dessert", item.dessert)}</span>
                  <span className="text-gray-400">When</span>
                  <span>
                    {item.date} {item.time ? `at ${item.time}` : ""}
                  </span>
                  {item.note && (
                    <>
                      <span className="text-gray-400">Note</span>
                      <span>{item.note}</span>
                    </>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
