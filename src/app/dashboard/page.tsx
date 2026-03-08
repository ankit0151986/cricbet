"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface Bet {
  id: string;
  amount: number;
  payout: number | null;
  status: string;
  createdAt: string;
  option: {
    label: string;
    isWinner: boolean;
    category: {
      question: string;
      status: string;
      match: {
        id: string;
        title: string;
      };
    };
  };
}

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [bets, setBets] = useState<Bet[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
      return;
    }
    if (status === "authenticated") {
      fetch("/api/bets/my")
        .then((r) => {
          if (!r.ok) throw new Error("Failed to load bets");
          return r.json();
        })
        .then(setBets)
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false));
    }
  }, [status, router]);

  if (status === "loading" || loading) {
    return <div className="py-12 text-center text-zinc-500">Loading...</div>;
  }

  if (error) {
    return (
      <div className="py-12 text-center">
        <p className="text-red-500">{error}</p>
        <button onClick={() => window.location.reload()} className="mt-2 text-emerald-600 hover:underline">
          Retry
        </button>
      </div>
    );
  }

  const pendingBets = bets.filter((b) => b.status === "PENDING");
  const settledBets = bets.filter((b) => b.status !== "PENDING");

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">My Dashboard</h1>

      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-zinc-200 p-5 dark:border-zinc-800">
          <p className="text-sm text-zinc-500">Credits</p>
          <p className="text-3xl font-bold text-emerald-600">
            {session?.user.credits?.toLocaleString()}
          </p>
        </div>
        <div className="rounded-xl border border-zinc-200 p-5 dark:border-zinc-800">
          <p className="text-sm text-zinc-500">Active Bets</p>
          <p className="text-3xl font-bold">{pendingBets.length}</p>
        </div>
        <div className="rounded-xl border border-zinc-200 p-5 dark:border-zinc-800">
          <p className="text-sm text-zinc-500">Total Bets</p>
          <p className="text-3xl font-bold">{bets.length}</p>
        </div>
      </div>

      {pendingBets.length > 0 && (
        <div className="mb-8">
          <h2 className="mb-3 text-lg font-semibold">Active Bets</h2>
          <div className="space-y-3">
            {pendingBets.map((bet) => (
              <div
                key={bet.id}
                className="flex items-center justify-between rounded-lg border border-zinc-200 p-4 dark:border-zinc-800"
              >
                <div>
                  <Link
                    href={`/matches/${bet.option.category.match.id}`}
                    className="font-medium hover:text-emerald-600"
                  >
                    {bet.option.category.match.title}
                  </Link>
                  <p className="text-sm text-zinc-500">
                    {bet.option.category.question} &rarr;{" "}
                    <span className="font-medium text-zinc-700 dark:text-zinc-300">{bet.option.label}</span>
                  </p>
                </div>
                <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-semibold text-amber-700 dark:bg-amber-900 dark:text-amber-300">
                  {bet.amount} credits
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {settledBets.length > 0 && (
        <div>
          <h2 className="mb-3 text-lg font-semibold">Past Bets</h2>
          <div className="space-y-3">
            {settledBets.map((bet) => (
              <div
                key={bet.id}
                className="flex items-center justify-between rounded-lg border border-zinc-200 p-4 dark:border-zinc-800"
              >
                <div>
                  <p className="font-medium">{bet.option.category.match.title}</p>
                  <p className="text-sm text-zinc-500">
                    {bet.option.category.question} &rarr; {bet.option.label}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-zinc-500">Bet: {bet.amount}</p>
                  <span
                    className={`rounded-full px-3 py-1 text-sm font-semibold ${
                      bet.status === "WON"
                        ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300"
                        : bet.status === "REFUNDED"
                        ? "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300"
                        : "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300"
                    }`}
                  >
                    {bet.status === "WON"
                      ? `Won ${bet.payout}`
                      : bet.status === "REFUNDED"
                      ? `Refunded ${bet.payout}`
                      : "Lost"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {bets.length === 0 && (
        <div className="rounded-xl border border-zinc-200 p-8 text-center dark:border-zinc-800">
          <p className="text-zinc-500">No bets yet.</p>
          <Link href="/matches" className="mt-2 inline-block text-emerald-600 hover:underline">
            Browse matches
          </Link>
        </div>
      )}
    </div>
  );
}
