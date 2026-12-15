"use client";

import { FormEvent, useMemo, useState } from "react";
import { Role } from "@prisma/client";
import { roleLabel } from "@/lib/role-labels";

export type PersonRow = {
  id: string;
  email: string;
  name: string | null;
  role: Role;
  invitedAt: string;
  lastSeenAt: string | null;
  revokedAt: string | null;
};

const roles: Role[] = [Role.ADMIN, Role.EDITOR, Role.VIEWER];

function formatDate(value: string | null) {
  if (!value) return "—";
  return new Date(value).toLocaleString();
}

export function PeopleManager({ initialUsers }: { initialUsers: PersonRow[] }) {
  const [users, setUsers] = useState(initialUsers);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState<Role>(Role.VIEWER);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const sorted = useMemo(
    () =>
      [...users].sort((a, b) => {
        if (Boolean(a.revokedAt) !== Boolean(b.revokedAt)) {
          return a.revokedAt ? 1 : -1;
        }
        return a.email.localeCompare(b.email);
      }),
    [users],
  );

  async function invite(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      const response = await fetch("/api/people", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, name: name || undefined, role }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "Invite failed");
        return;
      }
      setUsers((current) => {
        const without = current.filter((user) => user.id !== data.user.id);
        return [data.user, ...without];
      });
      setEmail("");
      setName("");
      setRole(Role.VIEWER);
    } catch {
      setError("Invite failed");
    } finally {
      setPending(false);
    }
  }

  async function updateRole(id: string, nextRole: Role) {
    setError(null);
    const response = await fetch(`/api/people/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role: nextRole }),
    });
    const data = await response.json();
    if (!response.ok) {
      setError(data.error || "Could not update role");
      return;
    }
    setUsers((current) =>
      current.map((user) => (user.id === id ? data.user : user)),
    );
  }

  async function revoke(id: string) {
    setError(null);
    const response = await fetch(`/api/people/${id}`, { method: "DELETE" });
    const data = await response.json();
    if (!response.ok) {
      setError(data.error || "Could not revoke access");
      return;
    }
    setUsers((current) =>
      current.map((user) => (user.id === id ? data.user : user)),
    );
  }

  return (
    <div className="space-y-8">
      <form
        onSubmit={invite}
        className="grid gap-3 rounded border border-[var(--border)] bg-[var(--panel)] p-4 md:grid-cols-4"
      >
        <label className="space-y-1 text-sm md:col-span-2">
          <span>Invite email</span>
          <input
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="w-full rounded border border-[var(--border)] bg-white px-3 py-2"
          />
        </label>
        <label className="space-y-1 text-sm">
          <span>Name (optional)</span>
          <input
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            className="w-full rounded border border-[var(--border)] bg-white px-3 py-2"
          />
        </label>
        <label className="space-y-1 text-sm">
          <span>Role</span>
          <select
            value={role}
            onChange={(event) => setRole(event.target.value as Role)}
            className="w-full rounded border border-[var(--border)] bg-white px-3 py-2"
          >
            {roles.map((value) => (
              <option key={value} value={value}>
                {roleLabel(value)}
              </option>
            ))}
          </select>
        </label>
        <div className="md:col-span-4">
          <button
            type="submit"
            disabled={pending}
            className="rounded bg-[var(--accent)] px-3 py-2 text-sm font-medium text-white disabled:opacity-60"
          >
            {pending ? "Inviting…" : "Invite"}
          </button>
        </div>
      </form>

      {error ? (
        <p className="text-sm text-red-700" role="alert">
          {error}
        </p>
      ) : null}

      <div className="overflow-x-auto rounded border border-[var(--border)]">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-[var(--panel)] text-[var(--muted)]">
            <tr>
              <th className="px-3 py-2 font-medium">Email</th>
              <th className="px-3 py-2 font-medium">Name</th>
              <th className="px-3 py-2 font-medium">Role</th>
              <th className="px-3 py-2 font-medium">Invited</th>
              <th className="px-3 py-2 font-medium">Last seen</th>
              <th className="px-3 py-2 font-medium">Status</th>
              <th className="px-3 py-2 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((user) => (
              <tr key={user.id} className="border-t border-[var(--border)]">
                <td className="px-3 py-2">{user.email}</td>
                <td className="px-3 py-2">{user.name || "—"}</td>
                <td className="px-3 py-2">
                  {user.revokedAt ? (
                    roleLabel(user.role)
                  ) : (
                    <select
                      value={user.role}
                      onChange={(event) =>
                        updateRole(user.id, event.target.value as Role)
                      }
                      className="rounded border border-[var(--border)] bg-white px-2 py-1"
                    >
                      {roles.map((value) => (
                        <option key={value} value={value}>
                          {roleLabel(value)}
                        </option>
                      ))}
                    </select>
                  )}
                </td>
                <td className="px-3 py-2">{formatDate(user.invitedAt)}</td>
                <td className="px-3 py-2">{formatDate(user.lastSeenAt)}</td>
                <td className="px-3 py-2">
                  {user.revokedAt ? "Revoked" : "Active"}
                </td>
                <td className="px-3 py-2">
                  {user.revokedAt ? (
                    <span className="text-[var(--muted)]">—</span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => revoke(user.id)}
                      className="rounded border border-[var(--border)] px-2 py-1 hover:bg-[var(--accent-soft)]"
                    >
                      Revoke
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
