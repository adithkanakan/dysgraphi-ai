
import React from 'react';
import { SparklesIcon } from '../icons/SparklesIcon';
import type { FeedbackContent } from '../../types';
import Card from './Card';

interface FeedbackProps {
  content: FeedbackContent | null;
}

const Feedback: React.FC<FeedbackProps> = ({ content }) => {
  if (!content) return null;

  const getRatingColor = (rating: number) => {
    if (rating >= 8) return 'text-green-500';
    if (rating >= 5) return 'text-yellow-500';
    return 'text-red-500';
  };
  
  const getRatingBgColor = (rating: number) => {
    if (rating >= 8) return 'bg-green-500';
    if (rating >= 5) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  return (
    <Card className="mt-6 border-teal-500 border-t-4">
      <div className="flex items-start space-x-4">
        <div className="p-2 bg-teal-100 dark:bg-teal-900/50 rounded-full">
            <SparklesIcon className="h-6 w-6 text-teal-600 dark:text-teal-400" />
        </div>
        <div>
            <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200">Feedback from your AI Assistant</h3>
            <div className="flex items-center mt-2 space-x-2">
                <span className={`font-bold text-xl ${getRatingColor(content.rating)}`}>
                    Rating: {content.rating}/10
                </span>
                <div className="w-48 h-2.5 bg-slate-200 dark:bg-slate-700 rounded-full">
                    <div
                        className={`h-full rounded-full ${getRatingBgColor(content.rating)}`}
                        style={{ width: `${content.rating * 10}%`}}
                    ></div>
                </div>
            </div>
            <p className="mt-3 text-slate-600 dark:text-slate-400">{content.feedbackText}</p>
            {content.suggestions && content.suggestions.length > 0 && (
                <div className="mt-4">
                    <h4 className="font-semibold text-slate-700 dark:text-slate-300">Suggestions for Improvement:</h4>
                    <ul className="list-disc list-inside mt-2 space-y-1 text-slate-600 dark:text-slate-400">
                        {content.suggestions.map((suggestion, index) => (
                            <li key={index}>{suggestion}</li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
      </div>
    </Card>
  );
};

export default Feedback;
