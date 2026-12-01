import { PageHead } from "@/components/admin/Bits";
import QrMaker from "@/components/admin/QrMaker";
import { requireAdmin } from "@/lib/admin/auth";

export default async function QrPage() {
  await requireAdmin();
  return (
    <>
      <PageHead icon="qr" title="QR codes" sub="Make a QR code for any of your links, in your brand style, and download it to post." />
      <QrMaker />
    </>
  );
}
