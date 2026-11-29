import type { Appearance } from "./appearance";
import { spriteRects } from "./sprite-model";
const W = 32, H = 48;

export function CharacterSprite({ race, appearance, scale = 6, className, label }: { race: string; appearance: Appearance; scale?: number; className?: string; label?: string }) {
  const rects = spriteRects(race, appearance);
  return (
    <svg role="img" aria-label={label ?? "Prévia do personagem"} viewBox={`-1 -1 ${W + 2} ${H + 2}`} width={(W + 2) * scale} height={(H + 2) * scale}
      shapeRendering="crispEdges" className={className} >
      {rects.map((p, i) => <rect key={i} x={p.x} y={p.y} width={p.w} height={p.h} fill={p.c} {...(p.o === undefined ? {} : { opacity: p.o })} />)}
    </svg>
  );
}
