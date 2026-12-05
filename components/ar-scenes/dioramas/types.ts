export interface DioramaPropSpec {
  id: string;
  model: string | number;
  startPos: [number, number, number];
  endPos?: [number, number, number];
  startRot?: [number, number, number];
  endRot?: [number, number, number];
  scale: number;
  durationMs?: number;
  easing?: 'EaseOut' | 'Bounce' | 'EaseInEaseOut' | 'Linear';
  orbitWisps?: boolean;
}

export interface DioramaSpec {
  id: string;
  showStageBase?: boolean;
  triggerDelayMs?: number;
  props: DioramaPropSpec[];
}