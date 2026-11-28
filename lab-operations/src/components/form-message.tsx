"use client";

export function FormMessage({ error }: { error?: string | null }) {
  if (!error) return null;
  return (
    <p className="text-sm text-red-700" role="alert">
      {error}
    </p>
  );
}
