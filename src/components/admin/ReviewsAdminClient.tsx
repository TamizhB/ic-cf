"use client";

import { useCallback, useEffect, useState } from "react";
import type { Review } from "@/lib/types";

interface ReviewsAdminClientProps {
  initial: Review[];
}

export default function ReviewsAdminClient({ initial }: ReviewsAdminClientProps) {
  const [reviews, setReviews] = useState<Review[]>(initial);
  const [busy, setBusy] = useState(false);
  const [statusFilter, setStatusFilter] = useState<"all" | "pending" | "approved" | "rejected">(
    "pending",
  );

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/reviews", { credentials: "include" });
    const data = await res.json() as any;
    if (res.ok) setReviews(data.reviews || []);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function patch(id: number, patch: Partial<Review>) {
    setBusy(true);
    try {
      const res = await fetch("/api/admin/reviews", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...patch }),
      });
      if (res.ok) await load();
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: number) {
    setBusy(true);
    try {
      const res = await fetch("/api/admin/reviews", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (res.ok) await load();
    } finally {
      setBusy(false);
    }
  }

  const shown = reviews.filter((r) => statusFilter === "all" || r.status === statusFilter);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1">
          {(["pending", "approved", "rejected"] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatusFilter(s)}
              className={`rounded px-3 py-1.5 text-sm ${statusFilter === s ? "bg-maroon text-ivory" : "text-muted hover:bg-maroon/10"}`}
            >
              {s[0].toUpperCase() + s.slice(1)}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setStatusFilter("all")}
            className={`rounded px-3 py-1.5 text-sm ${statusFilter === "all" ? "bg-maroon text-ivory" : "text-muted hover:bg-maroon/10"}`}
          >
            All
          </button>
        </div>
        <p className="text-sm text-muted">{reviews.length} total</p>
      </div>

      <div className="overflow-x-auto rounded-md border border-charcoal/10">
        <table className="table">
          <thead>
            <tr>
              <th>Review</th>
              <th>Rating</th>
              <th>Status</th>
              <th>Featured</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              <tr key={r.id}>
                <td>
                  <div className="font-semibold">{r.name}</div>
                  {r.location && <div className="text-xs text-muted">{r.location}</div>}
                  <div className="mt-1 max-w-sm text-sm text-muted">{r.text}</div>
                  <div className="mt-1 text-xs text-muted">{new Date(r.created_at).toLocaleDateString()}</div>
                </td>
                <td>{"★".repeat(r.rating)}</td>
                <td>
                  <span className={`badge ${r.status === "approved" ? "badge-published" : r.status === "pending" ? "" : "badge-draft"}`}>
                    {r.status}
                  </span>
                </td>
                <td>
                  <input
                    type="checkbox"
                    checked={r.is_featured}
                    onChange={(e) => patch(r.id, { is_featured: e.target.checked })}
                    className="h-4 w-4 accent-[var(--c-primary)]"
                  />
                </td>
                <td className="whitespace-nowrap">
                  {r.status !== "approved" ? (
                    <button type="button" className="btn btn-outline px-2 py-1 text-xs" disabled={busy} onClick={() => patch(r.id, { status: "approved" })}>
                      Approve
                    </button>
                  ) : (
                    <button type="button" className="btn btn-outline px-2 py-1 text-xs" disabled={busy} onClick={() => patch(r.id, { status: "rejected" })}>
                      Reject
                    </button>
                  )}{" "}
                  <button type="button" className="btn btn-ghost px-2 py-1 text-xs text-red-700!" disabled={busy} onClick={() => remove(r.id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {shown.length === 0 && (
              <tr>
                <td colSpan={5} className="py-10 text-center text-sm text-muted">
                  No reviews in this state.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
