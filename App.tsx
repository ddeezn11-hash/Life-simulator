
import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { TileType, Position, GameState, CloneEntity, PlantEntity, Traits, Memory, Sex } from './types';
import { WORLD_MAP, WORLD_WIDTH, WORLD_HEIGHT, TILE_SIZE, VIEWPORT_WIDTH, DEFAULT_TRAITS, INITIAL_ENERGY, MAX_ENERGY, INITIAL_HYDRATION, MAX_HYDRATION, MATING_THRESHOLD, MEMORY_SHORT_DURATION, MEMORY_LONG_DURATION } from './constants';
import Tile from './components/Tile';
import Player from './components/Player';
import EditorPanel from './components/EditorPanel';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>({
    mainPlayerPos: { x: 5, y: WORLD_HEIGHT - 4 },
    clones: [],
    plants: [],
    map: WORLD_MAP,
    time: 1200, 
    moves: 0,
    selectedEntityId: null,
    showTraitPool: false,
    gravityEnabled: true,
    mutationEnabled: true,
    mutationRate: 0.005
  });

  const gameLoopRef = useRef<number | null>(null);

  const getSunlight = (x: number, time: number) => {
    const timeFactor = Math.max(0, Math.sin((time / 2400) * Math.PI * 2 - Math.PI / 2));
    const locationFactor = WORLD_MAP[0]?.[x]?.sunlight || 1.0;
    return timeFactor * locationFactor;
  };

  const isSolid = (x: number, y: number) => {
    if (y < 0 || y >= WORLD_HEIGHT || x < 0 || x >= WORLD_WIDTH) return true;
    const tile = WORLD_MAP[y][x].type;
    return [TileType.GROUND, TileType.DIRT, TileType.WALL, TileType.GRASS].includes(tile);
  };

  const isWater = (x: number, y: number) => {
    if (y < 0 || y >= WORLD_HEIGHT || x < 0 || x >= WORLD_WIDTH) return false;
    return WORLD_MAP[y][x].type === TileType.WATER;
  };

  const generateRandomTraits = (isPlant: boolean = false): Traits => {
    const r = (min: number, max: number) => min + Math.random() * (max - min);
    return {
      metabolism: r(0.1, 1.5),
      speed: isPlant ? 0 : r(0.1, 0.9),
      photosynthesisLevel: isPlant ? r(4, 10) : (Math.random() > 0.85 ? r(1, 4) : 0),
      temperatureResistance: r(10, 40),
      fertility: r(0.2, 0.95),
      waterEfficiency: r(0.05, 0.8),
      aggression: isPlant ? 0 : r(0, 1),
      gluttony: isPlant ? 0 : r(0, 1),
      attackPower: isPlant ? 0 : r(2, 20),
      restEfficiency: r(0.1, 1.0),
      memoryType: Math.random() > 0.7 ? 1 : 0,
      memoryCapacity: Math.floor(r(6, 18)),
      sightRange: isPlant ? 0 : Math.floor(r(3, 8))
    };
  };

  const spawnClone = (pos?: Position, inheritedTraits?: Traits, generation: number = 0) => {
    const id = `clone-${Date.now()}-${Math.random()}`;
    const sex: Sex = Math.random() > 0.5 ? 'M' : 'F';
    setGameState(prev => ({
      ...prev,
      clones: [...prev.clones, {
        id,
        pos: pos ? { ...pos } : { ...prev.mainPlayerPos },
        energy: INITIAL_ENERGY + 50,
        health: 100, 
        hydration: INITIAL_HYDRATION + 50,
        sex,
        traits: inheritedTraits ? { ...inheritedTraits } : { ...DEFAULT_TRAITS, ...generateRandomTraits() },
        age: 0,
        memory: [],
        generation,
        isSwimming: false,
        matingTimer: 0,
        matingTargetId: null,
        lastMated: 0,
        prevTemp: 20,
        currentPerception: [],
        isUsingMemory: false
      }]
    }));
  };

  const mutateTraits = (t: Traits, scaleMod: number = 0.2): Traits => {
    const mod = (scale: number = scaleMod) => (Math.random() - 0.5) * scale;
    return {
      metabolism: Math.max(0.1, t.metabolism + mod()),
      speed: Math.max(0.1, Math.min(1, t.speed + mod(0.1))),
      photosynthesisLevel: t.photosynthesisLevel > 0 ? Math.max(0, t.photosynthesisLevel + mod(1)) : (Math.random() > 0.9 ? 1.0 : 0),
      temperatureResistance: Math.max(5, t.temperatureResistance + mod(8)),
      fertility: Math.max(0.1, Math.min(1, t.fertility + mod(0.1))),
      waterEfficiency: Math.max(0.01, t.waterEfficiency + mod(0.1)),
      aggression: Math.max(0, Math.min(1, t.aggression + mod(0.2))),
      gluttony: Math.max(0, Math.min(1, t.gluttony + mod(0.2))),
      attackPower: Math.max(1, t.attackPower + mod(4)),
      restEfficiency: Math.max(0.05, Math.min(1, t.restEfficiency + mod(0.1))),
      memoryType: Math.random() > 0.8 ? (t.memoryType === 0 ? 1 : 0) : t.memoryType,
      memoryCapacity: Math.max(1, Math.floor(t.memoryCapacity + mod(3))),
      sightRange: Math.max(1, Math.floor(t.sightRange + mod(2)))
    };
  };

  useEffect(() => {
    const tick = () => {
      setGameState(prev => {
        const nextTime = (prev.time + 4) % 2400;
        const currentTimeMillis = Date.now();

        const updatedPlants = prev.plants.map(p => {
          const sun = getSunlight(p.pos.x, prev.time);
          const growth = sun * p.traits.photosynthesisLevel * (p.isTree ? 0.35 : 1.1);
          const decay = p.traits.metabolism * (p.isTree ? 0.25 : 0.85);
          const nextEnergy = p.energy + growth - decay;
          return { ...p, energy: Math.max(0, Math.min(p.isTree ? 1000 : MAX_ENERGY, nextEnergy)) };
        }).filter(p => p.energy > 0);

        if (updatedPlants.length < 75 && Math.random() > 0.45) {
          const rx = Math.floor(Math.random() * WORLD_WIDTH);
          const ry_grass = WORLD_HEIGHT - 3; 
          const grassTile = prev.map[ry_grass]?.[rx];
          if (grassTile?.type === TileType.GRASS) {
            const exists = prev.plants.some(p => p.pos.x === rx && p.pos.y === ry_grass);
            if (!exists) {
              const isTree = Math.random() > 0.75;
              updatedPlants.push({
                id: `${isTree ? 't' : 'p'}-${Date.now()}-${Math.random()}`,
                pos: { x: rx, y: ry_grass },
                energy: isTree ? 450 : 120,
                traits: generateRandomTraits(true),
                isTree
              });
            }
          }
        }

        let currentPlants = [...updatedPlants];
        let newClones: CloneEntity[] = [];

        const updatedClones = prev.clones.map(clone => {
          let traits = clone.traits;
          if (prev.mutationEnabled && Math.random() < prev.mutationRate) traits = mutateTraits(traits, 0.1);

          let { x, y } = clone.pos;
          let energy = clone.energy;
          let health = clone.health;
          let hydration = clone.hydration;
          let matingTimer = clone.matingTimer;
          let isUsingMemory = false;
          let interactionTarget: CloneEntity['interactionTarget'] = undefined;

          const memDuration = traits.memoryType === 1 ? MEMORY_LONG_DURATION : MEMORY_SHORT_DURATION;
          let memory = clone.memory.filter(m => currentTimeMillis - m.timestamp < memDuration);
          
          const isCriticallyThirsty = hydration < 50;
          const isCriticallyHungry = energy < 70;
          const isStarving = energy <= 0;
          const inWater = isWater(x, y);

          // Perception Loop
          const perception: { id: string; type: string; pos: Position }[] = [];
          const range = traits.sightRange;
          
          prev.clones.forEach(other => {
            if (other.id === clone.id) return;
            const dist = Math.abs(other.pos.x - x) + Math.abs(other.pos.y - y);
            if (dist <= range) {
              perception.push({ id: other.id, type: 'clone', pos: { ...other.pos } });
              if (energy > 30 && other.sex !== clone.sex && memory.length < traits.memoryCapacity && !memory.some(m => m.type === 'mate' && m.pos.x === other.pos.x)) {
                memory.push({ pos: { ...other.pos }, type: 'mate', timestamp: currentTimeMillis });
              }
            }
          });

          currentPlants.forEach(plant => {
            const dist = Math.abs(plant.pos.x - x) + Math.abs(plant.pos.y - y);
            if (dist <= range) {
              perception.push({ id: plant.id, type: plant.isTree ? 'tree' : 'food', pos: { ...plant.pos } });
              if (energy > 30 && memory.length < traits.memoryCapacity && !memory.some(m => m.type === 'food' && m.pos.x === plant.pos.x)) {
                memory.push({ pos: { ...plant.pos }, type: 'food', timestamp: currentTimeMillis });
              }
            }
          });

          for (let dx = -range; dx <= range; dx++) {
            for (let dy = -range; dy <= range; dy++) {
              const nx = x + dx; const ny = y + dy;
              if (nx >= 0 && nx < WORLD_WIDTH && ny >= 0 && ny < WORLD_HEIGHT && isWater(nx, ny)) {
                perception.push({ id: `water-${nx}-${ny}`, type: 'water', pos: { x: nx, y: ny } });
                if (energy > 30 && memory.length < traits.memoryCapacity && !memory.some(m => m.type === 'water' && m.pos.x === nx)) {
                  memory.push({ pos: { x: nx, y: ny }, type: 'water', timestamp: currentTimeMillis });
                }
              }
            }
          }

          let moved = false;
          // AI Logic with vertical movement constraint (no "down" unless water)
          if (prev.gravityEnabled && !inWater && !isSolid(x, y + 1)) {
            y += 1;
            moved = true;
          } else if (matingTimer === 0) {
            const speedPenalty = isStarving ? 0.2 : (energy < 60 ? 0.5 : 1.0);
            if (Math.random() < (traits.speed * speedPenalty)) {
              
              // 1. Hostility / Fleeing
              const aggroPartner = perception.find(p => p.type === 'clone' && prev.clones.find(c => c.id === p.id)?.traits.aggression! > 0.7);
              if (traits.aggression > 0.6 && aggroPartner) {
                interactionTarget = { id: aggroPartner.id, type: 'clone', name: `Victim ${aggroPartner.id.slice(-4)}` };
                x += Math.sign(aggroPartner.pos.x - x);
                moved = true;
              } else if (aggroPartner) {
                interactionTarget = { id: aggroPartner.id, type: 'danger', name: `Aggressor ${aggroPartner.id.slice(-4)}` };
                x -= Math.sign(aggroPartner.pos.x - x);
                moved = true;
              }
              // 2. Resource Seeking
              else if (isCriticallyThirsty || isCriticallyHungry) {
                const targetType = isCriticallyThirsty ? 'water' : 'food';
                const pTarget = perception.find(p => p.type === targetType || (targetType === 'food' && p.type === 'tree'));
                let targetPos: Position | null = null;
                
                if (pTarget) {
                  targetPos = pTarget.pos;
                } else {
                  const mTarget = memory.find(m => m.type === targetType);
                  if (mTarget) {
                    targetPos = mTarget.pos;
                    isUsingMemory = true;
                  }
                }

                if (targetPos) {
                  x += Math.sign(targetPos.x - x);
                  // CANNOT GO DOWN UNLESS WATER
                  if (inWater || isWater(x, y + 1)) {
                    y += Math.sign(targetPos.y - y);
                  }
                  moved = true;
                } else {
                   x += (x < WORLD_WIDTH / 2) ? 1 : -1; moved = true;
                }
              }
              // 3. Mating Pursuit
              else if (energy > 180 && currentTimeMillis - clone.lastMated > 40000) {
                const mate = perception.find(p => p.type === 'clone' && prev.clones.find(c => c.id === p.id)?.sex !== clone.sex) || memory.find(m => m.type === 'mate');
                if (mate) {
                  if (!perception.some(p => p.id === mate.id)) isUsingMemory = true;
                  interactionTarget = { id: mate.id, type: 'mate', name: `Mate ${mate.id.slice(-4)}` };
                  x += Math.sign(mate.pos.x - x);
                  if (inWater || isWater(x, y + 1)) y += Math.sign(mate.pos.y - y);
                  moved = true;
                }
              }
              // 4. Random Walk
              else {
                const dx = Math.floor(Math.random() * 3) - 1;
                const dy = (inWater || isWater(x, y + 1)) ? (Math.floor(Math.random() * 3) - 1) : 0;
                // Restriction: No "down" movement if dy is positive unless water
                const safeDy = (dy > 0 && !inWater && !isWater(x, y + 1)) ? 0 : dy;
                const nx = Math.max(0, Math.min(WORLD_WIDTH - 1, x + dx));
                const ny = Math.max(0, Math.min(WORLD_HEIGHT - 1, y + safeDy));
                if (!isSolid(nx, ny)) { x = nx; y = ny; moved = true; }
              }
            }
          }

          if (traits.photosynthesisLevel > 0) energy += getSunlight(x, prev.time) * traits.photosynthesisLevel * 0.4;
          if (inWater) hydration = Math.min(MAX_HYDRATION, hydration + 50);
          
          const foodIdx = currentPlants.findIndex(p => Math.abs(p.pos.x - x) <= 1 && Math.abs(p.pos.y - y) <= 1);
          if (foodIdx !== -1) {
            energy = Math.min(MAX_ENERGY, energy + 40);
            currentPlants[foodIdx].energy -= 40;
          }

          const usage = moved ? traits.metabolism : (traits.metabolism * traits.restEfficiency);
          energy = Math.max(0, energy - usage);
          hydration = Math.max(0, hydration - traits.waterEfficiency);

          if (isStarving || hydration <= 0) health -= 8;
          else if (energy > 200 && health < 100) health += 2;

          // Mating Logic
          if (energy > 180 && hydration > 120 && currentTimeMillis - clone.lastMated > 50000) {
            const partner = prev.clones.find(other => other.id !== clone.id && other.sex !== clone.sex && other.pos.x === x && other.pos.y === y && other.energy > 150);
            if (partner) {
              matingTimer++;
              if (matingTimer >= 20) {
                newClones.push({
                  id: `c-${Date.now()}-${Math.random()}`,
                  pos: { x, y: Math.max(0, y - 1) },
                  energy: 160, hydration: 160, health: 100,
                  sex: Math.random() > 0.5 ? 'M' : 'F',
                  traits: mutateTraits({ ...traits, metabolism: (traits.metabolism + partner.traits.metabolism) / 2 }),
                  age: 0, memory: [], generation: Math.max(clone.generation, partner.generation) + 1,
                  isSwimming: false, matingTimer: 0, matingTargetId: null, lastMated: 0, currentPerception: [], isUsingMemory: false
                });
                energy -= 100;
                matingTimer = 0;
                clone.lastMated = currentTimeMillis;
                partner.lastMated = currentTimeMillis;
              }
            } else { matingTimer = 0; }
          } else { matingTimer = 0; }

          return { ...clone, pos: { x, y }, traits, energy, hydration, health: Math.max(0, health), memory, matingTimer, lastMated: clone.lastMated, currentPerception: perception, isUsingMemory, interactionTarget, isSwimming: inWater };
        }).filter(c => c.health > 0);

        return { ...prev, time: nextTime, plants: updatedPlants, clones: [...updatedClones, ...newClones] };
      });
    };

    gameLoopRef.current = window.setInterval(tick, 200);
    return () => { if (gameLoopRef.current) clearInterval(gameLoopRef.current); };
  }, [gameState.mutationEnabled, gameState.mutationRate]);

  const handleMove = (dx: number, dy: number) => {
    setGameState(prev => {
      let newX = Math.max(0, Math.min(WORLD_WIDTH - 1, prev.mainPlayerPos.x + dx));
      let newY = Math.max(0, Math.min(WORLD_HEIGHT - 1, prev.mainPlayerPos.y + dy));
      if (isSolid(newX, newY)) { newX = prev.mainPlayerPos.x; newY = prev.mainPlayerPos.y; }
      return { ...prev, mainPlayerPos: { x: newX, y: newY }, moves: prev.moves + 1 };
    });
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp': case 'w': handleMove(0, -1); break;
        case 'ArrowDown': case 's': handleMove(0, 1); break;
        case 'ArrowLeft': case 'a': handleMove(-1, 0); break;
        case 'ArrowRight': case 'd': handleMove(1, 0); break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState.mainPlayerPos]);

  const scrollOffset = useMemo(() => {
    const half = Math.floor(VIEWPORT_WIDTH / 2);
    let start = gameState.mainPlayerPos.x - half;
    return Math.max(0, Math.min(WORLD_WIDTH - VIEWPORT_WIDTH, start));
  }, [gameState.mainPlayerPos.x]);

  const updateTraits = (id: string, newTraits: Partial<Traits>) => {
    setGameState(prev => ({
      ...prev,
      clones: prev.clones.map(c => c.id === id ? { ...c, traits: { ...c.traits, ...newTraits } } : c),
      plants: prev.plants.map(p => p.id === id ? { ...p, traits: { ...p.traits, ...newTraits } } : p),
    }));
  };

  return (
    <div className="min-h-screen w-full flex flex-col md:flex-row bg-slate-950 text-slate-200 overflow-hidden relative font-sans">
      {/* SIDEBAR */}
      <div className="w-full md:w-80 p-6 bg-slate-900/95 border-r border-slate-800 flex flex-col gap-6 z-10 shadow-2xl">
        <div className="flex items-center gap-2">
           <div className="w-3 h-3 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_10px_#10b981]"></div>
           <h1 className="pixel-font text-lg text-emerald-400 tracking-tighter">BIOME-X</h1>
        </div>
        
        <div className="bg-slate-800/40 p-4 rounded-xl border border-slate-700/50 space-y-4">
          <div className="flex justify-between items-center text-[10px] font-black text-slate-500 uppercase tracking-widest">
             <span>Mutation Engine</span>
             <button onClick={() => setGameState(s => ({...s, mutationEnabled: !s.mutationEnabled}))} className={`px-2 py-1 rounded ${gameState.mutationEnabled ? 'bg-emerald-600 text-white' : 'bg-slate-700'}`}>{gameState.mutationEnabled ? 'ON' : 'OFF'}</button>
          </div>
          <input type="range" min="0" max="0.05" step="0.001" value={gameState.mutationRate} onChange={(e) => setGameState(s => ({...s, mutationRate: parseFloat(e.target.value)}))} className="w-full accent-emerald-500" />
        </div>

        <button onClick={() => spawnClone()} className="w-full bg-emerald-600 hover:bg-emerald-500 p-4 rounded-xl font-black text-xs uppercase tracking-widest shadow-lg transition-transform active:scale-95">Inject Specimen</button>

        <div className="flex-1 overflow-y-auto scrollbar-none space-y-2">
           <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">Live Log</h4>
           {gameState.clones.slice(-8).reverse().map(c => (
              <div key={c.id} className="p-3 bg-slate-800/30 rounded-lg border border-slate-700/30 text-[9px] flex flex-col gap-1">
                 <div className="flex justify-between">
                    <span className="font-bold text-white uppercase">{c.sex} GEN-{c.generation}</span>
                    <span className="text-red-400">HP {Math.round(c.health)}%</span>
                 </div>
                 {c.interactionTarget && (
                    <div className="text-amber-400 italic">Target: {c.interactionTarget.name}</div>
                 )}
              </div>
           ))}
        </div>
      </div>

      {/* GAME VIEWPORT */}
      <div className="flex-1 relative flex items-center justify-center bg-slate-950 overflow-hidden">
        <div className="absolute inset-0 bg-grid opacity-10"></div>
        <div className="relative shadow-2xl overflow-hidden border-2 border-slate-800 rounded-xl" style={{ width: VIEWPORT_WIDTH * TILE_SIZE, height: WORLD_HEIGHT * TILE_SIZE }}>
          <div className="flex absolute top-0 left-0 transition-transform duration-500" style={{ transform: `translateX(-${scrollOffset * TILE_SIZE}px)` }}>
            
            <div className="grid" style={{ gridTemplateColumns: `repeat(${WORLD_WIDTH}, ${TILE_SIZE}px)`, gridTemplateRows: `repeat(${WORLD_HEIGHT}, ${TILE_SIZE}px)` }}>
              {gameState.map.map((row, y) => row.map((tile, x) => <Tile key={`${x}-${y}`} type={tile.type} />))}
            </div>

            {/* Plants */}
            {gameState.plants.map(p => (
              <div key={p.id} onClick={() => setGameState(s => ({...s, selectedEntityId: p.id}))} className={`absolute cursor-pointer transition-all ${p.isTree ? '-translate-y-24' : ''}`} style={{ width: TILE_SIZE, height: TILE_SIZE * (p.isTree ? 3 : 1), left: p.pos.x * TILE_SIZE, top: p.pos.y * TILE_SIZE, opacity: Math.max(0.1, p.energy / (p.isTree ? 800 : MAX_ENERGY)) }}>
                {p.isTree ? (
                  <div className="flex flex-col items-center">
                    <div className="bg-emerald-800 rounded-full w-12 h-12 flex items-center justify-center border-2 border-emerald-600 shadow-xl">🌳</div>
                    <div className="w-4 h-24 bg-amber-900 border-x border-amber-800"></div>
                  </div>
                ) : (
                  <div className="w-4 h-4 rounded-full bg-emerald-400 mx-auto mt-6 shadow-[0_0_10px_#34d399]"></div>
                )}
              </div>
            ))}

            {/* AI Clones */}
            {gameState.clones.map(c => (
              <div key={c.id} onClick={() => setGameState(s => ({...s, selectedEntityId: c.id}))} className="absolute transition-all duration-300 cursor-pointer z-20 group" style={{ width: TILE_SIZE, height: TILE_SIZE, left: c.pos.x * TILE_SIZE, top: c.pos.y * TILE_SIZE, opacity: Math