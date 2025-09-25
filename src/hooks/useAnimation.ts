import { useCallback, useEffect, useRef, useState } from 'react';

export interface AnimationState {
  time: number;
  isPlaying: boolean;
  speedMultiplier: number;
}

export interface UseAnimationOptions {
  isPlaying: boolean;
  speedMultiplier: number;
  onFrame: (time: number) => void;
}

/**
 * Custom hook for managing animation loop with requestAnimationFrame
 * Provides smooth 60fps animation with play/pause and speed control
 */
export function useAnimation({ isPlaying, speedMultiplier, onFrame }: UseAnimationOptions) {
  const [time, setTime] = useState(0);
  const animationRef = useRef<number>();
  const lastTimeRef = useRef<number>(0);
  const accumulatedTimeRef = useRef<number>(0);

  const animate = useCallback((currentTime: number) => {
    if (!lastTimeRef.current) {
      lastTimeRef.current = currentTime;
    }

    const deltaTime = (currentTime - lastTimeRef.current) / 1000; // Convert to seconds
    lastTimeRef.current = currentTime;

    if (isPlaying) {
      accumulatedTimeRef.current += deltaTime * speedMultiplier;
      setTime(accumulatedTimeRef.current);
      onFrame(accumulatedTimeRef.current);
    }

    animationRef.current = requestAnimationFrame(animate);
  }, [isPlaying, speedMultiplier, onFrame]);

  // Start/stop animation loop
  useEffect(() => {
    if (isPlaying) {
      animationRef.current = requestAnimationFrame(animate);
    } else {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isPlaying, animate]);

  // Reset time when speed multiplier changes significantly
  useEffect(() => {
    if (Math.abs(speedMultiplier) < 0.1) {
      accumulatedTimeRef.current = 0;
      setTime(0);
    }
  }, [speedMultiplier]);

  const reset = useCallback(() => {
    accumulatedTimeRef.current = 0;
    setTime(0);
    lastTimeRef.current = 0;
  }, []);

  const stepFrame = useCallback((direction: 'forward' | 'backward' = 'forward') => {
    const stepSize = 1 / 60; // One frame at 60fps
    const delta = direction === 'forward' ? stepSize : -stepSize;
    accumulatedTimeRef.current += delta;
    setTime(accumulatedTimeRef.current);
    onFrame(accumulatedTimeRef.current);
  }, [onFrame]);

  return {
    time,
    reset,
    stepFrame,
  };
}


