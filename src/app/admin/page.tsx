"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface Match {
  id: string;
  title: string;
  startTime: string;
  status: string;
  categories: {
    id: string;
    question: string;
    status: string;
  }[];
}

export default function AdminPage() {
  const { data: session, status: authStatus } = useSession();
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
      if (session?.user?.role !== "ADMIN") {
        router.push("/");
        return;
      }
      fetch("/api/matches")
        .then((r) => {
          if (!r.ok) throw new Error("Failed to load matches");
          return r.json();
        })
        .then(setMatches)
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false));
    }
  }, [authStatus, session, router]);

  if (authStatus === "loading" || loading) {
    return <div className="py-12 text-center text-zinc-500">Loading...</div>;
  }

  const unsettled = matches.filter((m) => m.status !== "SETTLED");
  const settled = matches.filter((m) => m.status === "SETTLED");

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Admin Dashboard</h1>
        <Link
          href="/admin/matches/new"
          className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
        >
          + New Match
        </Link>
      </div>

      {unsettled.length > 0 && (
        <div className="mb-8">
          <h2 className="mb-3 text-lg font-semibold">Active / Pending Settlement</h2>
          <div className="space-y-3">
            {unsettled.map((match) => (
              <div
                key={match.id}
                className="flex items-center justify-between rounded-lg border border-zinc-200 p-4 dark:border-zinc-800"
              >
                <div>
                  <p className="font-medium">{match.title}</p>
                  <p className="text-sm text-zinc-500">
                    {new Date(match.startTime).toLocaleString()} &middot; {match.status}
                  </p>
                  <p className="text-sm text-zinc-400">
                    {match.categories.filter((c) => c.status !== "SETTLED").length} unsettled categories
                  </p>
                </div>
                <div className="flex gap-2">
                  <Link
                    href={`/matches/${match.id}`}
                    className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm hover:bg-zinc-50 dark:border-zinc-600 dark:hover:bg-zinc-800"
                  >
                    View
                  </Link>
                  <Link
                    href={`/admin/matches/${match.id}/settle`}
                    className="rounded-lg bg-amber-500 px-3 py-1.5 text-sm font-medium text-white hover:bg-amber-600"
                  >
                    Settle
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {settled.length > 0 && (
        <div>
          <h2 className="mb-3 text-lg font-semibold text-zinc-500">Settled Matches</h2>
          <div className="space-y-3">
            {settled.map((match) => (
              <div
                key={match.id}
                className="flex items-center justify-between rounded-lg border border-zinc-100 p-4 dark:border-zinc-800"
              >
                <div>
                  <p className="font-medium text-zinc-500">{match.title}</p>
                  <p className="text-sm text-zinc-400">
                    {new Date(match.startTime).toLocaleString()}
                  </p>
                </div>
                <Link
                  href={`/matches/${match.id}`}
                  className="text-sm text-zinc-400 hover:text-zinc-600"
                >
                  View
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
