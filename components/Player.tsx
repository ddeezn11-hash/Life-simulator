
import React from 'react';
import { Position } from '../types';
import { TILE_SIZE } from '../constants';

interface PlayerProps {
  pos: Position;
}

const Player: React.FC<PlayerProps> = ({ pos }) => {
  return (
    <div 
      className="absolute transition-all duration-200 ease-out z-20 flex flex-col items-center justify-center pointer-events-none"
      style={{
        width: TILE_SIZE,
        height: TILE_SIZE,
        left: pos.x * TILE_SIZE,
        top: pos.y * TILE_SIZE,
      }}
    >
      <div className="text-[8px] bg-indigo-500 text-white px-1 rounded mb-1 font-bold uppercase tracking-tighter shadow-sm">Main</div>
      <div className="w-8 h-8 bg-indigo-600 rounded-full border-2 border-white shadow-xl flex items-center justify-center">
        <div className="w-1.5 h-1.5 bg-white rounded-full mr-1 animate-ping"></div>
        <div className="w-1.5 h-1.5 bg-white rounded-full animate-ping"></div>
      </div>
      <div className="absolute -bottom-1 w-6 h-1.5 bg-black/40 rounded-full blur-[1px]"></div>
    </div>
  );
};

export default Player;
