
import { TileType, Tile } from './types';

export const WORLD_WIDTH = 60; 
export const WORLD_HEIGHT = 12;
export const TILE_SIZE = 48;
export const VIEWPORT_WIDTH = 12;

export const INITIAL_ENERGY = 120;
export const MAX_ENERGY = 350;
export const INITIAL_HYDRATION = 120;
export const MAX_HYDRATION = 200;
export const MATING_THRESHOLD = 160;

export const MEMORY_SHORT_DURATION = 60000;  // 1 minute
export const MEMORY_LONG_DURATION = 300000; // 5 minutes

export const TILE_COLORS: Record<TileType, string> = {
  [TileType.SKY]: 'bg-sky-300',
  [TileType.GROUND]: 'bg-amber-900 border-t-4 border-amber-800',
  [TileType.DIRT]: 'bg-amber-950',
  [TileType.GRASS]: 'bg-emerald-500 border-t-4 border-emerald-400',
  [TileType.TREE]: 'bg-transparent', 
  [TileType.CLOUD]: 'bg-sky-100/50',
  [TileType.WALL]: 'bg-slate-800',
  [TileType.SUN_SPOT]: 'bg-yellow-100/30 border-2 border-yellow-200/40',
  [TileType.WATER]: 'bg-blue-400/60 animate-pulse',
  [TileType.GOAL]: 'bg-transparent',
};

const generateWorld = (): Tile[][] => {
  const map: Tile[][] = Array(WORLD_HEIGHT).fill(null).map(() => 
    Array(WORLD_WIDTH).fill({ type: TileType.SKY, baseTemp: 20, sunlight: 1 })
  );

  for (let x = 0; x < WORLD_WIDTH; x++) {
    const groundLevel = WORLD_HEIGHT - 3;
    for (let y = 0; y < WORLD_HEIGHT; y++) {
      let type = TileType.SKY;
      let baseTemp = 20 + Math.sin(x / 8) * 12; 
      let sunlight = 1.0;

      if (y >= WORLD_HEIGHT - 2) {
        if (x % 15 === 0 || x % 15 === 1) type = TileType.WATER;
        else type = TileType.DIRT;
      }
      else if (y === groundLevel) {
        if (x % 15 === 0 || x % 15 === 1) type = TileType.WATER;
        else type = TileType.GRASS;
      } else if (y < groundLevel) {
        baseTemp -= (groundLevel - y) * 2;
        if (Math.random() > 0.96) type = TileType.CLOUD;
        if (x % 20 === 0 && y < 4) sunlight = 3.0; 
      }

      map[y][x] = { type, baseTemp, sunlight };
    }
  }
  return map;
};

export const WORLD_MAP = generateWorld();

export const DEFAULT_TRAITS = {
  metabolism: 0.6,
  speed: 0.3,
  photosynthesisLevel: 0,
  temperatureResistance: 15,
  fertility: 0.4,
  waterEfficiency: 0.4,
  aggression: 0.1,
  gluttony: 0.2,
  attackPower: 5,
  restEfficiency: 0.6,
  memoryType: 0,
  memoryCapacity: 8,
  sightRange: 4
};
