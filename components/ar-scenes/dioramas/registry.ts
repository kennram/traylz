import { DioramaSpec } from './types';

const GOLDEN_POT_MODEL = require('@/assets/models/golden_pot.glb');

export const HOFFMANN_BLACK_GATE_DIORAMA: DioramaSpec = {
  id: 'hoffmann_black_gate_pot',
  showStageBase: false,
  props: [
    {
      id: 'golden_pot',
      model: GOLDEN_POT_MODEL,
      startPos: [0, -0.22, 0],
      startRot: [0, 0, 0],
      scale: 0.92,
      orbitWisps: true,
    },
  ],
};

export function resolveEventDiorama(event?: any): DioramaSpec | null {
  if (!event) return null;

  // 1. Direct data-driven diorama attached to the event in seed graph / Supabase
  if (event.ar_assets?.diorama) {
    return event.ar_assets.diorama as DioramaSpec;
  }

  // 2. Prototype registry lookup by event ID / title
  if (
    event.id === 'evt-hoffmann-black-gate' ||
    event.title?.toLowerCase().includes('black gate')
  ) {
    return HOFFMANN_BLACK_GATE_DIORAMA;
  }

  return null;
}