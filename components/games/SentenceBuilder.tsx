
import React, { useState, useEffect, useCallback } from 'react';
import Card from '../common/Card';
import Button from '../common/Button';
import LoadingSpinner from '../common/LoadingSpinner';
import { getJumbledSentence } from '../../services/geminiService';
import { usePerformanceTracker } from '../../hooks/usePerformanceTracker';

interface SentenceBuilderProps {
  onBack: () => void;
}

type Difficulty = 'Easy' | 'Medium' | 'Hard';

const SentenceBuilder: React.FC<SentenceBuilderProps> = ({ onBack }) => {
    const [difficulty, setDifficulty] = useState<Difficulty>('Easy');
    const [sentenceData, setSentenceData] = useState<{ original: string; jumbled: string[] } | null>(null);
    const [userSentence, setUserSentence] = useState<string[]>([]);
    const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isRevealed, setIsRevealed] = useState(false);

    // Performance Tracking
    const { updateStats } = usePerformanceTracker();
    const [startTime, setStartTime] = useState<number | null>(null);

    const fetchSentence = useCallback(async () => {
        setIsLoading(true);
        setFeedback(null);
        setUserSentence([]);
        setIsRevealed(false);
        try {
            const result = await getJumbledSentence(difficulty);
            setSentenceData(JSON.parse(result));
            setStartTime(Date.now());
        } catch (error) {
            console.error("Failed to fetch sentence:", error);
        } finally {
            setIsLoading(false);
        }
    }, [difficulty]);

    useEffect(() => {
        fetchSentence();
    }, [fetchSentence]);

    const handleWordClick = (word: string, index: number) => {
        if (feedback === 'correct' || isRevealed) return;
        const newJumbled = [...sentenceData!.jumbled];
        newJumbled.splice(index, 1);
        setSentenceData({ ...sentenceData!, jumbled: newJumbled });
        setUserSentence([...userSentence, word]);
        setFeedback(null); // Clear incorrect feedback on interaction
    };

    const handleAssembledWordClick = (word: string, index: number) => {
        if (feedback === 'correct' || isRevealed) return;
        const newUserSentence = [...userSentence];
        newUserSentence.splice(index, 1);
        setUserSentence(newUserSentence);
        setSentenceData({ ...sentenceData!, jumbled: [...sentenceData!.jumbled, word] });
        setFeedback(null); // Clear incorrect feedback on interaction
    };

    const checkAnswer = () => {
        const assembledSentence = userSentence.join(' ');
        if (assembledSentence === sentenceData?.original) {
            setFeedback('correct');
            if (startTime) {
                const completionTime = (Date.now() - startTime) / 1000;
                updateStats('sentenceBuilder', {
                    score: 10,
                    time: completionTime,
                    hints: 0,
                });
            }
        } else {
            setFeedback('incorrect');
        }
    };

    const handleReveal = () => {
        if (!sentenceData) return;
        setIsRevealed(true);
        const originalWords = sentenceData.original.split(' ');
        setUserSentence(originalWords);
        setSentenceData({ ...sentenceData, jumbled: [] }); // Clear the word bank
        setFeedback(null);

        if (startTime) {
            const completionTime = (Date.now() - startTime) / 1000;
            updateStats('sentenceBuilder', {
                score: 0,
                time: completionTime,
                hints: 1,
            });
        }
    };

    const handleReset = () => {
        if (!sentenceData) return;
        setSentenceData({ ...sentenceData, jumbled: [...sentenceData.jumbled, ...userSentence]});
        setUserSentence([]);
        setFeedback(null);
    }

    const isGameOver = feedback === 'correct' || isRevealed;
    
    return (
        <div>
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200">Sentence Builder</h2>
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
                </div>

                {isLoading ? <LoadingSpinner /> : (
                    <>
                        <div className="min-h-[100px] p-4 bg-slate-100 dark:bg-slate-900/50 rounded-lg border-2 border-dashed border-slate-300 dark:border-slate-600 flex flex-wrap items-center gap-2">
                            {userSentence.map((word, index) => (
                                <button key={index} onClick={() => handleAssembledWordClick(word, index)} className="bg-white dark:bg-slate-700 px-3 py-1.5 rounded-md shadow-sm text-lg font-medium text-slate-800 dark:text-slate-200" disabled={isGameOver}>
                                    {word}
                                </button>
                            ))}
                        </div>
                        
                        <div className="my-4 text-center text-slate-500 dark:text-slate-400">&uarr; Build your sentence here &uarr;</div>
                        
                        <div className="min-h-[100px] p-4 flex flex-wrap items-center justify-center gap-2">
                            {sentenceData?.jumbled.map((word, index) => (
                                <button key={index} onClick={() => handleWordClick(word, index)} className="bg-teal-100 dark:bg-teal-900/50 px-3 py-1.5 rounded-md text-lg font-medium text-teal-800 dark:text-teal-200 hover:bg-teal-200 dark:hover:bg-teal-900 transition-colors" disabled={isGameOver}>
                                    {word}
                                </button>
                            ))}
                        </div>
                    </>
                )}

                <div className="mt-6 flex flex-wrap justify-end items-center gap-2">
                    <Button onClick={fetchSentence} variant="secondary">Next Sentence</Button>
                    <Button onClick={handleReveal} variant="secondary" disabled={isGameOver}>Reveal Answer</Button>
                    <Button onClick={checkAnswer} disabled={userSentence.length === 0 || isGameOver}>Check Answer</Button>
                </div>

                {feedback === 'correct' && !isRevealed && (
                    <div className="mt-4 p-4 text-center rounded-md bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-300">
                        <p className="font-semibold">That's correct! Great job!</p>
                        <p className="mt-1">"{sentenceData?.original}"</p>
                    </div>
                )}
                {feedback === 'incorrect' && (
                    <div className="mt-4 p-4 text-center rounded-md bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-300">
                        <p className="font-semibold">Not quite right. Try rearranging the words.</p>
                        <Button variant="secondary" onClick={handleReset} className="mt-2">Reset</Button>
                    </div>
                )}
                 {isRevealed && (
                    <div className="mt-4 p-4 text-center rounded-md bg-sky-100 dark:bg-sky-900/50 text-sky-700 dark:text-sky-300">
                        <p className="font-semibold">The correct sentence is:</p>
                        <p className="mt-1">"{sentenceData?.original}"</p>
                    </div>
                )}
            </Card>
        </div>
    );
};

export default SentenceBuilder;
