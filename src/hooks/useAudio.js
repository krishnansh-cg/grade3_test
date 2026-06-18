import { useState, useCallback, useEffect, useRef } from 'react';
import * as engine from '../audio/audioEngine';

const MUTE_STORAGE_KEY = 'swiftai_audio_muted';

/**
 * useAudio — React hook wrapping the Web Audio synthesis engine.
 *
 * Exposes the same surface as before so every existing call-site
 * (ActivityPlayer, ModuleMap, GradeSelect, etc.) works unchanged.
 *
 * New capabilities vs. the old Howler-based version:
 *   - Ambient space drone starts automatically on first interaction
 *   - Module music is procedurally generated (no .mp3 files needed)
 *   - All 14+ SFX are synthesised in real-time
 *   - hero_step SFX added (called per move in ActivityPlayer)
 */
export default function useAudio() {
  const [muted, setMutedState] = useState(() => {
    try { return localStorage.getItem(MUTE_STORAGE_KEY) === 'true'; } catch { return false; }
  });
  const [audioInitialized, setAudioInitialized] = useState(false);
  const initializedRef = useRef(false);

  // Apply persisted mute state to engine on mount
  useEffect(() => {
    engine.setMuted(muted);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── First-interaction init ─────────────────────────────────────────────────
  const initAudio = useCallback(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    // Kick the AudioContext out of 'suspended' state (browser policy)
    engine.getContext();
    engine.setMuted(muted);

    // Start ambient drone
    if (!muted) engine.startAmbient();

    setAudioInitialized(true);
  }, [muted]);

  // ── Music ──────────────────────────────────────────────────────────────────
  const playMusic = useCallback((trackKey) => {
    if (!trackKey) return;
    engine.playMusic(trackKey);
  }, []);

  const stopMusic = useCallback(() => {
    engine.stopMusic();
  }, []);

  // ── SFX ────────────────────────────────────────────────────────────────────
  const playSfx = useCallback((sfxKey) => {
    engine.playSfx(sfxKey);
  }, []);

  // ── Duck music (concept popup) ─────────────────────────────────────────────
  const duckMusic = useCallback((duck) => {
    engine.duckMusic(duck);
  }, []);

  // ── Mute toggle ───────────────────────────────────────────────────────────
  const toggleMute = useCallback(() => {
    setMutedState(prev => {
      const next = !prev;
      try { localStorage.setItem(MUTE_STORAGE_KEY, String(next)); } catch (_) {}
      engine.setMuted(next);
      if (next) {
        engine.stopAmbient();
      } else {
        engine.startAmbient();
      }
      return next;
    });
  }, []);

  // ── Cleanup on unmount ─────────────────────────────────────────────────────
  useEffect(() => {
    return () => {
      engine.stopAmbient();
      engine.stopMusic();
    };
  }, []);

  return {
    muted,
    audioInitialized,
    initAudio,
    playMusic,
    stopMusic,
    playSfx,
    duckMusic,
    toggleMute,
  };
}
