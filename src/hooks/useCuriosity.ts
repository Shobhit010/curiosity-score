import { useState, useEffect, useCallback } from 'react';
import { GameState, Discovery } from '../types';
import { SECRETS, LEVEL_THRESHOLDS } from '../constants';

export function useCuriosity() {
  const [state, setState] = useState<GameState>(() => {
    const saved = localStorage.getItem('curiosity_state');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse saved state', e);
      }
    }
    return {
      score: 0,
      discoveries: [],
      level: 1,
    };
  });

  useEffect(() => {
    localStorage.setItem('curiosity_state', JSON.stringify(state));
  }, [state]);

  const discover = useCallback((secretId: string) => {
    setState((prev) => {
      // Don't reward the same secret twice (or maybe reward less?)
      // For this design, let's say unique discoveries matter most
      const alreadyDiscovered = prev.discoveries.some(d => d.secretId === secretId);
      if (alreadyDiscovered) return prev;

      const secret = SECRETS.find(s => s.id === secretId);
      if (!secret) return prev;

      const newScore = prev.score + secret.points;
      const newDiscoveries = [...prev.discoveries, { secretId, timestamp: Date.now() }];
      
      // Calculate new level
      let newLevel = 1;
      for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
        if (newScore >= LEVEL_THRESHOLDS[i]) {
          newLevel = i + 1;
          break;
        }
      }

      return {
        score: newScore,
        discoveries: newDiscoveries,
        level: newLevel,
      };
    });
  }, []);

  const reset = useCallback(() => {
    setState({
      score: 0,
      discoveries: [],
      level: 1,
    });
  }, []);

  return {
    ...state,
    discover,
    reset,
    isDiscovered: (id: string) => state.discoveries.some(d => d.secretId === id),
  };
}
