import { useState } from "react";
import { ChevronLeft, ChevronRight, LockKeyhole, Shirt, UserRound, Scissors, Smile } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BOOTS, CLOTH_COLORS, EXPRESSIONS, EYE_COLORS, HAIR_COLORS, HAIR_STYLES, PANTS, SHIRTS, SKINS, UNCLOTHED_STYLE, rulesFor, type Appearance } from "./appearance";
import { CharacterSprite } from "./character-sprite";
import { RACES, CLASSES } from "./data";

type Swatch = { id: string; name: string; hex: string };
function Colors({ label, colors, value, onChange }: { label: string; colors: readonly Swatch[]; value: string; onChange: (id: string) => void }) {
  return <fieldset className="space-y-3"><legend className="mb-3 text-sm text-muted-foreground">{label} · <span className="text-foreground">{colors.find(c => c.id === value)?.name}</span></legend>
    <div className="flex flex-wrap gap-2">{colors.map(c => <Button key={c.id} size="icon" variant="outline" title={c.name} aria-label={`${label}: ${c.name}`} aria-pressed={value === c.id} disabled={colors.length === 1}
      className={`size-10 p-1 disabled:opacity-100 ${value === c.id ? "ring-2 ring-gold ring-offset-2 ring-offset-background" : ""}`} onClick={() => onChange(c.id)}>
      <svg className="!size-full" viewBox="0 0 24 24" aria-hidden><rect x="1" y="1" width="22" height="22" rx="2" fill={c.hex} /></svg>
    </Button>)}</div>
    {colors.length === 1 && <p className="flex items-center gap-2 text-xs text-muted-foreground"><LockKeyhole className="size-3" />Tom próprio desta raça</p>}
  </fieldset>;
}
function Cycle({ label, names, index, onChange }: { label: string; names: readonly string[]; index: number; onChange: (i: number) => void }) {
  return <div><p className="mb-3 text-sm text-muted-foreground">{label}</p><div className="grid grid-cols-[2.25rem_minmax(0,1fr)_2.25rem] items-center gap-3 border-y py-3">
    <Button size="icon" variant="ghost" title={`${label} anterior`} aria-label={`${label} anterior`} onClick={() => onChange((index + names.length - 1) % names.length)}><ChevronLeft /></Button>
    <span className="text-center text-sm">{names[index]} <span className="block text-xs text-muted-foreground">{index + 1} / {names.length}</span></span>
    <Button size="icon" variant="ghost" title={`${label} seguinte`} aria-label={`${label} seguinte`} onClick={() => onChange((index + 1) % names.length)}><ChevronRight /></Button>
  </div></div>;
}

export function AppearanceEditor({ race, cls, value, onChange }: { race: string; cls: string; value: Appearance; onChange: (a: Appearance) => void }) {
  const [tab, setTab] = useState("corpo");
  const [garment, setGarment] = useState<"shirt" | "pants" | "boots">("shirt");
  const rules = rulesFor(race);
  const update = <K extends keyof Appearance>(key: K, v: Appearance[K]) => onChange({ ...value, [key]: v });
  const styles = garment === "shirt" ? SHIRTS : garment === "pants" ? PANTS : BOOTS;
  const colorKey = garment === "shirt" ? "shirtColor" : garment === "pants" ? "pantsColor" : "bootsColor";
  const garmentName = garment === "shirt" ? "Blusa" : garment === "pants" ? "Calça" : "Botas";
  return <div className="mt-8 grid items-start gap-8 lg:grid-cols-[280px_minmax(0,1fr)]">
    <aside className="lg:sticky lg:top-6">
      <div className="character-chamber relative grid h-64 place-items-center overflow-hidden border-y border-primary/50 lg:h-96">
        <div className="absolute left-3 top-3 text-xs text-muted-foreground">GÊNESE / 03</div>
        <CharacterSprite race={race} appearance={value} scale={6} className="relative h-52 w-auto lg:h-72" />
        <span className="absolute bottom-3 right-3 text-xs text-gold">{value.sex === "m" ? "MASCULINO" : "FEMININO"}</span>
      </div>
      <p className="mt-4 font-display text-lg text-gold">{RACES.find(r => r.id === race)?.name}</p>
      <p className="mt-1 text-sm text-muted-foreground">{CLASSES.find(c => c.id === cls)?.name}</p>
    </aside>
    <div className="min-w-0">
      <div role="tablist" aria-label="Personalização" className="mb-6 grid grid-cols-4 gap-1 border-b pb-3">
        {([{ id: "corpo", label: "Corpo", icon: UserRound }, { id: "cabelo", label: "Cabelo", icon: Scissors }, { id: "rosto", label: "Rosto", icon: Smile }, { id: "roupas", label: "Roupas", icon: Shirt }]).map(t => <Button key={t.id} role="tab" aria-selected={tab === t.id} variant={tab === t.id ? "default" : "ghost"} className="h-14 flex-col gap-1 px-1 text-xs sm:h-10 sm:flex-row" onClick={() => setTab(t.id)}><t.icon className="size-4" />{t.label}</Button>)}
      </div>
      <div role="tabpanel" className="space-y-7">
        {tab === "corpo" && <>
          <fieldset><legend className="mb-3 text-sm text-muted-foreground">Sexo</legend><div className="grid grid-cols-2 gap-2">{([{ id: "m", name: "Masculino" }, { id: "f", name: "Feminino" }] as const).map(s => <Button key={s.id} variant={value.sex === s.id ? "default" : "outline"} aria-pressed={value.sex === s.id} onClick={() => update("sex", s.id)}>{s.name}</Button>)}</div></fieldset>
          <Colors label="Tom de pele" colors={SKINS.filter(s => rules.skins.includes(s.id))} value={value.skin} onChange={v => update("skin", v)} />
        </>}
        {tab === "cabelo" && <>
          <Cycle label="Estilo de cabelo" names={HAIR_STYLES} index={value.hairStyle} onChange={v => update("hairStyle", v)} />
          <Colors label={race === "golem" || race === "gargula" ? "Cor de musgo e líquen" : "Cor do cabelo"} colors={HAIR_COLORS.filter(c => rules.hair.includes(c.id))} value={value.hair} onChange={v => update("hair", v)} />
        </>}
        {tab === "rosto" && <>
          <Colors label="Cor dos olhos" colors={EYE_COLORS.filter(c => rules.eyes.includes(c.id))} value={value.eyes} onChange={v => update("eyes", v)} />
          <fieldset><legend className="mb-3 text-sm text-muted-foreground">Expressão</legend><div className="grid grid-cols-2 gap-2 sm:grid-cols-3">{EXPRESSIONS.map(e => <Button key={e.id} variant={value.expression === e.id ? "default" : "outline"} aria-pressed={value.expression === e.id} onClick={() => update("expression", e.id)}>{e.name}</Button>)}</div></fieldset>
        </>}
        {tab === "roupas" && <>
          <Button variant="outline" aria-pressed={value.shirt === UNCLOTHED_STYLE && value.pants === UNCLOTHED_STYLE && value.boots === UNCLOTHED_STYLE} onClick={() => onChange({ ...value, shirt: UNCLOTHED_STYLE, pants: UNCLOTHED_STYLE, boots: UNCLOTHED_STYLE })}><Shirt className="size-4" />Somente roupa íntima</Button>
          <div className="grid grid-cols-3 gap-2">{([{ id: "shirt", name: "Blusas" }, { id: "pants", name: "Calças" }, { id: "boots", name: "Botas" }] as const).map(g => <Button key={g.id} variant={garment === g.id ? "default" : "outline"} aria-pressed={garment === g.id} onClick={() => setGarment(g.id)}>{g.name}</Button>)}</div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5" role="group" aria-label={`Estilos de ${garmentName.toLowerCase()}`}>
            {styles.map((name, i) => <Button key={name} variant="outline" aria-label={`${garmentName}: ${name}`} aria-pressed={value[garment] === i} title={name} onClick={() => update(garment, i)} className={`h-36 min-w-0 flex-col gap-1 px-1 py-2 whitespace-normal ${value[garment] === i ? "border-gold bg-accent" : ""}`}>
              <CharacterSprite race={race} appearance={{ ...value, [garment]: i }} scale={2} className="!h-24 !w-auto" label={name} />
              <span className="text-center text-[10px] leading-tight">{name}</span>
            </Button>)}
          </div>
          {!(garment === "boots" && value.boots === UNCLOTHED_STYLE) && <Colors label={`Cor: ${garmentName.toLowerCase()}`} colors={CLOTH_COLORS} value={value[colorKey]} onChange={v => update(colorKey, v)} />}
        </>}
      </div>
    </div>
  </div>;
}
