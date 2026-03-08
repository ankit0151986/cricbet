"use client";

import { useSession } from "next-auth/react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

interface CategoryForm {
  question: string;
  options: string[];
}

export default function NewMatchPage() {
  const { data: session, status: authStatus } = useSession();
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [startTime, setStartTime] = useState("");
  const [categories, setCategories] = useState<CategoryForm[]>([
    { question: "Who will win?", options: ["", ""] },
  ]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authStatus === "unauthenticated") {
      router.push("/login");
    } else if (authStatus === "authenticated" && session?.user?.role !== "ADMIN") {
      router.push("/");
    }
  }, [authStatus, session, router]);

  const addCategory = () => {
    setCategories([...categories, { question: "", options: ["", ""] }]);
  };

  const removeCategory = (index: number) => {
    setCategories(categories.filter((_, i) => i !== index));
  };

  const updateCategory = (index: number, field: string, value: string) => {
    const updated = [...categories];
    if (field === "question") updated[index].question = value;
    setCategories(updated);
  };

  const addOption = (catIndex: number) => {
    const updated = [...categories];
    updated[catIndex].options.push("");
    setCategories(updated);
  };

  const updateOption = (catIndex: number, optIndex: number, value: string) => {
    const updated = [...categories];
    updated[catIndex].options[optIndex] = value;
    setCategories(updated);
  };

  const removeOption = (catIndex: number, optIndex: number) => {
    const updated = [...categories];
    updated[catIndex].options = updated[catIndex].options.filter((_, i) => i !== optIndex);
    setCategories(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!title || !startTime) {
      setError("Title and start time are required");
      return;
    }

    const validCategories = categories.filter(
      (c) => c.question && c.options.filter((o) => o.trim()).length >= 2
    );

    if (validCategories.length === 0) {
      setError("At least one category with 2+ options is required");
      return;
    }

    setSubmitting(true);

    const res = await fetch("/api/matches", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        description: description || null,
        startTime,
        categories: validCategories.map((c) => ({
          question: c.question,
          options: c.options.filter((o) => o.trim()),
        })),
      }),
    });

    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Failed to create match");
      setSubmitting(false);
      return;
    }

    router.push("/admin");
  };

  if (authStatus === "loading") {
    return <div className="py-12 text-center text-zinc-500">Loading...</div>;
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-2xl font-bold">Create New Match</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-900/20 dark:text-red-400">
            {error}
          </div>
        )}

        <div>
          <label className="mb-1 block text-sm font-medium">Match Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="India vs New Zealand - Final"
            className="w-full rounded-lg border border-zinc-300 px-4 py-2 dark:border-zinc-600 dark:bg-zinc-800"
            required
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">Description (optional)</label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="ICC Champions Trophy 2026 Final"
            className="w-full rounded-lg border border-zinc-300 px-4 py-2 dark:border-zinc-600 dark:bg-zinc-800"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">Match Start Time</label>
          <input
            type="datetime-local"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            className="w-full rounded-lg border border-zinc-300 px-4 py-2 dark:border-zinc-600 dark:bg-zinc-800"
            required
          />
          <p className="mt-1 text-xs text-zinc-500">Betting will close at this time</p>
        </div>

        <div>
          <div className="mb-3 flex items-center justify-between">
            <label className="text-sm font-medium">Betting Categories</label>
            <button
              type="button"
              onClick={addCategory}
              className="text-sm text-emerald-600 hover:underline"
            >
              + Add category
            </button>
          </div>

          <div className="space-y-4">
            {categories.map((cat, catIndex) => (
              <div
                key={catIndex}
                className="rounded-lg border border-zinc-200 p-4 dark:border-zinc-700"
              >
                <div className="mb-3 flex items-center gap-2">
                  <input
                    type="text"
                    value={cat.question}
                    onChange={(e) => updateCategory(catIndex, "question", e.target.value)}
                    placeholder="Who will win?"
                    className="flex-1 rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-600 dark:bg-zinc-800"
                  />
                  {categories.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeCategory(catIndex)}
                      className="text-sm text-red-500 hover:text-red-600"
                    >
                      Remove
                    </button>
                  )}
                </div>

                <div className="space-y-2">
                  {cat.options.map((opt, optIndex) => (
                    <div key={optIndex} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={opt}
                        onChange={(e) => updateOption(catIndex, optIndex, e.target.value)}
                        placeholder={`Option ${optIndex + 1}`}
                        className="flex-1 rounded-lg border border-zinc-300 px-3 py-1.5 text-sm dark:border-zinc-600 dark:bg-zinc-800"
                      />
                      {cat.options.length > 2 && (
                        <button
                          type="button"
                          onClick={() => removeOption(catIndex, optIndex)}
                          className="text-xs text-red-400 hover:text-red-500"
                        >
                          x
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => addOption(catIndex)}
                  className="mt-2 text-xs text-emerald-600 hover:underline"
                >
                  + Add option
                </button>
              </div>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-lg bg-emerald-600 py-3 font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
        >
          {submitting ? "Creating..." : "Create Match"}
        </button>
      </form>
    </div>
  );
}
