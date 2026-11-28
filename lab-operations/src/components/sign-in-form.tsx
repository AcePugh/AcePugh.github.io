"use client";

import { FormEvent, useState } from "react";
import { signIn } from "next-auth/react";

export function SignInForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"magic" | "password">("magic");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    setMessage(null);

    try {
      if (mode === "magic") {
        const result = await signIn("resend", {
          email: email.trim().toLowerCase(),
          redirect: false,
          callbackUrl: "/app",
        });
        if (result?.error) {
          setError(
            "Could not send sign-in link. Ask an admin to invite this email first.",
          );
        } else {
          setMessage(
            "If this email is invited, a magic link was sent (or printed in the server console in local/dev).",
          );
        }
      } else {
        const result = await signIn("credentials", {
          email: email.trim().toLowerCase(),
          password,
          redirect: false,
          callbackUrl: "/app",
        });
        if (result?.error) {
          setError("Invalid email or password.");
        } else if (result?.url) {
          window.location.href = result.url;
        }
      }
    } catch {
      setError("Something went wrong. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mx-auto w-full max-w-md space-y-4">
      <div className="flex gap-2 text-sm">
        <button
          type="button"
          onClick={() => setMode("magic")}
          className={`rounded px-3 py-1 ${
            mode === "magic"
              ? "bg-[var(--accent)] text-white"
              : "bg-[var(--accent-soft)]"
          }`}
        >
          Magic link
        </button>
        <button
          type="button"
          onClick={() => setMode("password")}
          className={`rounded px-3 py-1 ${
            mode === "password"
              ? "bg-[var(--accent)] text-white"
              : "bg-[var(--accent-soft)]"
          }`}
        >
          Password
        </button>
      </div>

      <label className="block space-y-1 text-sm">
        <span>Email</span>
        <input
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="w-full rounded border border-[var(--border)] bg-white px-3 py-2"
          autoComplete="email"
        />
      </label>

      {mode === "password" ? (
        <label className="block space-y-1 text-sm">
          <span>Password</span>
          <input
            type="password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="w-full rounded border border-[var(--border)] bg-white px-3 py-2"
            autoComplete="current-password"
          />
        </label>
      ) : null}

      {error ? (
        <p className="text-sm text-red-700" role="alert">
          {error}
        </p>
      ) : null}
      {message ? (
        <p className="text-sm text-[var(--accent)]" role="status">
          {message}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded bg-[var(--accent)] px-3 py-2 text-sm font-medium text-white disabled:opacity-60"
      >
        {pending
          ? "Working…"
          : mode === "magic"
            ? "Email magic link"
            : "Sign in"}
      </button>
    </form>
  );
}
