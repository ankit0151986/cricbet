"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";

interface MatchDetail {
  id: string;
  title: string;
  status: string;
  categories: {
    id: string;
    question: string;
    status: string;
    totalPool: number;
    options: {
      id: string;
      label: string;
      isWinner: boolean;
      totalPool: number;
      betCount: number;
    }[];
  }[];
}

export default function SettleMatchPage() {
  const { data: session, status: authStatus } = useSession();
  const params = useParams();
  const router = useRouter();
  const [match, setMatch] = useState<MatchDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [settling, setSettling] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const fetchMatch = useCallback(() => {
    fetch(`/api/matches/${params.id}`)
      .then((r) => {
        if (!r.ok) throw new Error("Failed to load match");
        return r.json();
      })
      .then(setMatch)
      .catch(() => setMessage("Error loading match details"))
      .finally(() => setLoading(false));
  }, [params.id]);

  useEffect(() => {
    if (authStatus === "unauthenticated") {
      router.push("/login");
      return;
    }
    if (authStatus === "authenticated") {
      if (session?.user?.role !== "ADMIN") {
        router.push("/");
        return;
      }
      fetchMatch();
    }
  }, [authStatus, session, params.id, fetchMatch, router]);

  const settle = async (categoryId: string, winnerOptionId: string) => {
    setSettling(categoryId);
    setMessage(null);

    const res = await fetch("/api/admin/settle", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ categoryId, winnerOptionId }),
    });

    const data = await res.json();
    if (res.ok) {
      setMessage(
        `Settled! Pool: ${data.totalPool}, Winners: ${data.winnersCount}, Winner pool: ${data.winnerPool}`
      );
      fetchMatch();
    } else {
      setMessage(`Error: ${data.error}`);
    }
    setSettling(null);
  };

  const cancelCat = async (categoryId: string) => {
    if (!confirm("Cancel this category? All bets will be refunded.")) return;
    setSettling(categoryId);
    setMessage(null);

    const res = await fetch("/api/admin/settle", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ categoryId, action: "cancel" }),
    });

    const data = await res.json();
    setMessage(data.message || data.error);
    fetchMatch();
    setSettling(null);
  };

  if (authStatus === "loading" || loading) {
    return <div className="py-12 text-center text-zinc-500">Loading...</div>;
  }

  if (!match) {
    return <div className="py-12 text-center text-zinc-500">Match not found</div>;
  }

  const unsettledCategories = match.categories.filter(
    (c) => c.status !== "SETTLED" && c.status !== "CANCELLED"
  );
  const settledCategories = match.categories.filter(
    (c) => c.status === "SETTLED" || c.status === "CANCELLED"
  );

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-2 text-2xl font-bold">Settle: {match.title}</h1>
      <p className="mb-6 text-zinc-500">Click on the winning option to settle each category.</p>

      {message && (
        <div className="mb-4 rounded-lg bg-blue-50 p-3 text-sm text-blue-700 dark:bg-blue-900/20 dark:text-blue-300">
          {message}
        </div>
      )}

      {unsettledCategories.length > 0 ? (
        <div className="space-y-6">
          {unsettledCategories.map((cat) => (
            <div
              key={cat.id}
              className="rounded-xl border border-zinc-200 p-5 dark:border-zinc-800"
            >
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-lg font-semibold">{cat.question}</h2>
                <div className="flex items-center gap-3">
                  <span className="text-sm text-zinc-500">
                    Pool: {cat.totalPool.toLocaleString()}
                  </span>
                  <button
                    onClick={() => cancelCat(cat.id)}
                    className="text-xs text-red-500 hover:text-red-600"
                  >
                    Cancel & Refund
                  </button>
                </div>
              </div>
              <div className="space-y-2">
                {cat.options.map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => settle(cat.id, opt.id)}
                    disabled={settling === cat.id}
                    className="flex w-full items-center justify-between rounded-lg border border-zinc-200 p-3 text-left transition hover:border-emerald-400 hover:bg-emerald-50 disabled:opacity-50 dark:border-zinc-700 dark:hover:border-emerald-600 dark:hover:bg-emerald-900/20"
                  >
                    <span className="font-medium">{opt.label}</span>
                    <span className="text-sm text-zinc-500">
                      {opt.totalPool.toLocaleString()} credits &middot; {opt.betCount} bets
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-zinc-200 p-8 text-center dark:border-zinc-800">
          <p className="text-zinc-500">All categories have been settled!</p>
          <button
            onClick={() => router.push("/admin")}
            className="mt-3 text-emerald-600 hover:underline"
          >
            Back to Admin
          </button>
        </div>
      )}

      {settledCategories.length > 0 && (
        <div className="mt-8">
          <h2 className="mb-3 text-lg font-semibold text-zinc-500">Settled</h2>
          {settledCategories.map((cat) => (
            <div
              key={cat.id}
              className="mb-2 rounded-lg border border-zinc-100 p-4 dark:border-zinc-800"
            >
              <p className="text-sm text-zinc-500">{cat.question}</p>
              <p className="text-xs text-zinc-400">
                {cat.status} &middot; Pool: {cat.totalPool.toLocaleString()}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
