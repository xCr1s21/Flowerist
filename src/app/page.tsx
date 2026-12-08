import { FlowerSender } from "@/components/FlowerSender";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-16">
      <header className="mb-10 max-w-2xl">
        <a href="/login" className="mb-5 inline-block text-sm font-semibold text-berry hover:underline">
          Administración →
        </a>
        <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">Regala un recuerdo</h1>
        <p className="mt-3 text-lg text-muted">
          Elige una flor, personaliza el recuerdo y genera un código QR para compartirlo.
        </p>
      </header>
      <FlowerSender />
    </main>
  );
}
