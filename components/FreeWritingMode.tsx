
import React, { useState, useMemo } from 'react';
import Card from './common/Card';
import Button from './common/Button';
import Feedback from './common/Feedback';
import { generateParagraph, getFeedbackForText, checkSpelling } from '../services/geminiService';
import type { FeedbackContent } from '../types';
import LoadingSpinner from './common/LoadingSpinner';

interface SpellingError {
  word: string;
  suggestions: string[];
}

const FreeWritingMode: React.FC = () => {
  const [topic, setTopic] = useState("");
  const [prompt, setPrompt] = useState("");
  const [generatedParagraph, setGeneratedParagraph] = useState("");
  const [userParagraph, setUserParagraph] = useState("");
  const [feedback, setFeedback] = useState<FeedbackContent | null>(null);
  const [spellingErrors, setSpellingErrors] = useState<SpellingError[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSpellChecking, setIsSpellChecking] = useState(false);
  const [showSpellingReview, setShowSpellingReview] = useState(false);

  const handleGenerate = async () => {
    if (!topic || !prompt) return;
    setIsGenerating(true);
    setGeneratedParagraph("");
    setUserParagraph("");
    setFeedback(null);
    setSpellingErrors([]);
    setShowSpellingReview(false);
    try {
      const paragraph = await generateParagraph(topic, prompt);
      setGeneratedParagraph(paragraph);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAnalyze = async () => {
    if (!userParagraph) return;
    setIsAnalyzing(true);
    setFeedback(null);
    const feedbackPrompt = `The user was asked to write a paragraph based on the following topic: "${topic}". Here is the model paragraph they were trying to replicate:\n\n${generatedParagraph}\n\nPlease compare their version below to the model and provide feedback.`;
    try {
        const result = await getFeedbackForText(feedbackPrompt, userParagraph);
        setFeedback(JSON.parse(result));
    } catch (error) {
        console.error("Failed to analyze text", error);
    } finally {
        setIsAnalyzing(false);
    }
  };

  const handleSpellCheck = async () => {
    if (!userParagraph) return;
    setIsSpellChecking(true);
    try {
      const result = await checkSpelling(userParagraph);
      setSpellingErrors(JSON.parse(result));
      setShowSpellingReview(true);
    } catch (error) {
      console.error("Failed to check spelling", error);
    } finally {
      setIsSpellChecking(false);
    }
  };
  
  const formElementClasses = "w-full p-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md";

  const SpellingReviewText = useMemo(() => {
    if (!userParagraph) return null;
    if (spellingErrors.length === 0) return <p className="text-slate-800 dark:text-slate-200">{userParagraph}</p>;

    const escapeRegExp = (str: string) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    
    // Sort errors by length descending to match longer phrases first if applicable
    const sortedErrors = [...spellingErrors].sort((a, b) => b.word.length - a.word.length);
    const pattern = new RegExp(`(${sortedErrors.map(e => escapeRegExp(e.word)).join('|')})`, 'gi');
    
    const parts = userParagraph.split(pattern);
    
    return (
      <p className="text-slate-800 dark:text-slate-200 leading-relaxed">
        {parts.map((part, i) => {
          const error = sortedErrors.find(e => e.word.toLowerCase() === part.toLowerCase());
          if (error) {
            return (
              <span key={i} className="relative group inline-block cursor-help border-b-2 border-red-500 border-dotted decoration-wavy">
                {part}
                <span className="invisible group-hover:visible absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-max max-w-xs p-2 bg-slate-800 dark:bg-slate-700 text-white text-xs rounded-lg shadow-xl z-20 border border-slate-600">
                  <span className="font-bold text-teal-400 block mb-1 underline">Suggestions</span>
                  {error.suggestions.length > 0 ? error.suggestions.join(', ') : 'No suggestions'}
                  <span className="absolute top-full left-1/2 -translate-x-1/2 border-8 border-transparent border-t-slate-800 dark:border-t-slate-700"></span>
                </span>
              </span>
            );
          }
          return <span key={i}>{part}</span>;
        })}
      </p>
    );
  }, [userParagraph, spellingErrors]);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-slate-800 dark:text-slate-200">Free Writing Mode</h2>
          <p className="text-slate-600 dark:text-slate-400">Practice writing with AI assistance and real-time spelling feedback.</p>
        </div>
      </div>
      
      <Card>
        <div className="space-y-4">
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Enter a topic (e.g., 'A day in space')"
            className={formElementClasses}
          />
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Enter a prompt (e.g., 'Write a paragraph about arriving on Mars.')"
            className={`${formElementClasses} h-24`}
          />
          <div className="flex justify-end">
            <Button onClick={handleGenerate} isLoading={isGenerating} disabled={!topic || !prompt}>
              Generate Model Paragraph
            </Button>
          </div>
        </div>
      </Card>

      {isGenerating && <LoadingSpinner />}
      
      {generatedParagraph && (
        <>
          <Card className="border-l-4 border-teal-500">
            <h3 className="font-semibold mb-2 text-slate-700 dark:text-slate-300">Target Paragraph:</h3>
            <p className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-md text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-800">{generatedParagraph}</p>
          </Card>
          
          <Card>
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold text-slate-700 dark:text-slate-300">
                {showSpellingReview ? "Spelling Review (Hover for suggestions)" : "Your Writing:"}
              </h3>
              {showSpellingReview && (
                <button 
                  onClick={() => setShowSpellingReview(false)}
                  className="text-sm text-teal-600 dark:text-teal-400 hover:underline font-medium"
                >
                  Back to Editing
                </button>
              )}
            </div>

            {showSpellingReview ? (
              <div className="min-h-[192px] p-3 bg-slate-50 dark:bg-slate-900/30 rounded-md border border-slate-200 dark:border-slate-700">
                {SpellingReviewText}
              </div>
            ) : (
              <textarea
                value={userParagraph}
                onChange={(e) => {
                  setUserParagraph(e.target.value);
                  if (spellingErrors.length > 0) setSpellingErrors([]);
                }}
                placeholder="Start writing the paragraph here..."
                className={`${formElementClasses} h-48 p-3 focus:ring-2 focus:ring-teal-500`}
              />
            )}

            <div className="mt-4 flex justify-end gap-2">
              {!showSpellingReview && (
                <Button 
                  variant="secondary" 
                  onClick={handleSpellCheck} 
                  isLoading={isSpellChecking} 
                  disabled={!userParagraph || isAnalyzing}
                >
                  Check Spelling
                </Button>
              )}
              <Button onClick={handleAnalyze} isLoading={isAnalyzing} disabled={!userParagraph || isSpellChecking}>
                Analyze My Writing
              </Button>
            </div>
          </Card>
        </>
      )}

      {feedback && <Feedback content={feedback} />}
    </div>
  );
};

export default FreeWritingMode;
