"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";

interface MatchDetail {
  id: string;
  title: string;
  description: string | null;
  startTime: string;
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

export default function MatchDetailPage() {
  const { data: session, status: authStatus, update: updateSession } = useSession();
  const params = useParams();
  const router = useRouter();
  const [match, setMatch] = useState<MatchDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [betAmounts, setBetAmounts] = useState<Record<string, string>>({});
  const [betting, setBetting] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const fetchMatch = useCallback(() => {
    fetch(`/api/matches/${params.id}`)
      .then((r) => {
        if (!r.ok) throw new Error("Failed to load match");
        return r.json();
      })
      .then(setMatch)
      .catch((err) => setFetchError(err.message))
      .finally(() => setLoading(false));
  }, [params.id]);

  useEffect(() => {
    if (authStatus === "unauthenticated") {
      router.push("/login");
      return;
    }
    if (authStatus === "authenticated") fetchMatch();
  }, [authStatus, params.id, fetchMatch, router]);

  const placeBet = async (optionId: string) => {
    const amount = parseInt(betAmounts[optionId] || "0");
    if (amount <= 0) {
      setError("Enter a valid amount");
      return;
    }

    setBetting(optionId);
    setError(null);
    setSuccess(null);

    const res = await fetch("/api/bets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ optionId, amount }),
    });

    const data = await res.json();
    if (!res.ok) {
      setError(data.error);
    } else {
      setSuccess(`Bet placed! ${amount} credits on your pick.`);
      setBetAmounts((prev) => ({ ...prev, [optionId]: "" }));
      fetchMatch();
      updateSession();
    }
    setBetting(null);
  };

  if (authStatus === "loading" || loading) {
    return <div className="py-12 text-center text-zinc-500">Loading...</div>;
  }

  if (fetchError) {
    return (
      <div className="py-12 text-center">
        <p className="text-red-500">{fetchError}</p>
        <button onClick={() => window.location.reload()} className="mt-2 text-emerald-600 hover:underline">
          Retry
        </button>
      </div>
    );
  }

  if (!match) {
    return <div className="py-12 text-center text-zinc-500">Match not found</div>;
  }

  const hasStarted = new Date() >= new Date(match.startTime);
  const canBet = match.status === "UPCOMING" && !hasStarted;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">{match.title}</h1>
        {match.description && (
          <p className="mt-1 text-zinc-500">{match.description}</p>
        )}
        <div className="mt-2 flex items-center gap-3">
          <span className="text-sm text-zinc-500">
            {hasStarted ? "Started" : "Starts"}: {new Date(match.startTime).toLocaleString()}
          </span>
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              canBet
                ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300"
                : "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"
            }`}
          >
            {canBet ? "Betting Open" : match.status}
          </span>
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-900/20 dark:text-red-400">
          {error}
        </div>
      )}
      {success && (
        <div className="mb-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400">
          {success}
        </div>
      )}

      <div className="space-y-6">
        {match.categories.map((cat) => (
          <div
            key={cat.id}
            className="rounded-xl border border-zinc-200 p-5 dark:border-zinc-800"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold">{cat.question}</h2>
              <div className="flex items-center gap-2">
                <span className="text-sm text-zinc-500">
                  Pool: {cat.totalPool.toLocaleString()} credits
                </span>
                {cat.status === "SETTLED" && (
                  <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs text-zinc-500 dark:bg-zinc-800">
                    Settled
                  </span>
                )}
              </div>
            </div>

            <div className="space-y-3">
              {cat.options.map((opt) => {
                const returnMultiplier =
                  cat.totalPool > 0 && opt.totalPool > 0
                    ? ((cat.totalPool) / opt.totalPool).toFixed(2)
                    : null;

                return (
                  <div
                    key={opt.id}
                    className={`flex items-center justify-between rounded-lg border p-4 ${
                      opt.isWinner
                        ? "border-emerald-300 bg-emerald-50 dark:border-emerald-700 dark:bg-emerald-900/20"
                        : "border-zinc-100 dark:border-zinc-700"
                    }`}
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{opt.label}</span>
                        {opt.isWinner && (
                          <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-800 dark:text-emerald-300">
                            Winner
                          </span>
                        )}
                      </div>
                      <div className="mt-1 flex gap-4 text-sm text-zinc-500">
                        <span>{opt.totalPool.toLocaleString()} credits</span>
                        <span>{opt.betCount} bets</span>
                        {returnMultiplier && (
                          <span className="text-emerald-600 dark:text-emerald-400">
                            {returnMultiplier}x return
                          </span>
                        )}
                      </div>
                    </div>

                    {canBet && cat.status === "OPEN" && (
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min="1"
                          max={session?.user.credits || 0}
                          placeholder="Amount"
                          value={betAmounts[opt.id] || ""}
                          onChange={(e) =>
                            setBetAmounts((prev) => ({
                              ...prev,
                              [opt.id]: e.target.value,
                            }))
                          }
                          className="w-24 rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-600 dark:bg-zinc-800"
                        />
                        <button
                          onClick={() => placeBet(opt.id)}
                          disabled={betting === opt.id}
                          className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
                        >
                          {betting === opt.id ? "..." : "Bet"}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
