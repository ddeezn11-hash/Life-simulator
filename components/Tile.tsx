
import React from 'react';
import { TileType } from '../types';
import { TILE_COLORS } from '../constants';

interface TileProps {
  type: TileType;
}

const Tile: React.FC<TileProps> = ({ type }) => {
  const getIcon = () => {
    switch (type) {
      case TileType.CLOUD: return '☁️';
      case TileType.SUN_SPOT: return '✨';
      case TileType.WATER: return '🌊';
      default: return '';
    }
  };

  return (
    <div 
      className={`w-full h-full flex items-center justify-center transition-all duration-300 ${TILE_COLORS[type]}`}
    >
      <span className="text-xl select-none opacity-40">
        {getIcon()}
      </span>
    </div>
  );
};

export default React.memo(Tile);
