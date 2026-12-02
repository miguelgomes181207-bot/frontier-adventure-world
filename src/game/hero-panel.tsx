import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { supabase } from '@/integrations/supabase/client';
import type { Tables } from '@/integrations/supabase/types';
import { ITEMS, RACES } from './data';
import { normalizeAppearance } from './appearance';
import { CharacterSprite } from './character-sprite';
import { EQUIP_SLOTS, FUTURE_SLOTS, STAT_KEYS, STAT_NAMES, XP_PER_LEVEL, slotForItem, type EquipSlot } from './progression';

type Hero = Tables<'characters'>;
const rec = (v: unknown): Record<string, unknown> => (v && typeof v === 'object' && !Array.isArray(v) ? v as Record<string, unknown> : {});

export function HeroPanel({ hero }: { hero: Hero }) {
  const qc = useQueryClient();
  const equipment = rec(hero.equipment);
  const bonus = rec(hero.bonus_stats);
  const race = RACES.find(r => r.id === hero.race);
  const done = () => qc.invalidateQueries({ queryKey: ['characters'] });
  const fail = () => toast.error('Não foi possível salvar. Tente novamente.');
  const equip = useMutation({
    mutationFn: async ({ slot, item }: { slot: EquipSlot; item: string | null }) => {
      const { error } = await supabase.rpc('equip_item', { _slot: hero.slot, _equip_slot: slot, _item: item as string });
      if (error) throw error;
    }, onSuccess: done, onError: fail,
  });
  const spend = useMutation({
    mutationFn: async (attr: string) => {
      const { error } = await supabase.rpc('spend_stat_point', { _slot: hero.slot, _attr: attr });
      if (error) throw error;
    }, onSuccess: done, onError: fail,
  });
  const equipped = new Set(Object.values(equipment).filter((v): v is string => typeof v === 'string'));
  const name = (id: string) => ITEMS.find(i => i.id === id)?.name ?? id;
  const slotBox = (id: EquipSlot) => {
    const s = EQUIP_SLOTS.find(x => x.id === id)!;
    const item = typeof equipment[id] === 'string' ? equipment[id] as string : null;
    return <button key={id} type="button" disabled={!item || equip.isPending} onClick={() => item && equip.mutate({ slot: id, item: null })}
      title={item ? `Desequipar ${name(item)}` : s.name}
      className="flex min-h-16 w-full flex-col items-center justify-center rounded-md border border-dashed border-border bg-muted/40 p-1 text-center text-xs enabled:hover:border-gold">
      <span className="uppercase text-muted-foreground">{s.name}</span>{item && <span className="text-gold">{name(item)}</span>}
    </button>;
  };
  return (
    <Tabs defaultValue="inventario">
      <TabsList className="grid w-full grid-cols-2"><TabsTrigger value="inventario">Inventário</TabsTrigger><TabsTrigger value="status">Status</TabsTrigger></TabsList>
      <TabsContent value="inventario" className="space-y-4">
        <div className="mx-auto grid max-w-sm grid-cols-[1fr_auto_1fr] items-center gap-2">
          <div />{slotBox('capacete')}<div />
          <div className="space-y-2">{slotBox('peitoral')}{slotBox('luvas')}</div>
          <CharacterSprite race={hero.race} appearance={normalizeAppearance(hero.race, hero.appearance)} scale={3} label="Aparência salva do personagem" />
          <div className="space-y-2">{slotBox('calca')}{slotBox('acessorio')}</div>
          <div />{slotBox('botas')}<div />
        </div>
        <div className="flex justify-center gap-2">{FUTURE_SLOTS.map(s => <span key={s} className="rounded-md border border-dashed border-border px-3 py-2 text-xs text-muted-foreground opacity-60" title="Em breve">{s} · em breve</span>)}</div>
        <div><p className="mb-2 font-display text-sm text-gold">Itens</p>
          <ul className="grid grid-cols-2 gap-2">{hero.items.length === 0 && <li className="text-muted-foreground">Nenhum item.</li>}
            {hero.items.map(id => { const item = ITEMS.find(i => i.id === id); const slot = slotForItem(id); const on = equipped.has(id);
              return <li key={id} className="rounded-md border border-border p-2 text-sm"><p>{item?.name ?? id}</p><p className="text-xs text-muted-foreground">{item?.type}{item?.bonus ? ` · ${item.bonus}` : ''}</p>
                {slot && <Button size="sm" variant="outline" className="mt-2 w-full" disabled={on || equip.isPending} onClick={() => equip.mutate({ slot, item: id })}>{on ? 'Equipado' : 'Equipar'}</Button>}</li>; })}
          </ul></div>
      </TabsContent>
      <TabsContent value="status" className="space-y-4">
        <div className="flex items-baseline justify-between"><p className="font-display text-xl text-gold">Nível {hero.level}</p><p className="text-sm text-muted-foreground">{hero.xp}/{XP_PER_LEVEL} XP</p></div>
        <Progress value={hero.xp} aria-label="Experiência" />
        <p className="text-sm">Pontos disponíveis: <span className="text-gold" data-testid="stat-points">{hero.stat_points}</span></p>
        <ul className="divide-y">{STAT_KEYS.map(k => { const base = race?.attributes[k] ?? 0; const extra = Number(bonus[k] ?? 0);
          return <li key={k} className="flex items-center justify-between gap-3 py-3"><div><p>{STAT_NAMES[k]}</p><p className="text-xs text-muted-foreground">Raça {base} · Treino +{extra}</p></div>
            <div className="flex items-center gap-3"><span className="text-xl text-gold">{base + extra}</span><Button size="icon" variant="outline" aria-label={`Melhorar ${STAT_NAMES[k]}`} disabled={hero.stat_points <= 0 || spend.isPending} onClick={() => spend.mutate(k)}><Plus /></Button></div></li>; })}</ul>
        <div className="rounded-md border border-border p-3 text-sm"><p className="font-display text-gold">Missão: Conhecer Aethelgard</p><p className="text-muted-foreground">Converse em cada ponto marcado: 100 XP cada, 1000 XP ao completar todos.</p></div>
      </TabsContent>
    </Tabs>
  );
}
