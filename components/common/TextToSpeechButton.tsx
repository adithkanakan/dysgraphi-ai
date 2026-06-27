import React, { useState } from 'react';
import Button from './Button';
import { SpeakerIcon } from '../icons/SpeakerIcon';
// Fix: Replaced non-existent `getSpokenCorrection` with the correct `generateSpeech` function.
import { generateSpeech } from '../../services/geminiService';
import { decode, decodeAudioData } from '../../utils/audioUtils';

interface TextToSpeechButtonProps {
  textToSpeak: string;
}

const TextToSpeechButton: React.FC<TextToSpeechButtonProps> = ({ textToSpeak }) => {
  const [isLoading, setIsLoading] = useState(false);

  const handlePlayAudio = async () => {
    if (!textToSpeak.trim()) return;
    setIsLoading(true);
    try {
      // Fix: Replaced non-existent `getSpokenCorrection` with the correct `generateSpeech` function.
      const base64Audio = await generateSpeech(textToSpeak);
      
      // FIX: Cast window to `any` to handle vendor-prefixed `webkitAudioContext` for broader browser compatibility.
      const outputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      const audioBuffer = await decodeAudioData(
        decode(base64Audio),
        outputAudioContext,
        24000,
        1,
      );
      
      const source = outputAudioContext.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(outputAudioContext.destination);
      source.start();
      
      source.onended = () => {
        outputAudioContext.close();
      };
    } catch (error) {
      console.error("Failed to play audio:", error);
      alert("Sorry, could not generate audio. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button
      variant="secondary"
      onClick={handlePlayAudio}
      isLoading={isLoading}
      disabled={!textToSpeak.trim() || isLoading}
      aria-label="Read corrected text aloud"
    >
      <SpeakerIcon className="w-5 h-5 mr-1" />
      Listen
    </Button>
  );
};

export default TextToSpeechButton;