import type { Metadata } from "next";
import { redirect } from "next/navigation";
import LoginForm from "@/components/admin/LoginForm";
import { isAuthed } from "@/lib/auth";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Admin sign in",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  if (await isAuthed()) redirect("/admin-ctr-ctr");
  const settings = await getSettings();
  return (
    <div className="flex min-h-screen items-center justify-center bg-ivory px-4">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-gold/70 bg-maroon font-display text-2xl text-gold">
            {settings.shop_name.trim().charAt(0).toUpperCase() || "A"}
          </span>
          <h1 className="mt-4 font-display text-2xl font-semibold text-maroon">
            {settings.shop_name}
          </h1>
          <p className="mt-1 text-sm text-muted">Admin area</p>
        </div>
        <div className="rounded-md border border-gold/40 bg-white/80 p-6 shadow-sm">
          <LoginForm />
        </div>
        <p className="mt-4 text-center text-xs text-muted">
          Not linked from the public site. Please keep this URL private.
        </p>
      </div>
    </div>
  );
}
