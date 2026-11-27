import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Slider } from "@/components/ui/slider";
import { LANGS, T, useSettings } from "@/game/settings";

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
  const [settings, update] = useSettings();
  const [open, setOpen] = useState(false);
  const t = T[settings.lang];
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
      <p className="font-sans text-sm tracking-[0.4em] text-muted-foreground">{t.tagline}</p>
      <h1 className="glow-text mt-4 font-display text-4xl font-black uppercase text-gold md:text-6xl">Crônicas Sombrias</h1>
      <p className="mt-6 max-w-xl text-lg text-muted-foreground">
        {t.intro}
      </p>
      <nav className="mt-10 flex w-full max-w-xs flex-col gap-3">
        <Button asChild size="lg" className="font-display tracking-widest shadow-[0_0_30px_var(--primary)]">
          <Link to="/jornada">{t.play}</Link>
        </Button>
        <Button size="lg" variant="outline" className="font-display tracking-widest" onClick={() => setOpen(true)}>
          {t.settings}
        </Button>
      </nav>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="lab border-primary/50">
          <DialogHeader><DialogTitle className="font-display tracking-widest text-gold">{t.settings}</DialogTitle></DialogHeader>
          <div className="space-y-6 text-left">
            {(["music", "sfx"] as const).map((k) => (
              <div key={k}>
                <div className="mb-2 flex justify-between text-sm"><span>{t[k]}</span><span className="text-gold">{settings[k]}%</span></div>
                <Slider aria-label={t[k]} value={[settings[k]]} max={100} step={5} onValueChange={([v]) => update({ [k]: v })} />
              </div>
            ))}
            <div>
              <div className="mb-2 text-sm">{t.language}</div>
              <div className="grid grid-cols-3 gap-2">
                {LANGS.map((l) => (
                  <Button key={l.id} size="sm" variant={settings.lang === l.id ? "default" : "outline"} aria-pressed={settings.lang === l.id} onClick={() => update({ lang: l.id })}>{l.label}</Button>
                ))}
              </div>
            </div>
            <Button className="w-full" onClick={() => setOpen(false)}>{t.close}</Button>
          </div>
        </DialogContent>
      </Dialog>
      <p className="mt-8 font-sans text-xs tracking-widest text-muted-foreground">{t.status}</p>
    </main>
  );
}
