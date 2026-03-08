"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

interface Match {
  id: string;
  title: string;
  description: string | null;
  startTime: string;
  status: string;
  categories: {
    id: string;
    question: string;
    status: string;
    options: {
      id: string;
      label: string;
      isWinner: boolean;
      totalBets: number;
      totalPool: number;
    }[];
  }[];
}

export default function MatchesPage() {
  const { status: authStatus } = useSession();
  const router = useRouter();
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authStatus === "unauthenticated") {
      router.push("/login");
      return;
    }
    if (authStatus === "authenticated") {
      fetch("/api/matches")
        .then((r) => {
          if (!r.ok) throw new Error("Failed to load matches");
          return r.json();
        })
        .then(setMatches)
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false));
    }
  }, [authStatus, router]);

  if (authStatus === "loading" || loading) {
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

  const statusOrder = { UPCOMING: 0, LIVE: 1, COMPLETED: 2, SETTLED: 3 };
  const sorted = [...matches].sort(
    (a, b) =>
      (statusOrder[a.status as keyof typeof statusOrder] || 0) -
      (statusOrder[b.status as keyof typeof statusOrder] || 0)
  );

  const statusBadge = (status: string) => {
    const styles: Record<string, string> = {
      UPCOMING: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300",
      LIVE: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
      COMPLETED: "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300",
      SETTLED: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400",
    };
    return (
      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${styles[status] || ""}`}>
        {status}
      </span>
    );
  };

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">All Matches</h1>
      <div className="grid gap-4">
        {sorted.map((match) => (
          <Link
            key={match.id}
            href={`/matches/${match.id}`}
            className="block rounded-xl border border-zinc-200 p-5 transition hover:border-emerald-300 hover:shadow-md dark:border-zinc-800 dark:hover:border-emerald-700"
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-semibold">{match.title}</h3>
                {match.description && (
                  <p className="mt-1 text-sm text-zinc-500">{match.description}</p>
                )}
                <p className="mt-2 text-sm text-zinc-500">
                  {new Date(match.startTime).toLocaleString()}
                </p>
              </div>
              <div className="flex flex-col items-end gap-2">
                {statusBadge(match.status)}
                <span className="text-sm text-zinc-500">
                  {match.categories.length} categories
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
      {matches.length === 0 && (
        <div className="rounded-xl border border-zinc-200 p-8 text-center dark:border-zinc-800">
          <p className="text-zinc-500">No matches yet.</p>
        </div>
      )}
    </div>
  );
}
