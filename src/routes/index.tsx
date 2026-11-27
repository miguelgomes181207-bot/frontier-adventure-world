import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Crônicas Sombrias — Laboratório de Criação" },
      { name: "description", content: "Antes do reino, o laboratório: crie o ser que você será e comece sua jornada." },
      { property: "og:title", content: "Crônicas Sombrias" },
      { property: "og:description", content: "Antes do reino, o laboratório: crie o ser que você será." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <main className="lab relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 text-center">
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="animate-lab-scan h-1/3 w-full bg-linear-to-b from-transparent via-primary/10 to-transparent" />
      </div>
      <div aria-hidden className="relative mb-10 grid size-44 place-items-center">
        <div className="animate-lab-pulse absolute inset-0 rounded-full border border-primary/60 shadow-[0_0_60px_var(--primary)]" />
        <div className="absolute inset-5 rounded-full border border-dashed border-primary/40" />
        <div className="size-16 rounded-full bg-primary/30 blur-md" />
        <div className="absolute size-6 rounded-full bg-primary" />
      </div>
      <p className="font-sans text-sm tracking-[0.4em] text-muted-foreground">CÂMARA DE GÊNESE · SETOR 07</p>
      <h1 className="glow-text mt-4 font-display text-4xl font-black uppercase text-gold md:text-6xl">Crônicas Sombrias</h1>
      <p className="mt-6 max-w-xl text-lg text-muted-foreground">
        Você ainda não está no reino. Aqui, entre tubos e luz fria, um novo ser está prestes a ganhar vida. Esse ser é você.
      </p>
      <Button asChild size="lg" className="mt-10 font-display tracking-widest shadow-[0_0_30px_var(--primary)]">
        <Link to="/jornada">Iniciar criação</Link>
      </Button>
      <p className="mt-8 font-sans text-xs tracking-widest text-muted-foreground">STATUS: AGUARDANDO MATÉRIA-PRIMA</p>
    </main>
  );
}
