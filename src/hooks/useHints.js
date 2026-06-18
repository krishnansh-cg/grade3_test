import { useState, useEffect, useCallback, useRef } from 'react';

/**
 * Auto-hint system.
 * - After EXACTLY 2 wrong attempts: hint 1 fires automatically
 * - After EXACTLY 4 wrong attempts: hint 2 fires automatically
 * - 0 hints used = eligible for 3 stars
 * - 1-2 hints used = max 2 stars
 * - 3+ hints used = max 1 star
 * - Hint auto-dismisses after 8 seconds or on tap
 * - Reset hint count when activity resets
 */
export default function useHints(hints = []) {
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [activeHint, setActiveHint] = useState(null);
  const [hintsUsed, setHintsUsed] = useState(0);
  const dismissTimerRef = useRef(null);

  // Auto-trigger hints at specific wrong attempt counts
  useEffect(() => {
    if (wrongAttempts === 2 && hints[0]) {
      setActiveHint(hints[0]);
      setHintsUsed(h => h + 1);
    }
    if (wrongAttempts === 4 && hints[1]) {
      setActiveHint(hints[1]);
      setHintsUsed(h => h + 1);
    }
  }, [wrongAttempts, hints]);

  // Auto-dismiss after 8 seconds
  useEffect(() => {
    if (activeHint) {
      dismissTimerRef.current = setTimeout(() => {
        setActiveHint(null);
      }, 8000);
      return () => clearTimeout(dismissTimerRef.current);
    }
  }, [activeHint]);

  const recordWrong = useCallback(() => {
    setWrongAttempts(w => w + 1);
  }, []);

  const dismissHint = useCallback(() => {
    setActiveHint(null);
    if (dismissTimerRef.current) clearTimeout(dismissTimerRef.current);
  }, []);

  const reset = useCallback(() => {
    setWrongAttempts(0);
    setActiveHint(null);
    setHintsUsed(0);
  }, []);

  const triggerHint = useCallback(() => {
    const hintIndex = hintsUsed >= 1 ? 1 : 0;
    const hintText = hints[hintIndex] || hints[0] || 'Look carefully at the grid!';
    setActiveHint(hintText);
    setHintsUsed(h => h + 1);
  }, [hints, hintsUsed]);

  // Calculate max achievable stars based on hints used
  const maxStars = hintsUsed === 0 ? 3 : hintsUsed <= 2 ? 2 : 1;

  return {
    wrongAttempts,
    activeHint,
    hintsUsed,
    maxStars,
    recordWrong,
    dismissHint,
    reset,
    triggerHint,
    hintAvailable: wrongAttempts >= 2,
  };
}
