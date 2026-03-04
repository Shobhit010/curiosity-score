import { Secret } from './types';

export const SECRETS: Secret[] = [
  { id: 'floating-cube-hover', type: 'hover', points: 10, label: 'The Observer', level: 1 },
  { id: 'hidden-sphere-click', type: 'click', points: 25, label: 'The Core', level: 1 },
  { id: 'corner-glitch', type: 'hover', points: 15, label: 'The Glitch', level: 1 },
  { id: 'particle-trail-drag', type: 'drag', points: 50, label: 'Stardust', level: 2 },
  { id: 'monolith-hold', type: 'hold', points: 100, label: 'Patience', level: 2 },
  { id: 'constellation-sequence', type: 'sequence', points: 250, label: 'The Architect', level: 3 },
  { id: 'void-proximity', type: 'proximity', points: 150, label: 'The Edge', level: 2 },
];

export const LEVEL_THRESHOLDS = [0, 100, 500, 1500, 5000];
