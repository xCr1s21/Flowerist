import { FlowerSender } from "@/components/FlowerSender";
import { FloristSessionActions } from "@/components/FloristSessionActions";
import { cookies } from "next/headers";

export default async function Home() {
  const authenticated = Boolean((await cookies()).get("flower_florist_token")?.value);

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-16">
      <header className="mb-10 max-w-2xl">
        <div className="mb-5 flex flex-wrap items-center gap-x-6 gap-y-3">
          <FloristSessionActions authenticated={authenticated} />
          <a href="/login" className="text-sm font-semibold text-berry hover:underline">
            Administración →
          </a>
        </div>
        <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">Regala un recuerdo</h1>
        <p className="mt-3 text-lg text-muted">
          Elige una flor, personaliza el recuerdo y genera un código QR para compartirlo.
        </p>
      </header>
      <FlowerSender authenticated={authenticated} />
    </main>
  );
}
