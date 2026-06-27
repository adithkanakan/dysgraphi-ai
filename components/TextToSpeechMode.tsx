
import React, { useState } from 'react';
import Card from './common/Card';
import Button from './common/Button';
import { generateSpeech, correctGrammar } from '../services/geminiService';
import { decode, decodeAudioData } from '../utils/audioUtils';
import { SpeakerIcon } from './icons/SpeakerIcon';
import { SparklesIcon } from './icons/SparklesIcon';
import TextToSpeechButton from './common/TextToSpeechButton';

const TextToSpeechMode: React.FC = () => {
    const [text, setText] = useState('');
    const [isLoadingOriginal, setIsLoadingOriginal] = useState(false);
    const [audioContext, setAudioContext] = useState<AudioContext | null>(null);
    const [isCorrectingAndSpeaking, setIsCorrectingAndSpeaking] = useState(false);
    const [correctedText, setCorrectedText] = useState<string | null>(null);

    const playAudioFromBase64 = async (base64Audio: string) => {
        if (audioContext) {
            await audioContext.close();
        }
        
        const newAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        setAudioContext(newAudioContext);

        const audioBuffer = await decodeAudioData(
            decode(base64Audio),
            newAudioContext,
            24000,
            1,
        );
        
        const source = newAudioContext.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(newAudioContext.destination);
        source.start();
        
        return new Promise<void>(resolve => {
            source.onended = () => {
                newAudioContext.close();
                setAudioContext(null);
                resolve();
            };
        });
    };

    const handleSpeakOriginal = async () => {
        if (!text.trim()) return;
        setIsLoadingOriginal(true);
        try {
            const base64Audio = await generateSpeech(text);
            await playAudioFromBase64(base64Audio);
        } catch (error) {
            console.error("Failed to play audio:", error);
            alert("Sorry, could not generate audio. Please try again.");
        } finally {
            setIsLoadingOriginal(false);
        }
    };
    
    const handleCorrectAndSpeak = async () => {
        if (!text.trim()) return;
        setIsCorrectingAndSpeaking(true);
        setCorrectedText(null);
        try {
            const corrected = await correctGrammar(text);
            setCorrectedText(corrected);
            if (corrected) {
                const base64Audio = await generateSpeech(corrected);
                await playAudioFromBase64(base64Audio);
            }
        } catch (error) {
            console.error("Failed to correct grammar and speak:", error);
            alert("Sorry, an error occurred during correction and playback.");
        } finally {
            setIsCorrectingAndSpeaking(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <h2 className="text-3xl font-bold text-slate-800 dark:text-slate-200 mb-2">Text to Speech</h2>
            <p className="text-slate-600 dark:text-slate-400 mb-6">Type any text below, have it read aloud, or get a grammatically corrected version from the AI.</p>
            
            <Card>
                <textarea
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Type or paste text here..."
                    className="w-full h-64 p-3 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md"
                    aria-label="Text to be spoken"
                />

                <div className="mt-4 flex flex-wrap justify-end gap-2">
                    <Button 
                        variant="secondary"
                        onClick={handleSpeakOriginal}
                        isLoading={isLoadingOriginal}
                        disabled={!text.trim() || isLoadingOriginal || isCorrectingAndSpeaking}
                    >
                        <SpeakerIcon className="w-5 h-5 mr-2" />
                        Listen to Original
                    </Button>
                    <Button 
                        onClick={handleCorrectAndSpeak} 
                        isLoading={isCorrectingAndSpeaking} 
                        disabled={!text.trim() || isCorrectingAndSpeaking || isLoadingOriginal}
                    >
                       <SparklesIcon className="w-5 h-5 mr-2" />
                        Correct & Listen
                    </Button>
                </div>
            </Card>

            {correctedText && (
                <Card>
                    <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mb-2">Corrected Version</h3>
                    <p className="p-4 bg-slate-100 dark:bg-slate-700 rounded-md text-slate-800 dark:text-slate-200">
                        {correctedText}
                    </p>
                    <div className="mt-4 flex justify-end">
                        <TextToSpeechButton textToSpeak={correctedText} />
                    </div>
                </Card>
            )}
        </div>
    );
};

export default TextToSpeechMode;
