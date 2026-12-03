import { cityPixels } from './city-art';
import { CITY_HEIGHT, CITY_WIDTH } from './city-layout';
export function CityAtlas() {
  return <svg viewBox={`0 0 ${CITY_WIDTH} ${CITY_HEIGHT}`} role="img" aria-label="Mapa de Aethelgard e da Floresta do Limiar" shapeRendering="crispEdges" className="mx-auto max-h-[65dvh] w-full">
    {cityPixels().map((p, i) => <rect key={i} x={p.x} y={p.y} width={p.w} height={p.h} fill={`var(${p.token})`} />)}
  </svg>;
}