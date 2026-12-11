import PanelEnter from "@/components/admin/motion/PanelEnter";

// Re-mounts on every admin page change, so each page's cards animate in.
export default function PanelTemplate({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <PanelEnter />
    </>
  );
}
