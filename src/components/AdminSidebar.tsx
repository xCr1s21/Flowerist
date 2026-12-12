import Link from "next/link";

export function AdminSidebar({ active }: { active: "flowers" | "notifications" }) {
  return (
    <aside className="border-r-2 border-[#30281f] bg-[#fffaf0] px-7 py-5">
      <div className="mb-8 text-[10px] font-bold">🌼 PANEL ADMIN</div>
      <nav className="space-y-2 text-[8px]" aria-label="Administración">
        <Link
          href="/admin"
          aria-current={active === "flowers" ? "page" : undefined}
          className={`block border-2 border-[#30281f] px-3 py-2 text-center font-bold ${
            active === "flowers" ? "bg-[#7eae59] text-white" : ""
          }`}
        >
          FLORES
        </Link>
        <Link
          href="/admin/notifications"
          aria-current={active === "notifications" ? "page" : undefined}
          className={`block border-2 border-[#30281f] px-3 py-2 text-center font-bold ${
            active === "notifications" ? "bg-[#7eae59] text-white" : ""
          }`}
        >
          AVISOS
        </Link>
      </nav>
    </aside>
  );
}
