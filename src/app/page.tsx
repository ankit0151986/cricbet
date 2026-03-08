import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function Home() {
  const session = await auth();

  const upcomingMatches = await prisma.match.findMany({
    where: { status: "UPCOMING" },
    include: {
      categories: {
        include: {
          options: {
            include: { bets: { select: { amount: true } } },
          },
        },
      },
    },
    orderBy: { startTime: "asc" },
    take: 5,
  });

  return (
    <div>
      <div className="mb-8 text-center">
        <h1 className="text-4xl font-bold text-emerald-600">CricBet</h1>
        <p className="mt-2 text-lg text-zinc-600 dark:text-zinc-400">
          Predict cricket outcomes with your society
        </p>
        {!session?.user && (
          <Link
            href="/login"
            className="mt-4 inline-block rounded-lg bg-emerald-600 px-6 py-3 font-medium text-white hover:bg-emerald-700"
          >
            Sign in to start predicting
          </Link>
        )}
      </div>

      {upcomingMatches.length > 0 && (
        <div>
          <h2 className="mb-4 text-2xl font-semibold">Upcoming Matches</h2>
          <div className="grid gap-4">
            {upcomingMatches.map((match) => {
              const totalPool = match.categories.reduce(
                (sum, cat) =>
                  sum +
                  cat.options.reduce(
                    (s, opt) => s + opt.bets.reduce((b, bet) => b + bet.amount, 0),
                    0
                  ),
                0
              );
              return (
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
                        Starts: {new Date(match.startTime).toLocaleString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="rounded-full bg-emerald-100 px-3 py-1 text-sm font-medium text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300">
                        {match.categories.length} categories
                      </span>
                      {totalPool > 0 && (
                        <p className="mt-1 text-sm text-zinc-500">
                          {totalPool.toLocaleString()} credits in pool
                        </p>
                      )}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {upcomingMatches.length === 0 && session?.user && (
        <div className="rounded-xl border border-zinc-200 p-8 text-center dark:border-zinc-800">
          <p className="text-zinc-500">No upcoming matches yet. Check back soon!</p>
        </div>
      )}
    </div>
  );
}
