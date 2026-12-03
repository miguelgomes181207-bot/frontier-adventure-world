import { Link } from '@tanstack/react-router';
import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Backpack, BookOpen, Coins, Compass, Map, MessageCircle, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { CityAtlas } from './city-atlas';
import { CLASSES, ITEMS, RACES } from './data';
import { FOREST_LOCATIONS, KINGDOM_LOCATIONS, LOCATIONS, SPAWN, type Location, type Point } from './kingdom-map';
import { FOREST_TOP } from './city-layout';
import type { KingdomControls } from './kingdom-engine';
import { normalizeAppearance } from './appearance';
import { CharacterSprite } from './character-sprite';
import { HeroPanel } from './hero-panel';
import { supabase } from '@/integrations/supabase/client';
import { useQueryClient } from '@tanstack/react-query';
import type { Tables } from '@/integrations/supabase/types';

type Hero = Tables<'characters'>;
type Panel = 'atlas' | 'inventory' | 'journal' | null;

export function KingdomView({ hero }: { hero: Hero }) {
  const host = useRef<HTMLDivElement>(null);
  const controls = useRef<KingdomControls>({ direction: { x: 0, y: 0 }, paused: false, destination: null });
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [near, setNear] = useState<Location | null>(null);
  const [position, setPosition] = useState<Point>(SPAWN);
  const [dialogue, setDialogue] = useState<Location | null>(null);
  const visited = hero.visited;
  const qc = useQueryClient();
  const [panel, setPanel] = useState<Panel>(null);
  const race = RACES.find(r => r.id === hero.race);
  const cls = CLASSES.find(c => c.id === hero.class);
  const interact = (location: Location) => {
    controls.current.direction = { x: 0, y: 0 };
    setDialogue(location);
    if (!hero.visited.includes(location.id)) void supabase.rpc('complete_location', { _slot: hero.slot, _location: location.id }).then(({ error }) => { if (!error) void qc.invalidateQueries({ queryKey: ['characters'] }); });
  };
  const interaction = useRef(interact);
  interaction.current = interact;

  useEffect(() => {
    let disposed = false;
    let destroy: (() => void) | undefined;
    setLoaded(false); setFailed(false);
    import('./kingdom-engine').then(({ mountKingdom }) => {
      if (disposed || !host.current) return;
      destroy = mountKingdom(host.current, controls.current, {
        ready: () => { if (!disposed) setLoaded(true); },
        error: () => { if (!disposed) setFailed(true); },
        position: (point, location) => { if (!disposed) { setPosition(point); setNear(location); } },
        interact: location => interaction.current(location),
      }, { race: hero.race, appearance: normalizeAppearance(hero.race, hero.appearance) });
    }).catch(() => { if (!disposed) setFailed(true); });
    return () => { disposed = true; destroy?.(); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt, hero.race, JSON.stringify(hero.appearance)]);
  useEffect(() => {
    controls.current.paused = panel !== null || dialogue !== null;
    controls.current.direction = { x: 0, y: 0 };
  }, [panel, dialogue]);
  useEffect(() => {
    const stop = () => { controls.current.direction = { x: 0, y: 0 }; };
    window.addEventListener('blur', stop);
    return () => window.removeEventListener('blur', stop);
  }, []);

  const goTo = (location: Location) => {
    setPanel(null);
    controls.current.destination = location;
  };
  const journalGroup = (title: string, locations: readonly Location[]) => {
    const count = locations.filter(location => visited.includes(location.id)).length;
    return <section>
      <div className="flex items-center justify-between gap-3 border-b border-border pb-2"><h3 className="font-display text-gold">{title}</h3><span className="text-sm text-muted-foreground">{count}/{locations.length} · bônus de 1000 XP</span></div>
      <ul className="divide-y">{locations.map(location => <li key={location.id} className="flex items-center justify-between gap-3 py-3"><div><p className="font-display text-sm">{location.name}</p><p className="text-sm text-muted-foreground">{visited.includes(location.id) ? 'Conhecido · 100 XP' : 'Não visitado'}</p></div><Button size="icon" variant="outline" title={`Caminhar até ${location.name}`} aria-label={`Caminhar até ${location.name}`} onClick={() => goTo(location)}><Compass /></Button></li>)}</ul>
    </section>;
  };
  return (
    <main className="realm flex h-dvh min-h-96 flex-col overflow-hidden bg-background text-foreground">
      <header className="z-10 flex shrink-0 items-center justify-between gap-3 border-b border-border bg-background px-4 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-5">
          <div className="min-w-0"><p className="font-display text-lg text-gold sm:text-2xl">Frontier</p><p className="text-xs uppercase text-muted-foreground">Aethelgard · Solo</p></div>
          <div className="hidden border-l border-border pl-5 sm:block"><p className="max-w-60 truncate font-display text-sm">{hero.name}</p><p className="text-sm text-muted-foreground">{race?.name ?? hero.race} · {cls?.name ?? hero.class}</p></div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className="flex items-center gap-1 text-gold"><Coins className="size-4" />{hero.gold}</span>
          <Button size="icon" variant="ghost" title="Inventário" aria-label="Inventário" onClick={() => setPanel('inventory')}><Backpack /></Button>
          <Button size="icon" variant="ghost" title="Mapa da cidade" aria-label="Mapa da cidade" onClick={() => setPanel('atlas')}><Map /></Button>
          <Button asChild variant="outline" size="sm"><Link to="/" title="Voltar à tela inicial"><ArrowLeft /><span className="hidden sm:inline">Tela inicial</span><span className="sr-only sm:hidden">Voltar à tela inicial</span></Link></Button>
        </div>
      </header>
      <section className="relative min-h-0 flex-1 overflow-hidden" aria-label="Exploração de Aethelgard">
        <div ref={host} className="absolute inset-0 touch-none" tabIndex={0} aria-label="Mapa jogável de Aethelgard" title="Mover: WASD ou setas. Clique ou toque em uma rua para caminhar. E para conversar. Roda do mouse para aproximar." />
        {!loaded && <div className="absolute inset-0 grid place-items-center bg-background"><div className="text-center"><Compass className="mx-auto mb-3 size-10 text-gold" /><p className="font-display text-lg">{failed ? 'Não foi possível abrir o reino' : 'Entrando em Aethelgard…'}</p>{failed && <Button variant="outline" className="mt-4" onClick={() => setAttempt(n => n + 1)}><RotateCcw />Tentar novamente</Button>}</div></div>}
        {loaded && <>
          <div className="pointer-events-none absolute left-4 top-4 border-l-2 border-gold bg-background/90 px-3 py-2"><p className="font-display text-sm text-gold">{near?.name ?? (position.y >= FOREST_TOP ? 'Floresta do Limiar' : 'Ruas de Aethelgard')}</p><p className="text-xs text-muted-foreground">{hero.name} · Save {hero.slot}</p></div>
          <Button className="absolute right-4 top-4" variant="outline" size="icon" title="Diário de exploração" aria-label="Diário de exploração" onClick={() => setPanel('journal')}><BookOpen /></Button>
          <div className="absolute bottom-5 left-4 grid grid-cols-3 gap-1 select-none" aria-label="Controles de movimento">
            {([{ name: 'Mover para cima', icon: ArrowUp, x: 0, y: -1, className: 'col-start-2' }, { name: 'Mover para a esquerda', icon: ArrowLeft, x: -1, y: 0, className: 'col-start-1 row-start-2' }, { name: 'Mover para baixo', icon: ArrowDown, x: 0, y: 1, className: 'col-start-2 row-start-2' }, { name: 'Mover para a direita', icon: ArrowRight, x: 1, y: 0, className: 'col-start-3 row-start-2' }]).map(direction => <Button key={direction.name} variant="outline" size="icon" className={`touch-none bg-background/90 ${direction.className}`} aria-label={direction.name} title={direction.name}
              onPointerDown={event => { event.currentTarget.setPointerCapture(event.pointerId); controls.current.direction = { x: direction.x, y: direction.y }; }}
              onPointerUp={() => { controls.current.direction = { x: 0, y: 0 }; }} onPointerCancel={() => { controls.current.direction = { x: 0, y: 0 }; }}><direction.icon /></Button>)}
          </div>
          {near && <Button className="absolute bottom-6 right-4 max-w-[calc(100%-10rem)] whitespace-normal" onClick={() => interact(near)}><MessageCircle className="shrink-0" />Conversar</Button>}
        </>}
      </section>
      <footer className="flex shrink-0 items-center justify-between gap-3 border-t bg-background px-4 py-2 text-sm">
        <span className="flex items-center gap-2"><Compass className="size-4 text-gold" /><span className="text-muted-foreground">Reino de Aethelgard</span></span>
        <Button variant="ghost" size="sm" onClick={() => setPanel('journal')}><BookOpen className="size-4" />{visited.length}/{LOCATIONS.length}</Button>
        <output className="sr-only" aria-label="Posição do personagem">{Math.round(position.x)}, {Math.round(position.y)}</output>
      </footer>
      <Dialog open={dialogue !== null} onOpenChange={open => { if (!open) setDialogue(null); }}>
        <DialogContent className="realm max-h-[90dvh] overflow-auto bg-background">
          <DialogHeader><DialogTitle className="font-display text-gold">{dialogue?.speaker}</DialogTitle><DialogDescription>{dialogue?.name}</DialogDescription></DialogHeader>
          <p className="text-lg leading-relaxed">{dialogue?.text}</p>
          <Button variant="outline" onClick={() => setDialogue(null)}>Encerrar conversa</Button>
        </DialogContent>
      </Dialog>
      <Dialog open={panel !== null} onOpenChange={open => { if (!open) setPanel(null); }}>
        <DialogContent className={`realm max-h-[90dvh] overflow-auto bg-background ${panel === 'atlas' ? 'max-w-5xl' : ''}`}>
          <DialogHeader><DialogTitle className="font-display text-gold">{panel === 'atlas' ? 'Aethelgard' : panel === 'inventory' ? hero.name : 'Diário de exploração'}</DialogTitle><DialogDescription>{panel === 'atlas' ? 'Reino e Floresta do Limiar · Frontier' : panel === 'inventory' ? `${race?.name ?? hero.race} · ${cls?.name ?? hero.class} · Nível ${hero.level} · ${hero.gold} ouro` : 'Duas regiões, duas missões e dois bônus independentes de 1000 XP'}</DialogDescription></DialogHeader>
          {panel === 'atlas' && <CityAtlas />}
          {panel === 'inventory' && <HeroPanel hero={hero} />}
          {panel === 'journal' && <div className="space-y-6">{journalGroup('Reino de Aethelgard', KINGDOM_LOCATIONS)}{journalGroup('Floresta do Limiar', FOREST_LOCATIONS)}</div>}
        </DialogContent>
      </Dialog>
    </main>
  );
}
