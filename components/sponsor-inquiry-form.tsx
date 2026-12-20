"use client";

import { FormEvent, useState } from "react";

export function SponsorInquiryForm() {
  const [status, setStatus] = useState<"idle" | "loading" | "ok" | "error">("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setStatus("loading");
    setMessage("");
    try {
      const response = await fetch("/api/sponsor-inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          email: data.get("email"),
          company: data.get("company"),
          website: data.get("website"),
          message: data.get("message"),
        }),
      });
      const payload = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(payload.error || "Could not send inquiry");
      setStatus("ok");
      setMessage("Thanks. We'll get back to you shortly.");
      form.reset();
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Could not send inquiry");
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5">
      <h2 className="text-xl font-semibold">Get in touch</h2>
      {message ? (
        <p className={`text-sm ${status === "error" ? "text-red-700" : "text-teal-800"}`}>
          {message}
        </p>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name" name="name" required />
        <Field label="Email" name="email" type="email" required />
        <Field label="Company" name="company" />
        <Field label="Website" name="website" />
      </div>
      <label className="block text-sm font-medium text-stone-700">
        Message
        <textarea
          name="message"
          required
          rows={4}
          className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2"
        />
      </label>
      <button
        type="submit"
        disabled={status === "loading"}
        className="min-h-11 rounded-xl bg-teal-800 px-4 text-sm font-semibold text-white hover:bg-teal-900 disabled:opacity-60"
      >
        {status === "loading" ? "Sending…" : "Send inquiry"}
      </button>
    </form>
  );
}

function Field({
  label,
  name,
  required,
  type = "text",
}: {
  label: string;
  name: string;
  required?: boolean;
  type?: string;
}) {
  return (
    <label className="block text-sm font-medium text-stone-700">
      {label}
      <input
        name={name}
        type={type}
        required={required}
        className="mt-1 min-h-11 w-full rounded-xl border border-stone-300 px-3"
      />
    </label>
  );
}
