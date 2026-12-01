import { AdminShell } from "../../components/admin/AdminShell";
import { requireAdmin } from "../../lib/admin/server";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return <AdminShell>{children}</AdminShell>;
}
