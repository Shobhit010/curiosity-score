export type SecretType = 'hover' | 'click' | 'drag' | 'hold' | 'sequence' | 'proximity';

export interface Secret {
  id: string;
  type: SecretType;
  points: number;
  label: string;
  description?: string;
  level: 1 | 2 | 3; // 1: easy, 2: medium, 3: rare
}

export interface Discovery {
  secretId: string;
  timestamp: number;
}

export interface GameState {
  score: number;
  discoveries: Discovery[];
  level: number;
}
