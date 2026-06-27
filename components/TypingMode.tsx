
import React, { useState } from 'react';
import Card from './common/Card';
import Button from './common/Button';
import Feedback from './common/Feedback';
import { getFeedbackForText } from '../services/geminiService';
import type { FeedbackContent } from '../types';

type AssistanceLevel = 'Minimal' | 'Moderate' | 'Full';
type WritingPurpose = 'Creative' | 'Academic' | 'Personal' | 'Professional';

const TypingMode: React.FC = () => {
    const [assistanceLevel, setAssistanceLevel] = useState<AssistanceLevel>('Moderate');
    const [purpose, setPurpose] = useState<WritingPurpose>('Personal');
    const [userInput, setUserInput] = useState('');
    const [feedback, setFeedback] = useState<FeedbackContent | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleGetFeedback = async () => {
        if (!userInput) return;
        setIsLoading(true);
        setFeedback(null);

        const prompt = `The user is writing for a "${purpose}" purpose with "${assistanceLevel}" assistance. 
        - Minimal assistance focuses only on spell check.
        - Moderate assistance includes grammar and style suggestions.
        - Full assistance provides complete writing support, including rephrasing and structure ideas.
        Please provide feedback accordingly.`;
        
        try {
            const result = await getFeedbackForText(prompt, userInput);
            setFeedback(JSON.parse(result));
        } catch (error) {
            console.error("Failed to get feedback", error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <h2 className="text-3xl font-bold text-slate-800 dark:text-slate-200 mb-2">Typing Assistant</h2>
            <p className="text-slate-600 dark:text-slate-400 mb-6">Type your text and get AI-powered assistance tailored to your needs.</p>
            
            <Card>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                    <div>
                        <h4 className="font-semibold text-slate-700 dark:text-slate-300 mb-2">Assistance Level</h4>
                        <div className="flex flex-col space-y-2 text-slate-600 dark:text-slate-400">
                            {(['Minimal', 'Moderate', 'Full'] as AssistanceLevel[]).map(level => (
                                <label key={level} className="flex items-center space-x-2 cursor-pointer">
                                    <input type="radio" name="assistance" value={level} checked={assistanceLevel === level} onChange={() => setAssistanceLevel(level)} className="form-radio text-teal-500 focus:ring-teal-500" />
                                    <span>{level}</span>
                                </label>
                            ))}
                        </div>
                    </div>
                    <div>
                        <h4 className="font-semibold text-slate-700 dark:text-slate-300 mb-2">Purpose of Writing</h4>
                        <div className="flex flex-col space-y-2 text-slate-600 dark:text-slate-400">
                            {(['Creative', 'Academic', 'Personal', 'Professional'] as WritingPurpose[]).map(p => (
                                <label key={p} className="flex items-center space-x-2 cursor-pointer">
                                    <input type="radio" name="purpose" value={p} checked={purpose === p} onChange={() => setPurpose(p)} className="form-radio text-teal-500 focus:ring-teal-500" />
                                    <span>{p}</span>
                                </label>
                            ))}
                        </div>
                    </div>
                </div>

                <textarea
                    value={userInput}
                    onChange={(e) => setUserInput(e.target.value)}
                    placeholder="Start typing here..."
                    className="w-full h-64 p-3 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md"
                />

                <div className="mt-4 flex justify-end">
                    <Button onClick={handleGetFeedback} isLoading={isLoading} disabled={!userInput}>
                        Get Assistance
                    </Button>
                </div>
            </Card>

            {feedback && <Feedback content={feedback} />}
        </div>
    );
};

export default TypingMode;
