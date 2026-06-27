import React, { useRef, useEffect, useState, useCallback } from 'react';
import Card from './common/Card';
import Button from './common/Button';
import { useTheme } from '../context/ThemeContext';

interface WarmUpCanvasProps {
  onComplete: (averageError: number) => void;
}

const WARMUP_DURATION = 15000; // 15 seconds

const WarmUpCanvas: React.FC<WarmUpCanvasProps> = ({ onComplete }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isWarmingUp, setIsWarmingUp] = useState(false);
  const [countdown, setCountdown] = useState(WARMUP_DURATION / 1000);
  
  const { theme } = useTheme();

  // Use refs for values that change frequently in the animation loop to avoid re-renders
  // FIX: Initialize useRef with null to satisfy TypeScript's requirement for an initial value.
  const animationFrameIdRef = useRef<number | null>(null);
  const isDrawingRef = useRef(false);
  const dotPositionRef = useRef({ x: 0, y: 0 });
  const errorsRef = useRef<number[]>([]);
  const lastPosRef = useRef({ x: 0, y: 0 });
  const startTimeRef = useRef<number | null>(null);

  const getCanvasCtx = useCallback(() => canvasRef.current?.getContext('2d'), []);

  // Setup canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = getCanvasCtx();
      if (ctx) {
        ctx.fillStyle = theme === 'dark' ? '#1e293b' : 'white';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
    }
  }, [theme, getCanvasCtx]);
  
  // FIX: Refactored drawing logic to be more efficient and correct.
  const getPos = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    if ('touches' in e.nativeEvent) {
      return { x: e.nativeEvent.touches[0].clientX - rect.left, y: e.nativeEvent.touches[0].clientY - rect.top };
    }
    return { x: e.nativeEvent.offsetX, y: e.nativeEvent.offsetY };
  }, []);

  const startDrawing = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    if (!isWarmingUp) return;
    const ctx = getCanvasCtx();
    if (!ctx) return;
    isDrawingRef.current = true;
    const pos = getPos(e);
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
    lastPosRef.current = pos;
  }, [isWarmingUp, getCanvasCtx, getPos]);

  const stopDrawing = useCallback(() => {
    isDrawingRef.current = false;
  }, []);

  const draw = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawingRef.current) return;
    const ctx = getCanvasCtx();
    if (!ctx) return;

    const currentPos = getPos(e);
    
    // Draw user trace
    ctx.lineTo(currentPos.x, currentPos.y);
    ctx.strokeStyle = theme === 'dark' ? '#0d9488' : '#14b8a6';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.stroke();
    
    lastPosRef.current = currentPos;

    // Calculate tracking error
    const dotPos = dotPositionRef.current;
    const distance = Math.sqrt((dotPos.x - currentPos.x) ** 2 + (dotPos.y - currentPos.y) ** 2);
    errorsRef.current.push(distance);

  }, [getCanvasCtx, theme, getPos]);

  // Animation loop
  const animate = useCallback((timestamp: number) => {
    const canvas = canvasRef.current;
    const ctx = getCanvasCtx();
    if (!canvas || !ctx) return;
    
    if (startTimeRef.current === null) {
      startTimeRef.current = timestamp;
    }
    const elapsed = timestamp - startTimeRef.current;
    
    // Clear canvas
    ctx.fillStyle = theme === 'dark' ? 'rgba(30, 41, 59, 0.3)' : 'rgba(255, 255, 255, 0.3)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Calculate dot's new position (figure-eight path)
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radiusX = canvas.width * 0.4;
    const radiusY = canvas.height * 0.3;
    const speed = 0.001;
    const angle = elapsed * speed;
    
    const x = centerX + radiusX * Math.sin(angle);
    const y = centerY + radiusY * Math.sin(2 * angle);
    dotPositionRef.current = { x, y };

    // Draw the dot
    ctx.beginPath();
    ctx.arc(x, y, 10, 0, Math.PI * 2);
    ctx.fillStyle = '#f43f5e'; // red-500
    ctx.fill();
    ctx.closePath();
    
    animationFrameIdRef.current = requestAnimationFrame(animate);
  }, [getCanvasCtx, theme]);

  const handleStart = () => {
    setIsWarmingUp(true);
    errorsRef.current = [];
    startTimeRef.current = null;
    
    animationFrameIdRef.current = requestAnimationFrame(animate);

    const countdownInterval = setInterval(() => {
        setCountdown(prev => prev - 1);
    }, 1000);

    setTimeout(() => {
        if (animationFrameIdRef.current) {
            cancelAnimationFrame(animationFrameIdRef.current);
        }
        clearInterval(countdownInterval);
        setIsWarmingUp(false);
        const totalError = errorsRef.current.reduce((acc, err) => acc + err, 0);
        const averageError = errorsRef.current.length > 0 ? totalError / errorsRef.current.length : 0;
        onComplete(averageError);
    }, WARMUP_DURATION);
  };
  
  // Cleanup animation frame on unmount
  useEffect(() => {
    return () => {
        if (animationFrameIdRef.current) {
            cancelAnimationFrame(animationFrameIdRef.current);
        }
    }
  }, []);

  return (
    <Card>
      <div className="relative">
        <canvas
          ref={canvasRef}
          width={800}
          height={400}
          className="rounded-md w-full"
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
          style={{ cursor: isWarmingUp ? 'crosshair' : 'default' }}
        />
        {!isWarmingUp && (
            <div className="absolute inset-0 flex items-center justify-center bg-slate-900/30 rounded-md">
                <Button onClick={handleStart}>Start Warm-up</Button>
            </div>
        )}
        {isWarmingUp && (
            <div className="absolute top-4 right-4 bg-slate-800/50 text-white font-bold text-lg px-4 py-2 rounded-lg">
                {countdown}s
            </div>
        )}
      </div>
    </Card>
  );
};

export default WarmUpCanvas;
