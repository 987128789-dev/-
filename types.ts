export enum ShapeType {
  TREE = 'TREE',
  HEART = 'HEART',
  TEXT = 'TEXT',
  SCATTER = 'SCATTER'
}

export interface ParticleData {
  initialPosition: [number, number, number];
  treePosition: [number, number, number];
  heartPosition: [number, number, number];
  textPosition: [number, number, number];
  color: [number, number, number];
  size: number;
  speed: number;
}

export interface HandPosition {
  x: number;
  y: number;
  z: number;
}

export type GestureType = 'Closed_Fist' | 'Open_Palm' | 'Victory' | 'Il_V' | 'None';
