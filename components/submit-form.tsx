"use client";

import { FormEvent, useState } from "react";
import { CATEGORIES } from "@/lib/types";

export function SubmitForm() {
  const [status, setStatus] = useState<"idle" | "loading" | "ok" | "error">("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setStatus("loading");
    setMessage("");
    try {
      const response = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          plugin_slug: data.get("plugin_slug"),
          plugin_name: data.get("plugin_name"),
          category: data.get("category"),
          status_type: data.get("status_type"),
          reason: data.get("reason"),
          replacement_slug: data.get("replacement_slug"),
          replacement_name: data.get("replacement_name"),
          replacement_note: data.get("replacement_note"),
          submitter_email: data.get("submitter_email"),
        }),
      });
      const payload = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(payload.error || "Could not save submission");
      setStatus("ok");
      setMessage("Thanks. Your submission is pending review.");
      form.reset();
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Could not save submission");
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5">
      {message ? (
        <p className={`text-sm ${status === "error" ? "text-red-700" : "text-teal-800"}`}>
          {message}
        </p>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Plugin name" name="plugin_name" required />
        <Field label="Plugin slug" name="plugin_slug" required placeholder="example-plugin" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium text-stone-700">
          Category
          <select
            name="category"
            className="mt-1 min-h-11 w-full rounded-xl border border-stone-300 px-3"
            defaultValue="Utilities"
          >
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-medium text-stone-700">
          Status
          <select
            name="status_type"
            required
            className="mt-1 min-h-11 w-full rounded-xl border border-stone-300 px-3"
            defaultValue="closed"
          >
            <option value="closed_security">Security Closure</option>
            <option value="closed">Closed</option>
            <option value="stale">Stale</option>
          </select>
        </label>
      </div>
      <label className="block text-sm font-medium text-stone-700">
        Why should this plugin be flagged?
        <textarea
          name="reason"
          required
          rows={4}
          className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2"
        />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Replacement name" name="replacement_name" />
        <Field label="Replacement slug" name="replacement_slug" />
      </div>
      <label className="block text-sm font-medium text-stone-700">
        Replacement note
        <textarea
          name="replacement_note"
          rows={3}
          className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2"
        />
      </label>
      <Field label="Your email (optional)" name="submitter_email" type="email" />
      <button
        type="submit"
        disabled={status === "loading"}
        className="min-h-11 rounded-xl bg-teal-800 px-4 text-sm font-semibold text-white hover:bg-teal-900 disabled:opacity-60"
      >
        {status === "loading" ? "Sending…" : "Submit for review"}
      </button>
    </form>
  );
}

function Field({
  label,
  name,
  required,
  type = "text",
  placeholder,
}: {
  label: string;
  name: string;
  required?: boolean;
  type?: string;
  placeholder?: string;
}) {
  return (
    <label className="block text-sm font-medium text-stone-700">
      {label}
      <input
        name={name}
        type={type}
        required={required}
        placeholder={placeholder}
        className="mt-1 min-h-11 w-full rounded-xl border border-stone-300 px-3"
      />
    </label>
  );
}
