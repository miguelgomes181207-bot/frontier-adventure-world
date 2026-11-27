import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CLASS_ATTRIBUTES, CLASSES, ITEMS, RACE_ATTRIBUTES, RACES, STARTING_GOLD, cartTotal } from "@/game/data";

const SLOTS = [1, 2] as const;

const charactersQuery = {
  queryKey: ["characters"],
  queryFn: async () => {
    const { data, error } = await supabase.from("characters").select("*").order("slot");
    if (error) throw error;
    return data;
  },
};

export const Route = createFileRoute("/_authenticated/jornada")({
  head: () => ({
    meta: [
      { title: "Sua jornada — Frontier" },
      { name: "description", content: "Crie e equipe seu herói." },
      { property: "og:title", content: "Sua jornada — Frontier" },
      { property: "og:description", content: "Crie e equipe seu herói." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(charactersQuery),
  component: Jornada,
});

function Shell({ children, lab = true }: { children: React.ReactNode; lab?: boolean }) {
  const navigate = useNavigate();
  const qc = useQueryClient();
  async function sair() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }
  return (
    <main className={`min-h-screen ${lab ? "lab" : ""}`}>
      <div className="mx-auto max-w-5xl px-6 py-10">
      <header className="mb-10 flex items-center justify-between">
        <span className="font-display text-xl text-gold">Frontier</span>
        <Button variant="ghost" size="sm" onClick={sair}>Sair</Button>
      </header>
      {children}
      </div>
    </main>
  );
}

function Jornada() {
  const { data: saves } = useSuspenseQuery(charactersQuery);
  const [slot, setSlot] = useState<number | null>(null);
  const navigate = useNavigate();
  const qc = useQueryClient();
  const remove = useMutation({
    mutationFn: async (n: number) => {
      const { error } = await supabase.from("characters").delete().eq("slot", n);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["characters"] }),
  });

  if (slot !== null) {
    const hero = saves.find((h) => h.slot === slot);
    if (!hero) return <Shell><Creator slot={slot} onBack={() => navigate({ to: "/" })} /></Shell>;
    const race = RACES.find((r) => r.id === hero.race);
    const cls = CLASSES.find((c) => c.id === hero.class);
    return (
      <Shell lab={false}>
        <Button asChild variant="outline" size="sm" className="mb-6"><Link to="/">← Voltar à tela inicial</Link></Button>
        <div className="rounded border bg-card p-8">
          <p className="font-display text-sm tracking-widest text-muted-foreground">SEU HERÓI · SAVE {slot}</p>
          <h1 className="mt-2 font-display text-4xl text-gold">{hero.name}</h1>
          <p className="mt-1 text-lg">{race?.name ?? hero.race} · {cls?.name ?? hero.class}</p>
          <p className="mt-6">Ouro guardado: <strong className="text-gold">{hero.gold}</strong></p>
          <p className="mt-4 font-display text-sm tracking-widest text-muted-foreground">EQUIPAMENTO</p>
          <ul className="mt-2 list-disc pl-5">
            {hero.items.length === 0 && <li>Nada além da roupa do corpo.</li>}
            {hero.items.map((id) => <li key={id}>{ITEMS.find((i) => i.id === id)?.name ?? id}</li>)}
          </ul>
          <p className="mt-8 text-muted-foreground">O mundo ainda está sendo forjado. Em breve: modo solo e multiplayer.</p>
        </div>
      </Shell>
    );
  }

  return (
    <Shell>
      <p className="font-sans text-sm tracking-[0.3em] text-muted-foreground">CÂPSULAS DE CRIAÇÃO</p>
      <h1 className="glow-text mt-2 font-display text-3xl uppercase text-gold md:text-4xl">Escolha um save</h1>
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {SLOTS.map((n) => {
          const hero = saves.find((h) => h.slot === n);
          const race = hero && RACES.find((r) => r.id === hero.race);
          const cls = hero && CLASSES.find((c) => c.id === hero.class);
          return (
            <div key={n} className="flex flex-col overflow-hidden rounded border bg-card">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3 border-b bg-accent/40 p-4">
                <div className="min-w-0 text-sm">
                  <div className="font-display text-xs tracking-widest text-muted-foreground">SAVE {n}</div>
                  {hero ? (
                    <>
                      <div className="truncate font-display text-lg text-gold">{hero.name}</div>
                      <div className="text-muted-foreground">{race?.name ?? hero.race} · {cls?.name ?? hero.class} · {hero.gold} ouro</div>
                    </>
                  ) : (
                    <div className="text-muted-foreground">Cápsula vazia</div>
                  )}
                </div>
                {hero && (
                  <Button variant="destructive" size="sm" className="shrink-0" disabled={remove.isPending}
                    onClick={() => { if (confirm(`Apagar o save ${n} (${hero.name})? Isso não pode ser desfeito.`)) remove.mutate(n); }}>
                    Apagar
                  </Button>
                )}
              </div>
              <button type="button" onClick={() => setSlot(n)}
                className="grid min-h-48 grow place-items-center p-6 text-center transition-colors hover:bg-accent/60">
                {hero ? (
                  <span className="font-display tracking-widest text-gold">CONTINUAR JORNADA →</span>
                ) : (
                  <span>
                    <span className="mx-auto mb-3 grid size-14 place-items-center rounded-full border border-dashed border-primary text-3xl text-gold">+</span>
                    <span className="font-display tracking-widest">CRIAR NOVO SER</span>
                  </span>
                )}
              </button>
            </div>
          );
        })}
      </div>
      {remove.error && <p className="mt-4 text-destructive">Não foi possível apagar o save. Tente novamente.</p>}
    </Shell>
  );
}

function Choice({ active, onClick, title, sub, desc }: { active: boolean; onClick: () => void; title: string; sub?: string; desc: string }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={active}
      className={`rounded border p-5 text-left transition-colors ${active ? "border-gold bg-accent" : "bg-card hover:bg-accent/60"}`}>
      <div className="font-display text-lg text-gold">{title}</div>
      {sub && <div className="text-sm text-foreground/80">{sub}</div>}
      <div className="mt-2 text-muted-foreground">{desc}</div>
    </button>
  );
}

function Creator({ slot, onBack }: { slot: number; onBack: () => void }) {
  const qc = useQueryClient();
  const [step, setStep] = useState(0);
  const [race, setRace] = useState("");
  const [cls, setCls] = useState("");
  const [name, setName] = useState("");
  const [cart, setCart] = useState<string[]>([]);
  const spent = cartTotal(cart);
  const left = STARTING_GOLD - spent;

  const create = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.rpc("create_character", { _slot: slot, _name: name, _race: race, _class: cls, _items: cart });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["characters"] }),
  });

  const toggle = (id: string, price: number) =>
    setCart((c) => (c.includes(id) ? c.filter((x) => x !== id) : price <= left ? [...c, id] : c));

  const titles = ["Escolha sua raça", "Escolha sua classe", "Loja de Suprimentos"];
  return (
    <section>
      <p className="font-display text-sm tracking-widest text-muted-foreground">SAVE {slot} · PASSO {step + 1} DE 3</p>
      <h1 className="mt-2 font-display text-4xl text-gold">{titles[step]}</h1>
      <p className="mt-2 text-muted-foreground">Esta escolha é feita uma única vez para este save. Pense bem.</p>

      {step === 0 && (
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {RACES.map((r) => (
            <Choice
              key={r.id}
              active={race === r.id}
              onClick={() => setRace(r.id)}
              title={r.name}
              sub={RACE_ATTRIBUTES.map((attribute) => `${r.attributes[attribute.id]} ${attribute.label}`).join(" · ")}
              desc={r.description}
            />
          ))}
        </div>
      )}
      {step === 1 && (
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {CLASSES.map((c) => <Choice key={c.id} active={cls === c.id} onClick={() => setCls(c.id)} title={c.name} sub={CLASS_ATTRIBUTES.map((a) => `${c.attributes[a.id]} ${a.label}`).join(" · ") + (c.weapons.length ? " — Afinidade: " + c.weapons.map((w) => ITEMS.find((i) => i.id === w)?.name).join(", ") : " — Luta desarmado")} desc={c.desc} />)}
        </div>
      )}
      {step === 2 && (
        <div className="mt-8">
          <label className="block max-w-sm">
            <span className="font-display text-sm tracking-widest">NOME DO HERÓI</span>
            <Input className="mt-2" value={name} maxLength={24} onChange={(e) => setName(e.target.value)} />
          </label>
          <p className="mt-6 text-lg">Ouro: <strong className="text-gold">{left}</strong> / {STARTING_GOLD} — o que sobrar fica guardado para outras lojas.</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {ITEMS.map((i) => {
              const inCart = cart.includes(i.id);
              const cant = !inCart && i.price > left;
              return (
                <button key={i.id} type="button" disabled={cant} aria-pressed={inCart} onClick={() => toggle(i.id, i.price)}
                  className={`rounded border p-4 text-left disabled:opacity-40 ${inCart ? "border-gold bg-accent" : "bg-card hover:bg-accent/60"}`}>
                  <div className="text-xs uppercase tracking-widest text-muted-foreground">{i.type}</div>
                  <div className="font-display">{i.name}</div>
                  <div className="text-gold">{i.price} ouro{i.bonus && ` · ${i.bonus}`}</div>
                  <div className="mt-1 text-xs text-muted-foreground">{i.desc}</div>
                  {CLASSES.find((c) => c.id === cls)?.weapons.some((w: string) => w === i.id) && <div className="text-xs text-gold">★ Afinidade da sua classe</div>}
                </button>
              );
            })}
          </div>
          {create.error && <p className="mt-4 text-destructive">Não foi possível criar o herói. Tente novamente.</p>}
        </div>
      )}

      <div className="mt-10 flex gap-3">
        <Button variant="outline" onClick={() => (step > 0 ? setStep(step - 1) : onBack())}>Voltar</Button>
        {step < 2 ? (
          <Button disabled={step === 0 ? !race : !cls} onClick={() => setStep(step + 1)}>Continuar</Button>
        ) : (
          <Button disabled={name.trim().length < 2 || create.isPending} onClick={() => create.mutate()}>
            Iniciar jornada
          </Button>
        )}
      </div>
    </section>
  );
}
