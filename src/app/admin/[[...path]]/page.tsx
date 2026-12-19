import { redirect } from "next/navigation";
export default async function AdminRedirect({ params }: { params: Promise<{ path?: string[] }> }) {
  const { path } = await params;
  const rest = path?.length ? "/" + path.join("/") : "";
  redirect("/admin-ctr" + rest);
}
