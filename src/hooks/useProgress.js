import { useState, useCallback } from 'react';

const STORAGE_KEY = 'swiftai_grade3_progress';

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : getDefaultProgress();
  } catch {
    return getDefaultProgress();
  }
}

function getDefaultProgress() {
  return {
    xp: 0,
    activities: {},
    // A01, A02, A03 are unlocked from start
    // Module N+1 unlocks when Activity 5 of Module N is completed with >=1 star
  };
}

/**
 * Hook for managing student progress.
 * 
 * Activity progress shape:
 * { completed: boolean, stars: 0-3, bestStars: 0-3, hintsUsed: number, attempts: number }
 * 
 * Unlock rules:
 * - A01, A02, A03: always unlocked
 * - Other activities: previous activity must be completed with >=1 star
 * - Module N+1: Activity 5 of Module N must be completed with >=1 star
 */
export default function useProgress() {
  const [progress, setProgress] = useState(loadProgress);
  
  const saveProgress = useCallback((newProgress) => {
    setProgress(newProgress);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newProgress));
  }, []);

  const completeActivity = useCallback((activityId, stars, hintsUsed) => {
    setProgress(prev => {
      const existing = prev.activities[activityId] || {};
      const newData = {
        ...prev,
        xp: prev.xp + (stars * 10),
        activities: {
          ...prev.activities,
          [activityId]: {
            completed: true,
            stars,
            bestStars: Math.max(stars, existing.bestStars || 0),
            hintsUsed,
            attempts: (existing.attempts || 0) + 1,
          }
        }
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newData));
      return newData;
    });
  }, []);

  const isActivityUnlocked = useCallback((activityId, allActivities) => {
    // A01, A02, A03 are always unlocked
    const alwaysUnlocked = ['G3-M1-A01', 'G3-M1-A02', 'G3-M1-A03'];
    if (alwaysUnlocked.includes(activityId)) return true;
    
    // Find the previous activity
    const currentIndex = allActivities.findIndex(a => a.id === activityId);
    if (currentIndex <= 0) return true;
    
    const prevActivity = allActivities[currentIndex - 1];
    const prevProgress = progress.activities[prevActivity.id];
    return prevProgress?.completed && prevProgress?.bestStars >= 1;
  }, [progress]);

  const isModuleUnlocked = useCallback((moduleIndex) => {
    if (moduleIndex === 0) return true; // Module 1 always unlocked
    // Module N+1 unlocks when activity 5 of module N is completed
    // Activities are numbered: M1=A01-A05, M2=A06-A10, M3=A11-A15, M4=A16-A20, MF=A21-A24(or A25)
    const prevModuleLastActivityIds = {
      1: 'G3-M1-A05',
      2: 'G3-M2-A10',
      3: 'G3-M3-A15',
      4: 'G3-M4-A20',
    };
    const requiredId = prevModuleLastActivityIds[moduleIndex];
    if (!requiredId) return false;
    const actProgress = progress.activities[requiredId];
    return actProgress?.completed && actProgress?.bestStars >= 1;
  }, [progress]);

  const getModuleProgress = useCallback((moduleActivities) => {
    const completed = moduleActivities.filter(a => progress.activities[a.id]?.completed).length;
    return { completed, total: moduleActivities.length, percent: Math.round((completed / moduleActivities.length) * 100) };
  }, [progress]);

  const resetProgress = useCallback(() => {
    const def = getDefaultProgress();
    setProgress(def);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(def));
  }, []);

  return { progress, completeActivity, isActivityUnlocked, isModuleUnlocked, getModuleProgress, resetProgress };
}
