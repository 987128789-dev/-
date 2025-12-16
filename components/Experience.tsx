import React from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars, Sparkles } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import Particles from './Particles';
import { ShapeType, HandPosition } from '../types';

interface ExperienceProps {
  shape: ShapeType;
  handPosition: HandPosition;
}

const Experience: React.FC<ExperienceProps> = ({ shape, handPosition }) => {
  return (
    <Canvas camera={{ position: [0, 0, 15], fov: 60 }} dpr={[1, 2]}>
      <color attach="background" args={['#021a12']} />
      
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} intensity={1} color="#d4af37" />
      <pointLight position={[-10, -10, -10]} intensity={0.5} color="#004433" />

      {/* Main Particle System */}
      <Particles shape={shape} handPosition={handPosition} />

      {/* Background Decor */}
      <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
      <Sparkles count={200} scale={12} size={2} speed={0.4} opacity={0.5} color="#d4af37" />

      <EffectComposer disableNormalPass>
        <Bloom 
            luminanceThreshold={0.2} 
            mipmapBlur 
            intensity={0.8} 
            radius={0.6}
        />
      </EffectComposer>

      <OrbitControls 
        enableZoom={true} 
        enablePan={false} 
        maxPolarAngle={Math.PI / 1.5} 
        minPolarAngle={Math.PI / 3}
      />
    </Canvas>
  );
};

export default Experience;