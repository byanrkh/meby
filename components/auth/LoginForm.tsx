"use client";

import { type FormEvent, useState } from "react";
import { createClient } from "@/lib/supabase/client";

const fields = [
  { name: "email", label: "Email", autoComplete: "email" },
  { name: "password", label: "Password", autoComplete: "current-password" },
];

export default function LoginForm() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setPending(true);
    setError("");

    const { error } = await createClient().auth.signInWithPassword({
      email: String(data.get("email")).trim(),
      password: String(data.get("password")),
    });

    if (error) {
      setError(
        error.code === "invalid_credentials"
          ? "Wrong email or password."
          : "Couldn’t log in. Please try again.",
      );
      setPending(false);
      return;
    }

    window.location.replace("/");
  }

  return (
    <form method="post" onSubmit={handleSubmit} className="mt-12">
      {fields.map((field) => (
        <label
          key={field.name}
          className="mb-6 block border-b border-hairline pb-2 transition-colors focus-within:border-ink"
        >
          <span className="block text-sm text-muted">{field.label}</span>
          <input
            name={field.name}
            type={field.name}
            autoComplete={field.autoComplete}
            required
            className="w-full bg-transparent text-xl outline-none"
          />
        </label>
      ))}
      <p role="alert" className="min-h-6 text-base italic">
        {error}
      </p>
      <button
        type="submit"
        disabled={pending}
        className="mt-4 w-full rounded-full bg-ink py-3 text-base text-paper disabled:opacity-50 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-ink"
      >
        {pending ? "Logging in…" : "Log in"}
      </button>
    </form>
  );
}
