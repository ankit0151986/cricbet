"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { useState, useEffect, useRef } from "react";

export function Navbar() {
  const { data: session } = useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    if (menuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [menuOpen]);

  return (
    <nav className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link href="/" className="text-xl font-bold text-emerald-600">
          Heritage One
        </Link>

        {session?.user ? (
          <div className="flex items-center gap-4">
            <div className="hidden items-center gap-4 sm:flex">
              <Link href="/matches" className="text-sm text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100">
                Matches
              </Link>
              <Link href="/dashboard" className="text-sm text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100">
                My Bets
              </Link>
              <Link href="/leaderboard" className="text-sm text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100">
                Leaderboard
              </Link>
              {session.user.role === "ADMIN" && (
                <Link href="/admin" className="text-sm text-amber-600 hover:text-amber-700 dark:text-amber-400">
                  Admin
                </Link>
              )}
            </div>
            <div className="flex items-center gap-3">
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-sm font-semibold text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300">
                {session.user.credits?.toLocaleString()} credits
              </span>
              <div className="relative" ref={menuRef}>
                <button
                  onClick={() => setMenuOpen(!menuOpen)}
                  className="flex items-center gap-2"
                >
                  {session.user.image ? (
                    <img src={session.user.image} alt="" className="h-8 w-8 rounded-full" />
                  ) : (
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-200 text-sm font-medium dark:bg-zinc-700">
                      {session.user.name?.[0] || "?"}
                    </div>
                  )}
                </button>
                {menuOpen && (
                  <div className="absolute right-0 top-10 z-50 w-48 rounded-lg border border-zinc-200 bg-white py-1 shadow-lg dark:border-zinc-700 dark:bg-zinc-900">
                    <div className="border-b border-zinc-100 px-4 py-2 dark:border-zinc-800">
                      <p className="text-sm font-medium">{session.user.name}</p>
                      <p className="text-xs text-zinc-500">{session.user.email}</p>
                    </div>
                    <div className="sm:hidden">
                      <Link href="/matches" className="block px-4 py-2 text-sm hover:bg-zinc-50 dark:hover:bg-zinc-800" onClick={() => setMenuOpen(false)}>
                        Matches
                      </Link>
                      <Link href="/dashboard" className="block px-4 py-2 text-sm hover:bg-zinc-50 dark:hover:bg-zinc-800" onClick={() => setMenuOpen(false)}>
                        My Bets
                      </Link>
                      <Link href="/leaderboard" className="block px-4 py-2 text-sm hover:bg-zinc-50 dark:hover:bg-zinc-800" onClick={() => setMenuOpen(false)}>
                        Leaderboard
                      </Link>
                      {session.user.role === "ADMIN" && (
                        <Link href="/admin" className="block px-4 py-2 text-sm text-amber-600 hover:bg-zinc-50 dark:hover:bg-zinc-800" onClick={() => setMenuOpen(false)}>
                          Admin
                        </Link>
                      )}
                    </div>
                    <button
                      onClick={() => signOut()}
                      className="block w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-zinc-50 dark:hover:bg-zinc-800"
                    >
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <Link
            href="/login"
            className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
          >
            Sign in
          </Link>
        )}
      </div>
    </nav>
  );
}
