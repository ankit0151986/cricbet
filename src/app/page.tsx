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
    <div className="-mx-4 -mt-6">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-900 via-emerald-800 to-zinc-900 px-4 py-20 sm:py-28">
        {/* Background pattern */}
        <div className="pointer-events-none absolute inset-0 opacity-10">
          <svg className="h-full w-full" viewBox="0 0 800 600" fill="none">
            {/* Cricket stumps */}
            <rect x="360" y="100" width="6" height="120" rx="3" fill="white" />
            <rect x="380" y="100" width="6" height="120" rx="3" fill="white" />
            <rect x="400" y="100" width="6" height="120" rx="3" fill="white" />
            <rect x="355" y="95" width="56" height="6" rx="3" fill="white" />
            {/* Cricket ball */}
            <circle cx="200" cy="300" r="40" stroke="white" strokeWidth="3" fill="none" />
            <path d="M175 270 Q200 300 175 330" stroke="white" strokeWidth="2" fill="none" />
            <path d="M225 270 Q200 300 225 330" stroke="white" strokeWidth="2" fill="none" />
            {/* Bat */}
            <rect x="560" y="180" width="20" height="100" rx="8" fill="white" transform="rotate(-20 570 230)" />
            <rect x="565" y="270" width="10" height="60" rx="4" fill="white" transform="rotate(-20 570 300)" />
            {/* Dots pattern */}
            {[...Array(12)].map((_, i) => (
              <circle
                key={i}
                cx={80 + (i % 4) * 220}
                cy={80 + Math.floor(i / 4) * 200}
                r="4"
                fill="white"
                opacity="0.3"
              />
            ))}
          </svg>
        </div>

        <div className="relative mx-auto max-w-5xl text-center">
          {/* Logo / Brand */}
          <div className="mb-6 inline-flex items-center gap-3 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-5 py-2 backdrop-blur-sm">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-400 text-sm font-bold text-emerald-950">
              H1
            </div>
            <span className="text-sm font-medium tracking-wide text-emerald-200">
              Heritage One Society
            </span>
          </div>

          <h1 className="text-5xl font-bold tracking-tight text-white sm:text-6xl">
            Heritage One
            <span className="mt-2 block bg-gradient-to-r from-emerald-300 to-amber-300 bg-clip-text text-transparent">
              Cricket Club
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-emerald-100/80">
            Our society&apos;s own cricket prediction platform. Predict match winners,
            top scorers, best bowlers and more. Compete with fellow residents on the leaderboard.
          </p>

          <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            {!session?.user ? (
              <>
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-8 py-3.5 text-base font-semibold text-emerald-900 shadow-lg shadow-emerald-900/30 transition hover:bg-emerald-50 hover:shadow-xl"
                >
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                  Get Started
                </Link>
                <span className="text-sm text-emerald-300/70">
                  1,000 free credits on sign up
                </span>
              </>
            ) : (
              <Link
                href="/matches"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-8 py-3.5 text-base font-semibold text-emerald-900 shadow-lg shadow-emerald-900/30 transition hover:bg-emerald-50 hover:shadow-xl"
              >
                View Matches
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="border-b border-zinc-200 bg-zinc-50 px-4 py-16 dark:border-zinc-800 dark:bg-zinc-900/50">
        <div className="mx-auto max-w-5xl">
          <h2 className="mb-10 text-center text-2xl font-bold">How It Works</h2>
          <div className="grid gap-8 sm:grid-cols-3">
            <div className="text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-2xl dark:bg-emerald-900/40">
                <svg className="h-7 w-7 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
                </svg>
              </div>
              <h3 className="mb-2 font-semibold">Sign Up</h3>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                Log in with your Google account and receive 1,000 credits instantly
              </p>
            </div>
            <div className="text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-2xl dark:bg-amber-900/40">
                <svg className="h-7 w-7 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                </svg>
              </div>
              <h3 className="mb-2 font-semibold">Place Predictions</h3>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                Bet your credits on match outcomes &mdash; winners, top scorers, best bowlers
              </p>
            </div>
            <div className="text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-2xl dark:bg-blue-900/40">
                <svg className="h-7 w-7 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 18.75h-9m9 0a3 3 0 0 1 3 3h-15a3 3 0 0 1 3-3m9 0v-3.375c0-.621-.503-1.125-1.125-1.125h-.871M7.5 18.75v-3.375c0-.621.504-1.125 1.125-1.125h.872m5.007 0H9.497m5.007 0a7.454 7.454 0 0 1-.982-3.172M9.497 14.25a7.454 7.454 0 0 0 .981-3.172M5.25 4.236c-.982.143-1.954.317-2.916.52A6.003 6.003 0 0 0 7.73 9.728M5.25 4.236V4.5c0 2.108.966 3.99 2.48 5.228M5.25 4.236V2.721C7.456 2.41 9.71 2.25 12 2.25c2.291 0 4.545.16 6.75.47v1.516M18.75 4.236c.982.143 1.954.317 2.916.52A6.003 6.003 0 0 1 16.27 9.728M18.75 4.236V4.5c0 2.108-.966 3.99-2.48 5.228m0 0a6.003 6.003 0 0 1-3.77 1.522m0 0a6.003 6.003 0 0 1-3.77-1.522" />
                </svg>
              </div>
              <h3 className="mb-2 font-semibold">Win & Climb</h3>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                Correct predictions earn you more credits. Top the society leaderboard!
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Upcoming Matches */}
      <section className="px-4 py-16">
        <div className="mx-auto max-w-5xl">
          {session?.user && upcomingMatches.length > 0 && (
            <>
              <div className="mb-6 flex items-center justify-between">
                <h2 className="text-2xl font-bold">Upcoming Matches</h2>
                <Link href="/matches" className="text-sm font-medium text-emerald-600 hover:text-emerald-700">
                  View all &rarr;
                </Link>
              </div>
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
                      className="group block rounded-xl border border-zinc-200 bg-white p-5 transition hover:border-emerald-300 hover:shadow-lg dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-emerald-700"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="text-lg font-semibold group-hover:text-emerald-600">{match.title}</h3>
                          {match.description && (
                            <p className="mt-1 text-sm text-zinc-500">{match.description}</p>
                          )}
                          <div className="mt-3 flex items-center gap-3">
                            <span className="inline-flex items-center gap-1.5 text-sm text-zinc-500">
                              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                              </svg>
                              {new Date(match.startTime).toLocaleString()}
                            </span>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300">
                            {match.categories.length} {match.categories.length === 1 ? "category" : "categories"}
                          </span>
                          {totalPool > 0 && (
                            <span className="text-sm font-medium text-amber-600 dark:text-amber-400">
                              {totalPool.toLocaleString()} in pool
                            </span>
                          )}
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </>
          )}

          {session?.user && upcomingMatches.length === 0 && (
            <div className="rounded-2xl border border-dashed border-zinc-300 bg-zinc-50 p-12 text-center dark:border-zinc-700 dark:bg-zinc-900">
              <svg className="mx-auto h-12 w-12 text-zinc-300 dark:text-zinc-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5" />
              </svg>
              <p className="mt-4 text-lg font-medium text-zinc-500">No upcoming matches</p>
              <p className="mt-1 text-sm text-zinc-400">Check back soon for the next cricket match!</p>
            </div>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-200 bg-zinc-50 px-4 py-8 dark:border-zinc-800 dark:bg-zinc-900/50">
        <div className="mx-auto max-w-5xl text-center">
          <p className="text-sm font-medium text-zinc-500">
            Heritage One Cricket Club
          </p>
          <p className="mt-1 text-xs text-zinc-400">
            An internal prediction platform for society members. For entertainment purposes only.
          </p>
          <p className="mt-3 text-xs text-zinc-300 dark:text-zinc-600">
            No real money involved &middot; Credits are virtual &middot; Play responsibly
          </p>
        </div>
      </footer>
    </div>
  );
}
