
import React, { useState, useEffect, useCallback } from 'react';
import Card from '../common/Card';
import Button from '../common/Button';
import LoadingSpinner from '../common/LoadingSpinner';
import { getScrambledWord, getWordHint } from '../../services/geminiService';
import { usePerformanceTracker } from '../../hooks/usePerformanceTracker';

interface WordUnscramblerProps {
  onBack: () => void;
}

type Difficulty = 'Easy' | 'Medium' | 'Hard';

const WordUnscrambler: React.FC<WordUnscramblerProps> = ({ onBack }) => {
    const [difficulty, setDifficulty] = useState<Difficulty>('Easy');
    const [wordData, setWordData] = useState<{ original: string; scrambled: string } | null>(null);
    const [userInput, setUserInput] = useState('');
    const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
    const [score, setScore] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [hint, setHint] = useState<string | null>(null);
    const [isHintLoading, setIsHintLoading] = useState(false);
    const [isRevealed, setIsRevealed] = useState(false);

    // Performance Tracking
    const { updateStats } = usePerformanceTracker();
    const [startTime, setStartTime] = useState<number | null>(null);
    const [hintsThisRound, setHintsThisRound] = useState(0);

    const fetchWord = useCallback(async () => {
        setIsLoading(true);
        setFeedback(null);
        setUserInput('');
        setHint(null);
        setIsRevealed(false);
        setHintsThisRound(0);
        try {
            const result = await getScrambledWord(difficulty);
            setWordData(JSON.parse(result));
            setStartTime(Date.now());
        } catch (error) {
            console.error("Failed to fetch word:", error);
            setWordData({ original: "error", scrambled: "rorre" });
        } finally {
            setIsLoading(false);
        }
    }, [difficulty]);

    useEffect(() => {
        fetchWord();
    }, [difficulty, fetchWord]);

    const handleCheckAnswer = () => {
        if (userInput.trim().toLowerCase() === wordData?.original.toLowerCase()) {
            setFeedback('correct');
            setScore(prev => prev + 10);
            if (startTime) {
                const completionTime = (Date.now() - startTime) / 1000;
                updateStats('wordUnscrambler', {
                    score: 10,
                    time: completionTime,
                    hints: hintsThisRound
                });
            }
        } else {
            setFeedback('incorrect');
        }
    };

    const handleGetHint = async () => {
        if (!wordData) return;
        setIsHintLoading(true);
        setHintsThisRound(prev => prev + 1);
        try {
            const result = await getWordHint(wordData.original);
            const hintData = JSON.parse(result);
            setHint(hintData.hint);
            setScore(prev => Math.max(0, prev - 5)); // Deduct points for hint
        } catch (error) {
            console.error("Failed to get hint:", error);
            setHint("Could not load a hint.");
        } finally {
            setIsHintLoading(false);
        }
    };

    const handleReveal = () => {
        if (!wordData) return;
        setIsRevealed(true);
        setUserInput(wordData.original);
        setFeedback(null);
        setScore(prev => Math.max(0, prev - 2)); // Deduct points for revealing
        if (startTime) {
            const completionTime = (Date.now() - startTime) / 1000;
            updateStats('wordUnscrambler', {
                score: 0,
                time: completionTime,
                hints: hintsThisRound + 1 // Revealing counts as a major hint
            });
        }
    };
    
    const isGameOver = feedback === 'correct' || isRevealed;

    return (
        <div>
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200">Word Unscrambler</h2>
                <Button variant="secondary" onClick={onBack}>Back to Games</Button>
            </div>

            <Card>
                <div className="flex justify-between items-start mb-6">
                    <div>
                        <h3 className="font-semibold text-slate-700 dark:text-slate-300">Difficulty</h3>
                        <div className="flex space-x-2 mt-2">
                            {(['Easy', 'Medium', 'Hard'] as Difficulty[]).map(level => (
                                <button
                                    key={level}
                                    onClick={() => setDifficulty(level)}
                                    className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${difficulty === level ? 'bg-teal-500 text-white' : 'bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600'}`}
                                >
                                    {level}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="text-right">
                        <h3 className="font-semibold text-slate-700 dark:text-slate-300">Score</h3>
                        <p className="text-2xl font-bold text-teal-500">{score}</p>
                    </div>
                </div>

                {isLoading ? <LoadingSpinner /> : (
                    <div className="text-center py-8">
                        <p className="text-slate-500 dark:text-slate-400 mb-2">Unscramble the letters:</p>
                        <p className="text-4xl font-bold tracking-widest text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-slate-700 py-4 rounded-lg">
                            {wordData?.scrambled.toUpperCase()}
                        </p>
                    </div>
                )}
                
                {hint && (
                    <div className="my-4 p-3 text-center rounded-md bg-sky-100 dark:bg-sky-900/50 text-sky-700 dark:text-sky-300">
                        <p><span className="font-semibold">Hint:</span> {hint}</p>
                    </div>
                )}

                <div className="flex items-center space-x-2">
                    <input
                        type="text"
                        value={userInput}
                        onChange={(e) => setUserInput(e.target.value)}
                        placeholder="Your answer..."
                        className="w-full p-3 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md focus:ring-teal-500 focus:border-teal-500"
                        disabled={isGameOver}
                    />
                    <Button onClick={handleCheckAnswer} disabled={!userInput || isGameOver}>
                        Check
                    </Button>
                </div>

                <div className="mt-4 flex flex-wrap justify-between items-center gap-2">
                    <div className="flex flex-wrap gap-2">
                         <Button
                            variant="secondary"
                            onClick={handleGetHint}
                            isLoading={isHintLoading}
                            disabled={!!hint || isGameOver}
                         >
                            Get Hint (-5 pts)
                         </Button>
                         <Button
                            variant="secondary"
                            onClick={handleReveal}
                            disabled={isGameOver}
                         >
                            Reveal (-2 pts)
                         </Button>
                    </div>
                    <Button onClick={fetchWord}>Next Word</Button>
                </div>
                
                {feedback === 'correct' && (
                    <div className="mt-4 p-4 text-center rounded-md bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-300">
                        <p className="font-semibold">Correct! Well done!</p>
                    </div>
                )}
                {feedback === 'incorrect' && (
                    <div className="mt-4 p-4 text-center rounded-md bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-300">
                        <p className="font-semibold">Not quite, try again!</p>
                    </div>
                )}
                 {isRevealed && (
                    <div className="mt-4 p-4 text-center rounded-md bg-sky-100 dark:bg-sky-900/50 text-sky-700 dark:text-sky-300">
                        <p className="font-semibold">The answer was: {wordData?.original}</p>
                    </div>
                )}
            </Card>
        </div>
    );
};

export default WordUnscrambler;
