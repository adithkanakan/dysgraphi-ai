
import React, { useState, useRef, useEffect, useCallback } from 'react';
import Card from './common/Card';
import Button from './common/Button';
import Feedback from './common/Feedback';
import type { FeedbackContent } from '../types';
import { analyzeHandwriting } from '../services/geminiService';
import { useTheme } from '../context/ThemeContext';
import { UndoIcon } from './icons/UndoIcon';
import { RedoIcon } from './icons/RedoIcon';

// Point type for storing stroke data
interface Point {
  x: number;
  y: number;
  pressure: number;
}

const HandwritingMode: React.FC = () => {
  const [inputType, setInputType] = useState<'upload' | 'draw'>('draw');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageBase64, setImageBase64] = useState<string>("");
  const [context, setContext] = useState("");
  const [feedback, setFeedback] = useState<FeedbackContent | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Refs for drawing state to prevent re-renders during strokes
  const isDrawingRef = useRef(false);
  const pointsRef = useRef<Point[]>([]);

  // State for undo/redo history
  const [history, setHistory] = useState<ImageData[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  const { theme } = useTheme();

  const getCanvasCtx = useCallback(() => canvasRef.current?.getContext('2d'), []);

  // Initialize canvas and save initial state
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = getCanvasCtx();
    if (canvas && ctx) {
        // Set background color
        ctx.fillStyle = theme === 'dark' ? '#1e293b' : 'white';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Save the blank state as the first history item
        const blankState = ctx.getImageData(0, 0, canvas.width, canvas.height);
        setHistory([blankState]);
        setHistoryIndex(0);
    }
  }, [inputType, theme, getCanvasCtx]);

  const saveState = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = getCanvasCtx();
    if (!canvas || !ctx) return;

    const newHistory = history.slice(0, historyIndex + 1);
    const currentState = ctx.getImageData(0, 0, canvas.width, canvas.height);
    setHistory([...newHistory, currentState]);
    setHistoryIndex(newHistory.length);
  }, [history, historyIndex, getCanvasCtx]);
  
  const restoreState = useCallback((index: number) => {
    const ctx = getCanvasCtx();
    if (!ctx || !history[index]) return;
    ctx.putImageData(history[index], 0, 0);
  }, [history, getCanvasCtx]);

  const handleUndo = () => {
    if (historyIndex > 0) {
        const newIndex = historyIndex - 1;
        setHistoryIndex(newIndex);
        restoreState(newIndex);
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
        const newIndex = historyIndex + 1;
        setHistoryIndex(newIndex);
        restoreState(newIndex);
    }
  };

  const clearCanvas = () => {
    if (history[0]) {
        setHistory([history[0]]);
        setHistoryIndex(0);
        restoreState(0);
    }
  };
  
  const getPos = (e: React.PointerEvent) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      pressure: e.pressure,
    };
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    isDrawingRef.current = true;
    const pos = getPos(e);
    pointsRef.current = [pos];
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDrawingRef.current) return;
    const ctx = getCanvasCtx();
    if (!ctx) return;
    
    const pos = getPos(e);
    pointsRef.current.push(pos);
    
    const points = pointsRef.current;
    if (points.length < 3) return;

    const lastTwo = points.slice(-2);
    const controlPoint = lastTwo[0];
    const endPoint = {
      x: (lastTwo[0].x + lastTwo[1].x) / 2,
      y: (lastTwo[0].y + lastTwo[1].y) / 2,
    };

    ctx.beginPath();
    ctx.moveTo(controlPoint.x, controlPoint.y);
    ctx.quadraticCurveTo(controlPoint.x, controlPoint.y, endPoint.x, endPoint.y);

    // Pressure sensitivity
    const lineWidth = Math.max(2, (controlPoint.pressure * 10));
    ctx.lineWidth = lineWidth;
    ctx.strokeStyle = theme === 'dark' ? '#e2e8f0' : '#0f172a';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    
    ctx.stroke();
  };
  
  const handlePointerUp = () => {
    isDrawingRef.current = false;
    pointsRef.current = [];
    saveState();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageBase64(reader.result?.toString().split(',')[1] ?? "");
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async () => {
    let finalBase64 = imageBase64;
    let mimeType = imageFile?.type;

    if (inputType === 'draw' && canvasRef.current) {
        const hasDrawing = history.length > 1;
        if (!hasDrawing) {
            alert("Please draw something before submitting.");
            return;
        }
        const dataUrl = canvasRef.current.toDataURL('image/png');
        finalBase64 = dataUrl.split(',')[1];
        mimeType = 'image/png';
    }

    if (!finalBase64 || !context || !mimeType) {
        alert("Please provide handwriting and context.");
        return;
    }

    setIsLoading(true);
    setFeedback(null);
    try {
        const result = await analyzeHandwriting(finalBase64, mimeType, context);
        setFeedback(JSON.parse(result));
    } catch (error) {
        console.error("Failed to analyze handwriting", error);
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h2 className="text-3xl font-bold text-slate-800 dark:text-slate-200 mb-2">Handwriting Analysis</h2>
      <p className="text-slate-600 dark:text-slate-400 mb-6">Upload or draw your handwriting for AI-powered feedback.</p>
      
      <Card>
        <div className="flex border-b border-slate-200 dark:border-slate-700 mb-4">
          <button onClick={() => setInputType('draw')} className={`py-2 px-4 transition-colors ${inputType === 'draw' ? 'border-b-2 border-teal-500 text-teal-600 dark:text-teal-400 font-semibold' : 'text-slate-500 dark:text-slate-400'}`}>Draw</button>
          <button onClick={() => setInputType('upload')} className={`py-2 px-4 transition-colors ${inputType === 'upload' ? 'border-b-2 border-teal-500 text-teal-600 dark:text-teal-400 font-semibold' : 'text-slate-500 dark:text-slate-400'}`}>Upload Image</button>
        </div>

        {inputType === 'upload' ? (
          <input type="file" accept="image/*" onChange={handleFileChange} className="w-full text-sm text-slate-500 dark:text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-teal-50 dark:file:bg-teal-900/50 file:text-teal-700 dark:file:text-teal-300 hover:file:bg-teal-100 dark:hover:file:bg-teal-900" />
        ) : (
          <div className="space-y-4">
            <canvas
              ref={canvasRef}
              width={800}
              height={400}
              className="border border-slate-300 dark:border-slate-600 rounded-md cursor-crosshair w-full"
              style={{ touchAction: 'none' }}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
            ></canvas>
            <div className="flex items-center space-x-2">
              <Button variant="secondary" onClick={handleUndo} disabled={historyIndex <= 0}><UndoIcon className="w-5 h-5 mr-1"/>Undo</Button>
              <Button variant="secondary" onClick={handleRedo} disabled={historyIndex >= history.length - 1}><RedoIcon className="w-5 h-5 mr-1"/>Redo</Button>
              <Button variant="secondary" onClick={clearCanvas}>Clear</Button>
            </div>
          </div>
        )}
        
        <textarea
            value={context}
            onChange={(e) => setContext(e.target.value)}
            placeholder="What did you write? (e.g., 'The quick brown fox jumps over the lazy dog')"
            className="w-full h-24 p-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md mt-4"
        />

        <div className="mt-4 flex justify-end">
            <Button onClick={handleSubmit} isLoading={isLoading} disabled={(!imageBase64 && inputType==='upload') || !context}>
                Analyze Handwriting
            </Button>
        </div>
      </Card>
      
      {feedback && <Feedback content={feedback} />}
    </div>
  );
};

export default HandwritingMode;
