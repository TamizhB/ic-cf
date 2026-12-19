import type { Metadata } from "next";
import AdminGuard from "@/components/admin/AdminGuard";
import ReviewsAdminClient from "@/components/admin/ReviewsAdminClient";
import { listAllReviews } from "@/lib/repo";

export const metadata: Metadata = { title: "Reviews" };

export default async function AdminReviewsPage() {
  const reviews = await listAllReviews();
  return (
    <AdminGuard>
      <div className="mb-5">
        <h1 className="font-display text-2xl font-semibold text-maroon">Reviews</h1>
        <p className="text-sm text-muted">Approve and feature the best customer reviews.</p>
      </div>
      <ReviewsAdminClient initial={reviews} />
    </AdminGuard>
  );
}
