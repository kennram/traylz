import { DioramaSpec } from './types';

const GOLDEN_POT_MODEL = require('@/assets/models/golden_pot.glb');
const HAPENNY_BRIDGE_MODEL = require('@/assets/models/golden_pot.glb');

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

export const HAPENNY_BRIDGE_DIORAMA: DioramaSpec = {
  id: 'tb_hapenny_bridge_diorama',
  showStageBase: true,
  triggerDelayMs: 250,
  props: [
    {
      id: 'hapenny_bridge_arch',
      model: HAPENNY_BRIDGE_MODEL,
      startPos: [0, -0.45, 0],
      endPos: [0, -0.18, 0],
      startRot: [0, -25, 0],
      endRot: [0, 0, 0],
      scale: 0.85,
      durationMs: 1100,
      easing: 'EaseOut',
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

  if (
    event.id === 'event_tb_hapenny_bridge' ||
    event.title?.toLowerCase().includes('half a penny')
  ) {
    return HAPENNY_BRIDGE_DIORAMA;
  }

  return null;
}