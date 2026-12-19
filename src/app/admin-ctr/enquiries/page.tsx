import type { Metadata } from "next";
import AdminGuard from "@/components/admin/AdminGuard";
import { listEnquiries } from "@/lib/repo";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Enquiries" };

export default async function EnquiriesPage() {
  const enquiries = await listEnquiries();
  return (
    <AdminGuard>
      <div className="mb-5">
        <h1 className="font-display text-2xl font-semibold text-maroon">Enquiries</h1>
        <p className="text-sm text-muted">{enquiries.length} received</p>
      </div>
      <div className="overflow-x-auto rounded-md border border-charcoal/10">
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Phone</th>
              <th>Function</th>
              <th>Message</th>
              <th>Received</th>
            </tr>
          </thead>
          <tbody>
            {enquiries.map((enquiry) => (
              <tr key={enquiry.id}>
                <td className="font-semibold">{enquiry.name}</td>
                <td>
                  <a href={`tel:${enquiry.phone.replace(/[^+\d]/g, "")}`} className="text-maroon hover:underline">
                    {enquiry.phone}
                  </a>
                </td>
                <td>{enquiry.function_type || "—"}</td>
                <td className="max-w-xs text-sm text-muted">{enquiry.message || "—"}</td>
                <td className="whitespace-nowrap text-xs text-muted">
                  {formatDate(enquiry.created_at)}
                </td>
              </tr>
            ))}
            {enquiries.length === 0 && (
              <tr>
                <td colSpan={5} className="py-10 text-center text-sm text-muted">
                  No enquiries yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </AdminGuard>
  );
}
