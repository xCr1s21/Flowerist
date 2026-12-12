import { FlowerSender } from "@/components/FlowerSender";
import { FloristSessionActions } from "@/components/FloristSessionActions";
import { cookies } from "next/headers";

export default async function Home() {
  const authenticated = Boolean((await cookies()).get("flower_florist_token")?.value);

  return (
    <main className="min-h-screen bg-[#fbf7ed]">
      <header className="flex h-[54px] items-center justify-between border-b-2 border-[#30281f] bg-[#fffaf0] px-8">
        <a href="/" className="flex items-center gap-2 font-bold text-[#3e3428]">
          <span className="text-xl text-[#d79b32]">⚘</span>
          <span>INVENTARIO DE RECUERDOS</span>
        </a>
        <div className="flex items-center gap-2">
          <FloristSessionActions authenticated={authenticated} />
        </div>
      </header>
      <FlowerSender authenticated={authenticated} />
    </main>
  );
}
