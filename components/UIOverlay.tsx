import React from 'react';
import { ShapeType, GestureType } from '../types';

interface UIOverlayProps {
  currentShape: ShapeType;
  gesture: GestureType;
  cameraReady: boolean;
}

const UIOverlay: React.FC<UIOverlayProps> = ({ currentShape, gesture, cameraReady }) => {
  const getGestureLabel = (g: GestureType) => {
    switch (g) {
      case 'Closed_Fist': return 'Fist (Tree)';
      case 'Open_Palm': return 'Open Hand (Scatter)';
      case 'Victory': return 'Peace Sign (Message)';
      case 'Il_V': return 'Thumb Up/Pinch (Love)';
      default: return 'Waiting for hand...';
    }
  };

  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-6 z-10">
      {/* Header */}
      <div className="text-center mt-4">
        <h1 className="text-3xl md:text-5xl text-[#d4af37] tracking-widest font-bold drop-shadow-[0_0_10px_rgba(212,175,55,0.8)]" style={{ fontFamily: 'Cinzel, serif' }}>
          NOËL LUMIÈRE
        </h1>
        <p className="text-[#2e8b57] text-xs mt-2 tracking-[0.3em] font-serif uppercase">
          Interactive Gesture Experience
        </p>
      </div>

      {/* Loading / Status */}
      {!cameraReady && (
        <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-80 z-20">
          <div className="text-[#d4af37] text-xl font-serif animate-pulse text-center">
            <p className="mb-4">Initializing Vision System...</p>
            <p className="text-sm opacity-60">Please allow camera access</p>
          </div>
        </div>
      )}

      {/* Instructions & Status */}
      <div className="flex flex-col md:flex-row justify-between items-end gap-4 text-[#e0e0e0] font-serif">
        
        {/* Controls Box - Smaller & Cornered */}
        <div className="bg-[#021a12] bg-opacity-70 p-3 border border-[#d4af37] border-opacity-30 rounded backdrop-blur-sm shadow-lg transform scale-90 origin-bottom-left">
          <h3 className="text-[#d4af37] uppercase tracking-widest mb-1 border-b border-[#d4af37] border-opacity-30 pb-1 text-[10px]">Controls</h3>
          <ul className="space-y-1 text-xs">
            <li className={`flex items-center gap-2 ${gesture === 'Closed_Fist' ? 'text-white font-bold' : 'opacity-70'}`}>
              <span className="w-4">✊</span> <span>Fist: Form Tree</span>
            </li>
            <li className={`flex items-center gap-2 ${gesture === 'Open_Palm' ? 'text-white font-bold' : 'opacity-70'}`}>
              <span className="w-4">🖐</span> <span>Open: Scatter Snow</span>
            </li>
            <li className={`flex items-center gap-2 ${gesture === 'Il_V' ? 'text-white font-bold' : 'opacity-70'}`}>
              <span className="w-4">🤌</span> <span>Pinch/Thumb: Love</span>
            </li>
            <li className={`flex items-center gap-2 ${gesture === 'Victory' ? 'text-white font-bold' : 'opacity-70'}`}>
              <span className="w-4">✌️</span> <span>Peace: Greeting</span>
            </li>
          </ul>
        </div>

        {/* Status Indicator */}
        <div className="text-right transform scale-90 origin-bottom-right">
           <div className="text-[10px] opacity-50 uppercase tracking-widest">Current State</div>
           <div className="text-xl text-[#d4af37] font-bold">{currentShape}</div>
           <div className="text-[10px] opacity-50 mt-1">Detected: {getGestureLabel(gesture)}</div>
        </div>
      </div>
    </div>
  );
};

export default UIOverlay;