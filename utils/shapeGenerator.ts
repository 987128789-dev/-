import * as THREE from 'three';

// Constants
const COUNT = 6000;
const TEXT_CANVAS_WIDTH = 1000;
const TEXT_CANVAS_HEIGHT = 300;

// Helper: Random point in sphere (for scatter)
export const generateScatterPositions = (count: number): Float32Array => {
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const r = 15 * Math.cbrt(Math.random());
    const theta = Math.random() * 2 * Math.PI;
    const phi = Math.acos(2 * Math.random() - 1);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = r * Math.cos(phi);
  }
  return positions;
};

// Helper: Tree Shape (Cone + Trunk)
export const generateTreePositions = (count: number): { positions: Float32Array, colors: Float32Array } => {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const treeColor = new THREE.Color('#2e8b57'); // SeaGreen
  const trunkColor = new THREE.Color('#4a3728'); // Dark Brown
  const lightColors = [
    new THREE.Color('#ff0000'), // Red
    new THREE.Color('#ffd700'), // Gold
    new THREE.Color('#ffffff'), // White
    new THREE.Color('#00bfff'), // Blue
    new THREE.Color('#800080'), // Purple
  ];

  for (let i = 0; i < count; i++) {
    const isTrunk = i < count * 0.1; // 10% trunk
    let x, y, z;
    let color = new THREE.Color();

    if (isTrunk) {
      // Trunk cylinder
      const radius = 0.5;
      const height = 4;
      const theta = Math.random() * 2 * Math.PI;
      const r = Math.sqrt(Math.random()) * radius;
      x = r * Math.cos(theta);
      y = (Math.random() * height) - 6; // Base offset
      z = r * Math.sin(theta);
      color.copy(trunkColor);
    } else {
      // Tree Cone
      const height = 12;
      const baseRadius = 5;
      
      // Use sqrt distribution to bias height towards bottom (0)
      // This prevents excessive density/brightness at the cone tip
      // Linear random would cluster too many points at the top relative to volume
      const hRatio = 1 - Math.sqrt(Math.random());
      const h = hRatio * height;
      
      const rAtH = ((height - h) / height) * baseRadius; // Radius at height
      const theta = Math.random() * 2 * Math.PI;
      const r = Math.sqrt(Math.random()) * rAtH;

      x = r * Math.cos(theta);
      y = h - 6; // Offset
      z = r * Math.sin(theta);

      // Lights decoration
      if (Math.random() > 0.92) {
         color.copy(lightColors[Math.floor(Math.random() * lightColors.length)]);
      } else {
         color.copy(treeColor);
         // Add some variation to green
         color.offsetHSL(0, 0, (Math.random() - 0.5) * 0.1);
      }
    }

    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;

    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;
  }
  return { positions, colors };
};

// Helper: Heart Shape
export const generateHeartPositions = (count: number): Float32Array => {
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    // Heart parametric equations
    // x = 16sin^3(t)
    // y = 13cos(t) - 5cos(2t) - 2cos(3t) - cos(4t)
    // z = variation for depth
    const t = Math.random() * 2 * Math.PI;
    // Spread randomly within the volume
    const s = Math.random(); // Scale factor for filling inside
    const scale = 0.3 * Math.sqrt(s); 
    
    // Distribute points to fill the volume
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    
    // Add depth thickness
    const z = (Math.random() - 0.5) * 4;

    positions[i * 3] = x * scale;
    positions[i * 3 + 1] = y * scale;
    positions[i * 3 + 2] = z;
  }
  return positions;
};

// Helper: Heart Colors (Pink Series)
export const generateHeartColors = (count: number): Float32Array => {
  const colors = new Float32Array(count * 3);
  const palette = [
    new THREE.Color('#ffb7c5'), // Sakura Pink
    new THREE.Color('#ff69b4'), // Hot Pink
    new THREE.Color('#ff1493'), // Deep Pink
    new THREE.Color('#db7093'), // Pale Violet Red
    new THREE.Color('#ffd700'), // Gold Accents
  ];

  for (let i = 0; i < count; i++) {
    const c = palette[Math.floor(Math.random() * palette.length)];
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }
  return colors;
};

// Helper: Text "Merry Christmas"
export const generateTextPositions = (count: number): Float32Array => {
  const canvas = document.createElement('canvas');
  canvas.width = TEXT_CANVAS_WIDTH;
  canvas.height = TEXT_CANVAS_HEIGHT;
  const ctx = canvas.getContext('2d');
  
  if (!ctx) return new Float32Array(count * 3);

  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 120px "Cinzel", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('MERRY', canvas.width / 2, canvas.height / 2 - 60);
  ctx.fillText('CHRISTMAS', canvas.width / 2, canvas.height / 2 + 60);

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const validPixels: {x: number, y: number}[] = [];

  // Sample pixels
  for (let y = 0; y < canvas.height; y += 4) {
    for (let x = 0; x < canvas.width; x += 4) {
      const index = (y * canvas.width + x) * 4;
      if (imageData.data[index] > 128) {
        validPixels.push({ x, y });
      }
    }
  }

  const positions = new Float32Array(count * 3);
  
  // If no pixels found (error state), return scatter
  if (validPixels.length === 0) return generateScatterPositions(count);

  for (let i = 0; i < count; i++) {
    // Pick a random valid pixel
    const pixel = validPixels[Math.floor(Math.random() * validPixels.length)];
    
    // Normalize to 3D space
    // Center the text
    const x = (pixel.x - canvas.width / 2) * 0.03;
    const y = -(pixel.y - canvas.height / 2) * 0.03; // Flip Y
    const z = (Math.random() - 0.5) * 0.5; // Slight depth

    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;
  }

  return positions;
};