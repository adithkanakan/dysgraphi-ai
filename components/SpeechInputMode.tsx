
import React, { useState, useEffect, useRef } from 'react';
import Card from './common/Card';
import Button from './common/Button';
import Feedback from './common/Feedback';
import { getFeedbackForText } from '../services/geminiService';
import type { FeedbackContent } from '../types';
import { MicIcon } from './icons/MicIcon';

// Fix: Add type definitions for the Web Speech API to prevent TypeScript errors.
interface SpeechRecognition {
    continuous: boolean;
    interimResults: boolean;
    lang: string;
    onresult: (event: any) => void;
    onend: () => void;
    start: () => void;
    stop: () => void;
}
  
declare global {
    interface Window {
        SpeechRecognition: { new(): SpeechRecognition };
        webkitSpeechRecognition: { new(): SpeechRecognition };
    }
}

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition: SpeechRecognition | null = null;
if (SpeechRecognition) {
    recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';
}

const SpeechInputMode: React.FC = () => {
    const [isListening, setIsListening] = useState(false);
    const [transcript, setTranscript] = useState('');
    const [context, setContext] = useState('');
    const [feedback, setFeedback] = useState<FeedbackContent | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const finalTranscriptRef = useRef('');

    useEffect(() => {
        if (!recognition) return;

        recognition.onresult = (event) => {
            let interimTranscript = '';
            let finalTranscript = '';
            for (let i = event.resultIndex; i < event.results.length; ++i) {
                if (event.results[i].isFinal) {
                    finalTranscript += event.results[i][0].transcript;
                } else {
                    interimTranscript += event.results[i][0].transcript;
                }
            }
            finalTranscriptRef.current += finalTranscript;
            setTranscript(finalTranscriptRef.current + interimTranscript);
        };

        recognition.onend = () => {
            if (isListening) {
                recognition?.start();
            }
        };

        return () => {
            recognition?.stop();
        };
    }, [isListening]);

    const toggleListening = () => {
        if (!recognition) {
            alert("Speech recognition is not supported in this browser.");
            return;
        }
        if (isListening) {
            recognition.stop();
            setIsListening(false);
        } else {
            finalTranscriptRef.current = '';
            setTranscript('');
            recognition.start();
            setIsListening(true);
        }
    };

    const handleGetFeedback = async () => {
        if (!transcript) return;
        setIsLoading(true);
        setFeedback(null);
        const prompt = `The user provided the following text via speech-to-text. The user-provided context is: "${context || 'No context provided'}". Please analyze the transcribed text for clarity, grammar, and coherence.`;
        try {
            const result = await getFeedbackForText(prompt, transcript);
            setFeedback(JSON.parse(result));
        } catch (error) {
            console.error("Failed to get feedback", error);
        } finally {
            setIsLoading(false);
        }
    };
    
    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <h2 className="text-3xl font-bold text-slate-800 dark:text-slate-200 mb-2">Speech-to-Text Practice</h2>
            <p className="text-slate-600 dark:text-slate-400 mb-6">Use your voice to practice writing and get instant feedback on your spoken text.</p>
            
            <Card>
                <div className="text-center">
                    <button onClick={toggleListening} className={`mx-auto flex items-center justify-center w-24 h-24 rounded-full transition-colors ${isListening ? 'bg-red-500 hover:bg-red-600' : 'bg-teal-500 hover:bg-teal-600'}`}>
                        <MicIcon className="w-12 h-12 text-white" />
                    </button>
                    <p className="mt-4 font-medium text-slate-600 dark:text-slate-400">{isListening ? 'Listening...' : 'Tap to Start'}</p>
                </div>
                
                <div className="mt-6 p-4 bg-slate-100 dark:bg-slate-700 rounded-md min-h-[100px] border border-slate-200 dark:border-slate-600">
                    <p className="text-slate-800 dark:text-slate-200">{transcript || 'Your transcribed text will appear here...'}</p>
                </div>

                <textarea
                    value={context}
                    onChange={(e) => setContext(e.target.value)}
                    placeholder="What are you talking about? (e.g., 'My summer vacation')"
                    className="w-full h-24 p-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md mt-4"
                />
                
                <div className="mt-4 flex justify-end">
                    <Button onClick={handleGetFeedback} isLoading={isLoading} disabled={!transcript}>
                        Get Feedback
                    </Button>
                </div>
            </Card>

            {feedback && <Feedback content={feedback} />}
        </div>
    );
};

export default SpeechInputMode;
