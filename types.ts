
export enum TileType {
  SKY = 'SKY',
  GROUND = 'GROUND',
  DIRT = 'DIRT',
  GRASS = 'GRASS',
  TREE = 'TREE',
  CLOUD = 'CLOUD',
  WALL = 'WALL',
  SUN_SPOT = 'SUN_SPOT',
  WATER = 'WATER',
  GOAL = 'GOAL'
}

export interface Position {
  x: number;
  y: number;
}

export interface Traits {
  metabolism: number; 
  speed: number;      
  photosynthesisLevel: number; 
  temperatureResistance: number;
  fertility: number; 
  waterEfficiency: number;
  aggression: number;    
  gluttony: number;      
  attackPower: number;   
  restEfficiency: number; 
  memoryType: number;     // 0 for Short-term, 1 for Long-term
  memoryCapacity: number; // Max items remembered
  sightRange: number;     // How far the creature can see
}

export type Sex = 'M' | 'F';

export interface Memory {
  pos: Position;
  type: 'food' | 'heat' | 'cold' | 'water' | 'danger' | 'damage' | 'temp_alert' | 'mate';
  timestamp: number;
  value?: number; 
}

export interface CloneEntity {
  id: string;
  pos: Position;
  energy: number;
  health: number;          
  hydration: number; 
  sex: Sex;
  traits: Traits;
  age: number;
  memory: Memory[];
  generation: number;
  isSwimming: boolean;
  matingTimer: number;     
  matingTargetId: string | null;
  lastMated: number;       
  prevTemp?: number;       
  currentPerception: { id: string; type: string; pos: Position }[];
  isUsingMemory: boolean; // NEW: Visual indicator for memory-based decision
  interactionTarget?: { id: string; type: string; name: string }; // NEW: Who are they interacting with/attacking
}

export interface PlantEntity {
  id: string;
  pos: Position;
  energy: number; 
  traits: Traits;
  isTree?: boolean; 
}

export interface Tile {
  type: TileType;
  baseTemp: number;
  sunlight: number;
}

export interface GameState {
  mainPlayerPos: Position;
  clones: CloneEntity[];
  plants: PlantEntity[];
  map: Tile[][];
  time: number; 
  moves: number;
  selectedEntityId: string | null;
  showTraitPool: boolean;
  gravityEnabled: boolean;
  mutationEnabled: boolean; 
  mutationRate: number;    
}

export interface LevelData {
  name: string;
  description: string;
  grid: string[][];
}
