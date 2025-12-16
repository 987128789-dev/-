import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ShapeType, HandPosition } from '../types';
import { 
  generateTreePositions, 
  generateHeartPositions, 
  generateTextPositions, 
  generateScatterPositions,
  generateHeartColors 
} from '../utils/shapeGenerator';

interface ParticlesProps {
  shape: ShapeType;
  handPosition: HandPosition;
}

const COUNT = 12000; // Total particles

const Particles: React.FC<ParticlesProps> = ({ shape, handPosition }) => {
  const pointsRef = useRef<THREE.Points>(null);
  const hoverRef = useRef({ x: 0, y: 0, z: 0 });

  // Pre-calculate all positions and colors
  const { positions: treePos, colors: treeColors } = useMemo(() => generateTreePositions(COUNT), []);
  const heartPos = useMemo(() => generateHeartPositions(COUNT), []);
  const textPos = useMemo(() => generateTextPositions(COUNT), []);
  const scatterPos = useMemo(() => generateScatterPositions(COUNT), []);
  
  const heartColors = useMemo(() => generateHeartColors(COUNT), []);

  // Current active positions array in state (to avoid recreating buffers)
  const bufferPositions = useMemo(() => new Float32Array(COUNT * 3), []);
  const bufferColors = useMemo(() => new Float32Array(COUNT * 3), []);
  const bufferSizes = useMemo(() => new Float32Array(COUNT), []);

  // Initialize buffers
  useMemo(() => {
    for (let i = 0; i < COUNT; i++) {
      // Start scattered
      bufferPositions[i * 3] = scatterPos[i * 3];
      bufferPositions[i * 3 + 1] = scatterPos[i * 3 + 1];
      bufferPositions[i * 3 + 2] = scatterPos[i * 3 + 2];

      bufferColors[i * 3] = treeColors[i * 3];
      bufferColors[i * 3 + 1] = treeColors[i * 3 + 1];
      bufferColors[i * 3 + 2] = treeColors[i * 3 + 2];
      
      bufferSizes[i] = Math.random() * 0.2 + 0.05;
    }
  }, [scatterPos, treeColors]);

  useFrame((state) => {
    if (!pointsRef.current) return;
    
    // Smooth hand follow
    // Map hand normalized (-1 to 1) to 3D space range (roughly -10 to 10)
    const targetX = handPosition.x * 8;
    const targetY = handPosition.y * 6;
    const targetZ = handPosition.z * 2;

    hoverRef.current.x += (targetX - hoverRef.current.x) * 0.1;
    hoverRef.current.y += (targetY - hoverRef.current.y) * 0.1;
    hoverRef.current.z += (targetZ - hoverRef.current.z) * 0.1;

    const positions = pointsRef.current.geometry.attributes.position.array as Float32Array;
    const colors = pointsRef.current.geometry.attributes.color.array as Float32Array;
    
    // Determine target based on shape prop
    let targetArr = scatterPos;
    let targetColorArr = treeColors; // Default color scheme

    if (shape === ShapeType.TREE) {
        targetArr = treePos;
        targetColorArr = treeColors;
    } else if (shape === ShapeType.HEART) {
        targetArr = heartPos;
        targetColorArr = heartColors; // Pink palette for Heart
    } else if (shape === ShapeType.TEXT) {
        targetArr = textPos;
        targetColorArr = treeColors; // Keep default for text
    } else {
        targetArr = scatterPos;
        targetColorArr = treeColors; // Keep default for scatter
    }

    const time = state.clock.getElapsedTime();

    for (let i = 0; i < COUNT; i++) {
      const ix = i * 3;
      const iy = i * 3 + 1;
      const iz = i * 3 + 2;

      // --- Position Logic ---
      let tx = targetArr[ix];
      let ty = targetArr[iy];
      let tz = targetArr[iz];

      if (shape !== ShapeType.SCATTER) {
        tx += hoverRef.current.x;
        ty += hoverRef.current.y;
        tz += hoverRef.current.z;
      }

      // Noise / Animation
      if (shape === ShapeType.TREE) {
         tx += Math.sin(time * 2 + ty) * 0.05; 
      } else if (shape === ShapeType.SCATTER) {
         ty -= 0.02;
         if (positions[iy] < -10) positions[iy] = 10;
      }

      const lerpFactor = 0.05;
      positions[ix] += (tx - positions[ix]) * lerpFactor;
      positions[iy] += (ty - positions[iy]) * lerpFactor;
      positions[iz] += (tz - positions[iz]) * lerpFactor;

      if (shape === ShapeType.SCATTER) {
         positions[iy] -= 0.05;
         if (positions[iy] < -10) positions[iy] = 10;
      }

      // --- Color Logic ---
      const colorLerp = 0.02; // Slower transition for colors
      colors[ix] += (targetColorArr[ix] - colors[ix]) * colorLerp;
      colors[iy] += (targetColorArr[iy] - colors[iy]) * colorLerp;
      colors[iz] += (targetColorArr[iz] - colors[iz]) * colorLerp;
    }

    pointsRef.current.geometry.attributes.position.needsUpdate = true;
    pointsRef.current.geometry.attributes.color.needsUpdate = true;
    
    pointsRef.current.rotation.y = Math.sin(time * 0.2) * 0.1;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={COUNT}
          array={bufferPositions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={COUNT}
          array={bufferColors}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-size"
          count={COUNT}
          array={bufferSizes}
          itemSize={1}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.12}
        vertexColors
        transparent
        opacity={0.6}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
};

export default Particles;