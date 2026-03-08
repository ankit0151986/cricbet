"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

interface LeaderboardUser {
  id: string;
  name: string | null;
  image: string | null;
  credits: number;
}

export default function LeaderboardPage() {
  const { data: session, status: authStatus } = useSession();
  const router = useRouter();
  const [users, setUsers] = useState<LeaderboardUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authStatus === "unauthenticated") {
      router.push("/login");
      return;
    }
    if (authStatus === "authenticated") {
      fetch("/api/leaderboard")
        .then((r) => {
          if (!r.ok) throw new Error("Failed to load leaderboard");
          return r.json();
        })
        .then(setUsers)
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

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Leaderboard</h1>
      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800">
        {users.map((user, i) => (
          <div
            key={user.id}
            className={`flex items-center justify-between px-5 py-4 ${
              i !== users.length - 1 ? "border-b border-zinc-100 dark:border-zinc-800" : ""
            } ${user.id === session?.user.id ? "bg-emerald-50 dark:bg-emerald-900/10" : ""}`}
          >
            <div className="flex items-center gap-4">
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${
                  i === 0
                    ? "bg-amber-100 text-amber-700"
                    : i === 1
                    ? "bg-zinc-200 text-zinc-600"
                    : i === 2
                    ? "bg-orange-100 text-orange-700"
                    : "bg-zinc-100 text-zinc-500 dark:bg-zinc-800"
                }`}
              >
                {i + 1}
              </span>
              <div className="flex items-center gap-3">
                {user.image ? (
                  <img src={user.image} alt="" className="h-8 w-8 rounded-full" />
                ) : (
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-200 text-sm dark:bg-zinc-700">
                    {user.name?.[0] || "?"}
                  </div>
                )}
                <span className="font-medium">
                  {user.name || "Anonymous"}
                  {user.id === session?.user.id && (
                    <span className="ml-2 text-xs text-zinc-500">(you)</span>
                  )}
                </span>
              </div>
            </div>
            <span className="font-semibold text-emerald-600">
              {user.credits.toLocaleString()} credits
            </span>
          </div>
        ))}
      </div>
      {users.length === 0 && (
        <div className="rounded-xl border border-zinc-200 p-8 text-center dark:border-zinc-800">
          <p className="text-zinc-500">No users yet.</p>
        </div>
      )}
    </div>
  );
}
