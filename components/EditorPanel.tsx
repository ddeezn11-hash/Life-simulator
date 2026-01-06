
import React, { useState } from 'react';
import { CloneEntity, PlantEntity, Traits } from '../types';
// Fix: Imported missing constants to resolve build errors on lines 81 and 92.
import { MAX_ENERGY, MAX_HYDRATION } from '../constants';

interface EditorPanelProps {
  selectedEntity: CloneEntity | PlantEntity | null;
  onUpdateTraits: (id: string, traits: Partial<Traits>) => void;
  onClose: () => void;
}

const EditorPanel: React.FC<EditorPanelProps> = ({ selectedEntity, onUpdateTraits, onClose }) => {
  const [activeTab, setActiveTab] = useState<'vitals' | 'cognition' | 'genetics'>('vitals');
  
  if (!selectedEntity) return null;

  const isClone = 'sex' in selectedEntity;
  const clone = selectedEntity as CloneEntity;

  const getActionState = () => {
    if (!isClone) return 'Photosynthesizing';
    if (clone.health < 30) return 'Physical Decay Imminent';
    if (clone.matingTimer > 0) return 'Executing Mating Protocol';
    if (clone.hydration < 50) return 'Searching Memory for Water';
    if (clone.energy < 70) return 'Scouting Food Landmarks';
    if (clone.hydration < 100) return 'Maintaining Hydration Balance';
    return 'Optimized Exploration';
  };

  return (
    <div className="absolute right-4 top-4 w-80 bg-slate-900/98 border border-slate-700 rounded-2xl shadow-2xl backdrop-blur-xl z-50 text-xs flex flex-col max-h-[90vh] ring-1 ring-white/10 overflow-hidden border-b-4 border-emerald-900/50">
      {/* Header */}
      <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
        <div className="flex items-center gap-2">
           <div className={`w-2.5 h-2.5 rounded-full ${isClone ? (clone.sex === 'M' ? 'bg-blue-400 shadow-[0_0_8px_rgba(96,165,250,0.6)]' : 'bg-pink-400 shadow-[0_0_8px_rgba(244,114,182,0.6)]') : 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)]'}`}></div>
           <h3 className="pixel-font text-white uppercase text-[9px] tracking-tight">{isClone ? 'CLONE' : 'PLANT'} ANALYZE: {selectedEntity.id.slice(-4)}</h3>
        </div>
        <button onClick={onClose} className="text-slate-500 hover:text-white bg-slate-800 w-6 h-6 rounded-lg flex items-center justify-center transition-all border border-slate-700">✕</button>
      </div>

      {/* Navigation Tabs */}
      <div className="flex bg-slate-900 border-b border-slate-800">
        {(['vitals', 'cognition', 'genetics'] as const).map(tab => (
          <button 
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-2.5 uppercase text-[8px] font-bold tracking-widest transition-all border-b-2 ${activeTab === tab ? 'text-emerald-400 border-emerald-400 bg-emerald-500/5' : 'text-slate-500 border-transparent hover:text-slate-300'}`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto p-5 scrollbar-thin">
        {activeTab === 'vitals' && (
          <div className="space-y-5 animate-in fade-in slide-in-from-right-2 duration-300">
            {/* AI Action Telemetry */}
            <div className="bg-slate-800/40 p-4 rounded-xl border border-slate-700/50">
               <span className="text-slate-500 uppercase font-black text-[8px] tracking-widest block mb-2 opacity-60">Neural Drive</span>
               <p className="text-emerald-400 font-bold uppercase tracking-tighter text-[11px] leading-tight">{getActionState()}</p>
            </div>

            {/* Health and Metabolic Levels */}
            <div className="bg-slate-800/40 p-4 rounded-xl border border-slate-700/50 space-y-4 shadow-inner">
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 uppercase font-black text-[8px] tracking-widest">Structural Integrity</span>
                  <span className="text-red-400 font-mono text-[10px] font-bold">{isClone ? Math.round(clone.health) : 100}%</span>
                </div>
                <div className="h-1.5 bg-slate-900 rounded-full overflow-hidden border border-slate-700">
                  <div className="h-full bg-red-500 transition-all duration-700 shadow-[0_0_8px_rgba(239,68,68,0.3)]" style={{width: `${isClone ? clone.health : 100}%`}}></div>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 uppercase font-black text-[8px] tracking-widest">Energy Reserves</span>
                  <span className="text-amber-500 font-mono text-[10px] font-bold">{Math.round(selectedEntity.energy)}u</span>
                </div>
                <div className="h-1.5 bg-slate-900 rounded-full overflow-hidden border border-slate-700">
                  <div className="h-full bg-amber-500 transition-all duration-700 shadow-[0_0_8px_rgba(245,158,11,0.3)]" style={{width: `${(selectedEntity.energy/MAX_ENERGY)*100}%`}}></div>
                </div>
              </div>

              {isClone && (
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500 uppercase font-black text-[8px] tracking-widest">Hydration Balance</span>
                    <span className="text-blue-500 font-mono text-[10px] font-bold">{Math.round(clone.hydration)}%</span>
                  </div>
                  <div className="h-1.5 bg-slate-900 rounded-full overflow-hidden border border-slate-700">
                    <div className="h-full bg-blue-500 transition-all duration-700 shadow-[0_0_8px_rgba(59,130,246,0.3)]" style={{width: `${(clone.hydration/MAX_HYDRATION)*100}%`}}></div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'cognition' && isClone && (
          <div className="space-y-5 animate-in fade-in slide-in-from-right-2 duration-300">
            {/* Visual Stream */}
            <div className="bg-slate-800/40 p-4 rounded-xl border border-slate-700/50">
               <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-3 border-b border-slate-700/50 pb-1">Retinal Input ({clone.traits.sightRange}u)</p>
               <div className="space-y-1.5 max-h-40 overflow-y-auto scrollbar-none">
                  {clone.currentPerception.length === 0 && <p className="text-slate-600 italic py-6 text-center text-[9px] uppercase tracking-tighter">No biological targets in range</p>}
                  {clone.currentPerception.map((obj, i) => (
                    <div key={i} className="flex justify-between items-center bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/50 hover:bg-slate-800 transition-all">
                       <div className="flex items-center gap-2.5">
                          <span className="text-sm scale-110">{obj.type === 'food' ? '🍗' : obj.type === 'water' ? '🌊' : obj.type === 'tree' ? '🌳' : '🧬'}</span>
                          <span className="text-[8px] font-bold text-slate-300 uppercase tracking-tight">{obj.type}</span>
                       </div>
                       <span className="text-[8px] text-emerald-400 font-mono">D:{Math.abs(obj.pos.x - clone.pos.x)}u</span>
                    </div>
                  ))}
               </div>
            </div>

            {/* Cognitive Records */}
            <div className="bg-slate-800/20 p-4 rounded-xl border border-slate-700/30">
               <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-3">Saved Landmarks</p>
               <div className="flex flex-wrap gap-2">
                  {clone.memory.length === 0 && <p className="text-slate-600 text-[8px] uppercase tracking-widest italic py-2">Memory Bank Empty</p>}
                  {clone.memory.map((m, i) => (
                    <div key={i} className="px-2 py-1.5 bg-slate-900 border border-slate-800 rounded-md text-[8px] font-bold text-emerald-400/80 flex items-center gap-2 hover:border-emerald-500/50 transition-all">
                      <div className="w-1 h-1 bg-emerald-500 rounded-full shadow-[0_0_4px_#10b981]"></div>
                      {m.type.toUpperCase()} @ {m.pos.x}
                    </div>
                  ))}
               </div>
            </div>
          </div>
        )}

        {activeTab === 'genetics' && (
          <div className="space-y-5 animate-in fade-in slide-in-from-right-2 duration-300">
            <div className="bg-slate-800/30 p-4 rounded-xl border border-slate-800 space-y-5 shadow-inner">
              {!isClone && (
                <div className="bg-emerald-500/5 p-3 rounded-lg border border-emerald-500/10 mb-2">
                  <p className="text-emerald-400 font-bold uppercase text-[9px] tracking-tight">Flora Synthesis Engine</p>
                  <p className="text-slate-500 text-[8px] mt-1">Adjusting plant traits affects growth rate and energy extraction from sunlight.</p>
                </div>
              )}
              
              <div>
                 <div className="flex justify-between mb-2 text-[9px]">
                   <label className="text-slate-400 font-bold uppercase tracking-tight">Photosynthetic Drive</label>
                   <span className="text-emerald-400 font-mono font-bold">{selectedEntity.traits.photosynthesisLevel.toFixed(1)}</span>
                 </div>
                 <input type="range" min="0" max="20" step="0.5" value={selectedEntity.traits.photosynthesisLevel} onChange={(e) => onUpdateTraits(selectedEntity.id, { photosynthesisLevel: parseFloat(e.target.value) })} className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500" />
              </div>

              {isClone && (
                <div>
                   <div className="flex justify-between mb-2 text-[9px]">
                     <label className="text-slate-400 font-bold uppercase tracking-tight">Retinal Radius (Sight)</label>
                     <span className="text-indigo-400 font-mono font-bold">{selectedEntity.traits.sightRange}u</span>
                   </div>
                   <input type="range" min="1" max="15" step="1" value={selectedEntity.traits.sightRange} onChange={(e) => onUpdateTraits(selectedEntity.id, { sightRange: parseInt(e.target.value) })} className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500" />
                </div>
              )}

              <div>
                 <div className="flex justify-between mb-2 text-[9px]">
                   <label className="text-slate-400 font-bold uppercase tracking-tight">Energy Burn Rate</label>
                   <span className="text-white font-mono font-bold">{selectedEntity.traits.metabolism.toFixed(2)}</span>
                 </div>
                 <input type="range" min="0.05" max="3.5" step="0.05" value={selectedEntity.traits.metabolism} onChange={(e) => onUpdateTraits(selectedEntity.id, { metabolism: parseFloat(e.target.value) })} className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-slate-400" />
              </div>

              {isClone && (
                <>
                  <div>
                    <div className="flex justify-between mb-2 text-[9px]">
                      <label className="text-slate-400 font-bold uppercase tracking-tight">Locomotive Strength</label>
                      <span className="text-blue-400 font-mono font-bold">{clone.traits.speed.toFixed(2)}</span>
                    </div>
                    <input type="range" min="0.1" max="1.4" step="0.05" value={clone.traits.speed} onChange={(e) => onUpdateTraits(selectedEntity.id, { speed: parseFloat(e.target.value) })} className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500" />
                  </div>
                  <div>
                    <div className="flex justify-between mb-2 text-[9px]">
                      <label className="text-slate-400 font-bold uppercase tracking-tight">Hostility Variable</label>
                      <span className="text-red-400 font-mono font-bold">{(clone.traits.aggression*100).toFixed(0)}%</span>
                    </div>
                    <input type="range" min="0" max="1" step="0.05" value={clone.traits.aggression} onChange={(e) => onUpdateTraits(selectedEntity.id, { aggression: parseFloat(e.target.value) })} className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-red-500" />
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
      
      {/* Bio-Signature Stamp */}
      <div className="p-3 bg-slate-900 border-t border-slate-800 text-[8px] text-slate-600 flex justify-between uppercase tracking-widest font-black italic">
         <span className="text-emerald-900">GENESIS ENGINE 5.0</span>
         <span className="opacity-40">{isClone ? 'VERIFIED_LIFEFORM' : 'STATIONARY_FLORA'}</span>
      </div>
    </div>
  );
};

export default EditorPanel;
