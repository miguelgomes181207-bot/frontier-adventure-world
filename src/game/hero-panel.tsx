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
import { EQUIP_SLOTS, QUEST_BONUS_XP, STAT_KEYS, STAT_NAMES, XP_PER_LEVEL, equipmentStats, formatItemStats, slotsForItem, type EquipSlot } from './progression';
import { FOREST_LOCATIONS, KINGDOM_LOCATIONS } from './kingdom-map';

type Hero = Tables<'characters'>;
const rec = (v: unknown): Record<string, unknown> => (v && typeof v === 'object' && !Array.isArray(v) ? v as Record<string, unknown> : {});

export function HeroPanel({ hero }: { hero: Hero }) {
  const qc = useQueryClient();
  const equipment = rec(hero.equipment);
  const bonus = rec(hero.bonus_stats);
  const gear = equipmentStats(equipment);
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
      title={item ? `Desequipar ${name(item)}` : `${s.name}: vazio`}
      className="flex min-h-18 w-full flex-col items-center justify-center rounded-md border border-dashed border-border bg-muted/40 p-1.5 text-center text-xs enabled:hover:border-gold disabled:opacity-100">
      <span className="uppercase text-muted-foreground">{s.name}</span>
      {item ? <><span className="mt-1 text-gold">{name(item)}</span><span className="mt-0.5 text-[10px] text-muted-foreground">{formatItemStats(item)}</span></> : <span className="mt-1 text-[10px] text-muted-foreground/60">Vazio</span>}
    </button>;
  };
  const quest = (title: string, locations: readonly { id: string }[]) => {
    const count = locations.filter(location => hero.visited.includes(location.id)).length;
    return <div className="rounded-md border border-border p-3 text-sm">
      <div className="flex items-center justify-between gap-3"><p className="font-display text-gold">{title}</p><span className="text-muted-foreground">{count}/{locations.length}</span></div>
      <p className="mt-1 text-muted-foreground">100 XP por conversa. {count === locations.length ? `Bônus de ${QUEST_BONUS_XP} XP concluído.` : `Explore todos os pontos para ganhar mais ${QUEST_BONUS_XP} XP.`}</p>
    </div>;
  };
  return (
    <Tabs defaultValue="inventario">
      <TabsList className="grid w-full grid-cols-2"><TabsTrigger value="inventario">Inventário</TabsTrigger><TabsTrigger value="status">Status</TabsTrigger></TabsList>
      <TabsContent value="inventario" className="space-y-4">
        <div className="mx-auto grid max-w-md grid-cols-[1fr_auto_1fr] items-center gap-2">
          {slotBox('colar')}{slotBox('capacete')}{slotBox('anel')}
          <div className="space-y-2">{slotBox('peitoral')}{slotBox('luvas')}</div>
          <CharacterSprite race={hero.race} appearance={normalizeAppearance(hero.race, hero.appearance)} scale={3} label="Aparência salva do personagem" />
          <div className="space-y-2">{slotBox('calca')}{slotBox('acessorio')}</div>
          {slotBox('mao_esquerda')}{slotBox('botas')}{slotBox('mao_direita')}
        </div>
        <div><p className="mb-2 font-display text-sm text-gold">Itens</p>
          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">{hero.items.length === 0 && <li className="text-muted-foreground">Nenhum item.</li>}
            {hero.items.map(id => { const item = ITEMS.find(i => i.id === id); const slots = slotsForItem(id); const on = equipped.has(id);
              return <li key={id} className="rounded-md border border-border p-2 text-sm"><p>{item?.name ?? id}</p><p className="text-xs text-muted-foreground">{item?.type}{item?.bonus ? ` · ${item.bonus}` : ''}</p>
                {formatItemStats(id) && <p className="mt-1 text-xs text-gold">{formatItemStats(id)} aos status</p>}
                {slots.length > 0 && <div className="mt-2 flex gap-2">{on ? <Button size="sm" variant="outline" className="w-full" disabled>Equipado</Button> : slots.map(slot => <Button key={slot} size="sm" variant="outline" className="w-full" disabled={equip.isPending} onClick={() => equip.mutate({ slot, item: id })}>{slots.length > 1 ? EQUIP_SLOTS.find(s => s.id === slot)?.name : 'Equipar'}</Button>)}</div>}</li>; })}
          </ul></div>
      </TabsContent>
      <TabsContent value="status" className="space-y-4">
        <div className="flex items-baseline justify-between"><p className="font-display text-xl text-gold">Nível {hero.level}</p><p className="text-sm text-muted-foreground">{hero.xp}/{XP_PER_LEVEL} XP</p></div>
        <Progress value={hero.xp} aria-label="Experiência" />
        <p className="text-sm">Pontos disponíveis: <span className="text-gold" data-testid="stat-points">{hero.stat_points}</span></p>
        <ul className="divide-y">{STAT_KEYS.map(k => { const base = race?.attributes[k] ?? 0; const extra = Number(bonus[k] ?? 0);
          return <li key={k} className="flex items-center justify-between gap-3 py-3"><div><p>{STAT_NAMES[k]}</p><p className="text-xs text-muted-foreground">Raça {base} · Treino +{extra} · Itens +{gear[k]}</p></div>
            <div className="flex items-center gap-3"><span className="text-xl text-gold" data-testid={`total-${k}`}>{base + extra + gear[k]}</span><Button size="icon" variant="outline" aria-label={`Melhorar ${STAT_NAMES[k]}`} disabled={hero.stat_points <= 0 || spend.isPending} onClick={() => spend.mutate(k)}><Plus /></Button></div></li>; })}</ul>
        <div className="space-y-2">{quest('Missão: Conhecer Aethelgard', KINGDOM_LOCATIONS)}{quest('Missão: Explorar a Floresta do Limiar', FOREST_LOCATIONS)}</div>
      </TabsContent>
    </Tabs>
  );
}
