
import React, { useState } from 'react';
import Card from './common/Card';
import Button from './common/Button';
import Feedback from './common/Feedback';
import { getFeedbackForText } from '../services/geminiService';
import type { FeedbackContent } from '../types';
import WarmUpCanvas from './WarmUpCanvas';
import { TargetIcon } from './icons/TargetIcon';

const exercises = [
  "Letter Formation",
  "Word Spacing",
  "Sentence Structure",
  "Paragraph Organization"
];
const difficulties = ["Easy", "Medium", "Hard"] as const;
type Difficulty = typeof difficulties[number];

const LearningMode: React.FC = () => {
  const [phase, setPhase] = useState<'warmup' | 'result' | 'exercise'>('warmup');
  
  const [selectedExercise, setSelectedExercise] = useState(exercises[0]);
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty>(difficulties[0]);
  const [userInput, setUserInput] = useState("");
  const [feedback, setFeedback] = useState<FeedbackContent | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [warmupResult, setWarmupResult] = useState({ error: 0, suggestedDifficulty: 'Easy' as Difficulty });

  const handleGetFeedback = async () => {
    if (!userInput) return;
    setIsLoading(true);
    setFeedback(null);

    const prompt = `The user is practicing "${selectedExercise}" at "${selectedDifficulty}" difficulty.`;
    try {
      const result = await getFeedbackForText(prompt, userInput);
      const parsedResult: FeedbackContent = JSON.parse(result);
      setFeedback(parsedResult);
    } catch (error) {
      console.error("Failed to parse feedback JSON", error);
      setFeedback({
        rating: 0,
        feedbackText: "Sorry, there was an error processing the feedback.",
        suggestions: ["Please try again."],
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleWarmupComplete = (averageError: number) => {
    let difficulty: Difficulty = "Easy";
    if (averageError < 20) {
        difficulty = "Hard";
    } else if (averageError < 50) {
        difficulty = "Medium";
    }
    setWarmupResult({ error: averageError, suggestedDifficulty: difficulty });
    setPhase('result');
  };
  
  const handleStartExercise = () => {
    setSelectedDifficulty(warmupResult.suggestedDifficulty);
    setPhase('exercise');
  };

  const formElementClasses = "w-full p-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm focus:ring-teal-500 focus:border-teal-500";

  if (phase === 'warmup') {
    return (
      <div className="max-w-4xl mx-auto">
        <h2 className="text-3xl font-bold text-slate-800 dark:text-slate-200 mb-2">Warm-up Phase</h2>
        <p className="text-slate-600 dark:text-slate-400 mb-6">Let's warm up your hand-eye coordination before we begin. Try to trace the moving dot as closely as you can.</p>
        <WarmUpCanvas onComplete={handleWarmupComplete} />
      </div>
    );
  }

  if (phase === 'result') {
    return (
        <div className="max-w-4xl mx-auto flex items-center justify-center h-full">
            <Card className="text-center">
                <TargetIcon className="w-16 h-16 mx-auto text-teal-500 mb-4" />
                <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200 mb-2">Warm-up Complete!</h2>
                <p className="text-slate-600 dark:text-slate-400">Your average tracking error was <span className="font-bold text-teal-600 dark:text-teal-400">{warmupResult.error.toFixed(2)}px</span>.</p>
                <p className="text-slate-600 dark:text-slate-400 mt-1">Based on this, we suggest starting with the <span className="font-bold">{warmupResult.suggestedDifficulty}</span> difficulty.</p>
                <div className="mt-6">
                    <Button onClick={handleStartExercise}>
                        Continue to Exercises
                    </Button>
                </div>
            </Card>
        </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <h2 className="text-3xl font-bold text-slate-800 dark:text-slate-200 mb-2">Learning Exercises</h2>
      <p className="text-slate-600 dark:text-slate-400 mb-6">Select an exercise and difficulty level to practice your writing skills.</p>
      
      <Card>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Exercise</label>
            <select
              value={selectedExercise}
              onChange={(e) => setSelectedExercise(e.target.value)}
              className={formElementClasses}
            >
              {exercises.map(ex => <option key={ex} value={ex}>{ex}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Difficulty</label>
            <select
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value as Difficulty)}
              className={formElementClasses}
            >
              {difficulties.map(diff => <option key={diff} value={diff}>{diff}</option>)}
            </select>
          </div>
        </div>
        
        <textarea
          value={userInput}
          onChange={(e) => setUserInput(e.target.value)}
          placeholder={`Practice your ${selectedExercise.toLowerCase()} here...`}
          className={`${formElementClasses} h-48 p-3`}
        />
        
        <div className="mt-4 flex justify-end">
          <Button onClick={handleGetFeedback} isLoading={isLoading} disabled={!userInput.trim()}>
            Get Feedback
          </Button>
        </div>
      </Card>

      {feedback && <Feedback content={feedback} />}
    </div>
  );
};

export default LearningMode;
