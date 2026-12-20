"use client";

import { FormEvent, useState } from "react";

export function NewsletterForm({
  source,
  compact = false,
}: {
  source: string;
  compact?: boolean;
}) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "ok" | "error">("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("loading");
    setMessage("");
    try {
      const response = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, source }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        throw new Error(data.error || "Could not subscribe");
      }
      setStatus("ok");
      setMessage("You're on the list. Watch for Tuesday's plugin alert.");
      setEmail("");
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Could not subscribe");
    }
  }

  return (
    <section
      className={`rounded-2xl border border-teal-200 bg-white ${compact ? "p-4" : "p-5"}`}
    >
      <h2 className="text-lg font-semibold text-stone-900">Weekly WP Plugin Alert</h2>
      <p className="mt-1 text-sm leading-6 text-stone-600">
        Newly closed & stale plugins + safe replacements every Tuesday.
      </p>
      <form onSubmit={onSubmit} className="mt-3 flex flex-col gap-2 sm:flex-row">
        <label className="sr-only" htmlFor={`newsletter-${source}`}>
          Email address
        </label>
        <input
          id={`newsletter-${source}`}
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@yoursite.com"
          className="min-h-11 flex-1 rounded-xl border border-stone-300 px-3 text-sm outline-none ring-teal-700 focus:ring-2"
        />
        <button
          type="submit"
          disabled={status === "loading"}
          className="min-h-11 rounded-xl bg-teal-800 px-4 text-sm font-semibold text-white hover:bg-teal-900 disabled:opacity-60"
        >
          {status === "loading" ? "Joining…" : "Subscribe"}
        </button>
      </form>
      {message ? (
        <p
          className={`mt-2 text-sm ${status === "error" ? "text-red-700" : "text-teal-800"}`}
          role="status"
        >
          {message}
        </p>
      ) : null}
    </section>
  );
}
