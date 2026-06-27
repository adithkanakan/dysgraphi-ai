
import { useCallback } from 'react';
import type { AllGameStats, GameStats, GameId } from '../types';

const STORAGE_KEY = 'dysgraphiAiGameStats';

const initialGameStats: GameStats = {
  averageScore: 0,
  fastestTime: null,
  hintsUsed: 0,
  gamesPlayed: 0,
};

const initialAllGameStats: AllGameStats = {
  wordUnscrambler: { ...initialGameStats },
  sentenceBuilder: { ...initialGameStats },
};

export const usePerformanceTracker = () => {
  const getStats = useCallback((): AllGameStats => {
    try {
      const statsJson = localStorage.getItem(STORAGE_KEY);
      if (statsJson) {
        // Merge with initial stats to ensure all keys are present
        const savedStats = JSON.parse(statsJson);
        return {
            wordUnscrambler: { ...initialGameStats, ...savedStats.wordUnscrambler },
            sentenceBuilder: { ...initialGameStats, ...savedStats.sentenceBuilder },
        };
      }
    } catch (error) {
      console.error("Failed to parse game stats from localStorage", error);
    }
    return initialAllGameStats;
  }, []);

  const updateStats = useCallback((
    gameId: GameId, 
    session: { score: number; time: number; hints: number }
  ) => {
    const allStats = getStats();
    const gameStats = allStats[gameId];

    const newGamesPlayed = gameStats.gamesPlayed + 1;
    
    // Calculate new average score
    const totalScore = (gameStats.averageScore * gameStats.gamesPlayed) + session.score;
    const newAverageScore = totalScore / newGamesPlayed;

    // Determine fastest time
    const newFastestTime = gameStats.fastestTime === null 
      ? session.time 
      : Math.min(gameStats.fastestTime, session.time);
      
    // Update hints
    const newHintsUsed = gameStats.hintsUsed + session.hints;

    allStats[gameId] = {
      averageScore: newAverageScore,
      fastestTime: newFastestTime,
      hintsUsed: newHintsUsed,
      gamesPlayed: newGamesPlayed,
    };

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(allStats));
    } catch (error) {
      console.error("Failed to save game stats to localStorage", error);
    }
  }, [getStats]);

  return { getStats, updateStats };
};
