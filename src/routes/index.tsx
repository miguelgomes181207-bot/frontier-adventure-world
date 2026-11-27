import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Crônicas Sombrias — RPG de fantasia sombria" },
      { name: "description", content: "Escolha sua raça e classe, equipe-se e comece sua jornada." },
      { property: "og:title", content: "Crônicas Sombrias" },
      { property: "og:description", content: "Escolha sua raça e classe, equipe-se e comece sua jornada." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[radial-gradient(ellipse_at_center,var(--card),var(--background)_70%)] px-6 text-center">
      <p className="font-display text-sm tracking-[0.4em] text-muted-foreground">UM RPG DE FANTASIA SOMBRIA</p>
      <h1 className="mt-4 font-display text-5xl font-bold text-gold md:text-7xl">Crônicas Sombrias</h1>
      <p className="mt-6 max-w-xl text-lg text-muted-foreground">
        O reino caiu. Escolha quem você será, sozinho ou com outros, e escreva sua lenda nas cinzas.
      </p>
      <Button asChild size="lg" className="mt-10 font-display tracking-widest">
        <Link to="/jornada">Iniciar jornada</Link>
      </Button>
    </main>
  );
}
