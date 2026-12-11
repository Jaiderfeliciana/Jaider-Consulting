import Sidebar from "@/components/admin/Sidebar";
import AdminIntro from "@/components/admin/motion/AdminIntro";
import { requireAdmin } from "@/lib/admin/auth";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  return (
    <>
    <AdminIntro name={user.name} />
    <div className="panel">
      <Sidebar user={{ name: user.name, initials: user.initials, role: user.role }} />
      <main className="panel-main">{children}</main>
    </div>
    </>
  );
}
