
export interface ProgressData {
  weeklyProgress: { name: string; progress: number }[];
  focusAreas: { name: string; value: number }[];
  stats: { label: string; value: string; change: string; changeType: 'increase' | 'decrease' }[];
}

export interface FeedbackContent {
    rating: number;
    feedbackText: string;
    suggestions: string[];
}

export type GameId = 'wordUnscrambler' | 'sentenceBuilder';

export interface GameStats {
  averageScore: number;
  fastestTime: number | null; // in seconds
  hintsUsed: number;
  gamesPlayed: number;
}

export interface AllGameStats {
  wordUnscrambler: GameStats;
  sentenceBuilder: GameStats;
}
