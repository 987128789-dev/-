import React, { useState, useCallback } from 'react';
import Experience from './components/Experience';
import HandController from './components/HandController';
import UIOverlay from './components/UIOverlay';
import { ShapeType, GestureType, HandPosition } from './types';

const App: React.FC = () => {
  const [currentShape, setCurrentShape] = useState<ShapeType>(ShapeType.SCATTER);
  const [lastGesture, setLastGesture] = useState<GestureType>('None');
  const [handPosition, setHandPosition] = useState<HandPosition>({ x: 0, y: 0, z: 0 });
  const [cameraReady, setCameraReady] = useState(false);

  const handleGestureChange = useCallback((gesture: GestureType) => {
    setLastGesture(gesture);

    // Debounce or State Machine Logic
    switch (gesture) {
      case 'Closed_Fist':
        setCurrentShape(ShapeType.TREE);
        break;
      case 'Open_Palm':
        setCurrentShape(ShapeType.SCATTER);
        break;
      case 'Victory':
        setCurrentShape(ShapeType.TEXT);
        break;
      case 'Il_V':
        setCurrentShape(ShapeType.HEART);
        break;
      default:
        // Optional: Maintain last state if gesture is lost or distinct 'None' behavior?
        // Let's keep the last known valid shape for smoother UX
        break;
    }
  }, []);

  const handlePositionChange = useCallback((pos: HandPosition) => {
    setHandPosition(pos);
  }, []);

  return (
    <div className="relative w-full h-screen bg-[#021a12] overflow-hidden">
      <HandController 
        onGestureChange={handleGestureChange} 
        onPositionChange={handlePositionChange}
        onCameraStatus={setCameraReady}
      />
      
      <UIOverlay 
        currentShape={currentShape} 
        gesture={lastGesture} 
        cameraReady={cameraReady}
      />

      <div className="absolute inset-0 z-0">
        <Experience shape={currentShape} handPosition={handPosition} />
      </div>
    </div>
  );
};

export default App;
