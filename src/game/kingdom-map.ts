import { CITY_HEIGHT, CITY_WIDTH, OBSTACLES, contains } from './city-layout';
export type Point = { x: number; y: number };
export const MAP_WIDTH = CITY_WIDTH;
export const MAP_HEIGHT = CITY_HEIGHT;
export const CELL = 4;
export const SPAWN: Point = { x: 480, y: 672 };

export const LOCATIONS = [
  { id: 'gate', name: 'Portão do Reino', x: 480, y: 672, speaker: 'Sentinela do portão', text: 'Bem-vindo a Aethelgard. Siga a avenida de pedra até a praça. As casas abrigam quem encontrou refúgio dentro destas muralhas.' },
  { id: 'market', name: 'Mercado Central', x: 480, y: 440, speaker: 'Mercadora da praça', text: 'As caravanas deixam suas mercadorias nesta praça. Guarde suas moedas: uma boa lâmina faz diferença quando a estrada escurece.' },
  { id: 'guild', name: 'Guilda de Guerreiros', x: 408, y: 416, speaker: 'Mestre da guilda', text: 'Toda raça tem sua força. Toda arma exige disciplina. A guilda aguarda a próxima convocação do reino.' },
  { id: 'temple', name: 'Templo Divino', x: 584, y: 240, speaker: 'Guardião do templo', text: 'Entre em paz. A pedra nos protege da tempestade; a esperança nos protege do medo.' },
  { id: 'castle', name: 'Castelo de Aethelgard', x: 480, y: 240, speaker: 'Guarda real', text: 'A fortaleza guarda a entrada norte da cidade. A audiência com a coroa ainda não foi autorizada.' },
  { id: 'district', name: 'Bairro dos Artesãos', x: 808, y: 616, speaker: 'Artesã do bairro', text: 'Cada telhado, cada pedra e cada janela tem o trabalho de alguém desta cidade. Aqui é onde Aethelgard ganha vida.' },
] as const;
export type Location = (typeof LOCATIONS)[number];

export function isWalkable(p: Point) {
  return Number.isFinite(p.x) && Number.isFinite(p.y) && p.x >= 4 && p.y >= 4 && p.x < MAP_WIDTH - 4 && p.y < MAP_HEIGHT - 4
    && !OBSTACLES.some(box => contains(box, p.x, p.y, 3));
}
export function buildGrid() {
  return Array.from({ length: Math.ceil(MAP_HEIGHT / CELL) }, (_, y) =>
    Array.from({ length: Math.ceil(MAP_WIDTH / CELL) }, (_, x) => isWalkable({ x: x * CELL + CELL / 2, y: y * CELL + CELL / 2 }) ? 0 : 1));
}
