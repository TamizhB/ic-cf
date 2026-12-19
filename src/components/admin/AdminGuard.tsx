import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { isAuthed } from "@/lib/auth";
import AdminNav from "./AdminNav";

export default async function AdminGuard({
  children,
}: {
  children: ReactNode;
}) {
  if (!(await isAuthed())) redirect("/admin-ctr-ctr/login");
  return (
    <div className="admin-shell">
      <AdminNav />
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">{children}</div>
    </div>
  );
}
