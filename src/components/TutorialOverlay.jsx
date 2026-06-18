/**
 * TutorialOverlay.jsx
 *
 * Full-screen guided tutorial with:
 * - Left panel: live animated demo showing exactly what's being taught
 * - Right panel: Cosmo character with typewriter dialogue
 * - Step-by-step navigation, skip, back, typewriter skip
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { playSfx } from '../audio/audioEngine';
import {
  WelcomeDemo, GridDemo, BlocksDemo, RunDemo,
  StarsDemo, HintDemo, ModulesDemo, ReadyDemo,
} from './TutorialDemos';

// ─── Tutorial script ───────────────────────────────────────────────────────────
const STEPS = [
  {
    id: 'welcome',
    emotion: 'wave',
    Demo: WelcomeDemo,
    demoLabel: 'SwiftAI Academy',
    text: "Hey there, Space Cadet! I'm Cosmo — your guide through Planet Rescue! 👋 I'll show you exactly how this works.",
  },
  {
    id: 'mission',
    emotion: 'point',
    Demo: GridDemo,
    demoLabel: 'Navigate the Grid',
    text: "Your mission: program your space hero 🧑‍🚀 to navigate through grids, avoid asteroids 🪨, and reach the star portal ⭐. No keyboard — just drag blocks!",
  },
  {
    id: 'blocks',
    emotion: 'excited',
    Demo: BlocksDemo,
    demoLabel: 'Drag & Snap Blocks',
    text: "See the coloured blocks on the left? Each one is a command. Drag 'Move RIGHT' or 'Move DOWN' from the toolbox and snap them together in the workspace!",
  },
  {
    id: 'run',
    emotion: 'point',
    Demo: RunDemo,
    demoLabel: 'Run Your Program',
    text: "Once your blocks are connected, smash the big blue RUN PROGRAM button. Your hero will follow the exact steps you built — one block at a time!",
  },
  {
    id: 'stars',
    emotion: 'happy',
    Demo: StarsDemo,
    demoLabel: 'Earn Stars',
    text: "Reach the star portal and earn up to 3 stars ⭐⭐⭐! The fewer hints you use, the more stars you earn. Go for the perfect score!",
  },
  {
    id: 'hints',
    emotion: 'wink',
    Demo: HintDemo,
    demoLabel: "Cosmo's Hints",
    text: "Stuck? Tap the Hint button and I'll whisper a clue! But hints cost you half a star, so try to figure it out yourself first. You've got this! 💪",
  },
  {
    id: 'modules',
    emotion: 'excited',
    Demo: ModulesDemo,
    demoLabel: '5 Modules • 24 Activities',
    text: "There are 5 Modules with 24 activities! Each module unlocks when you finish the previous one. Activities go from Observing code all the way to Creating your own missions!",
  },
  {
    id: 'ready',
    emotion: 'happy',
    Demo: ReadyDemo,
    demoLabel: "Let's Go!",
    text: "That's everything! Pick Grade 3: Planet Rescue and let's save the galaxy together! 🚀 I'll cheer you on every step of the way!",
  },
];

// ─── Cosmo emoji per emotion ───────────────────────────────────────────────────
const COSMO = {
  wave:    '👨‍🚀',
  point:   '🧑‍🚀',
  excited: '🤩',
  happy:   '😄',
  wink:    '😉',
};

// ─── Typewriter hook ───────────────────────────────────────────────────────────
function useTypewriter(text, speed = 24) {
  const [out, setOut]   = useState('');
  const [done, setDone] = useState(false);
  const timer = useRef(null);
  const idx   = useRef(0);

  useEffect(() => {
    setOut(''); setDone(false); idx.current = 0;
    const tick = () => {
      if (idx.current >= text.length) { setDone(true); return; }
      idx.current++;
      setOut(text.slice(0, idx.current));
      timer.current = setTimeout(tick, speed);
    };
    timer.current = setTimeout(tick, speed);
    return () => clearTimeout(timer.current);
  }, [text, speed]);

  const finish = useCallback(() => {
    clearTimeout(timer.current);
    setOut(text); setDone(true); idx.current = text.length;
  }, [text]);

  return { out, done, finish };
}

// ─── Main component ────────────────────────────────────────────────────────────
export default function TutorialOverlay({ onDone, onSkip }) {
  const [step, setStep] = useState(0);
  const current = STEPS[step];
  const isLast  = step === STEPS.length - 1;
  const { out, done, finish } = useTypewriter(current.text, 24);

  const goNext = () => {
    if (!done) { finish(); return; }
    if (isLast) { onDone(); return; }
    playSfx('button'); setStep(s => s + 1);
  };
  const goBack = () => {
    if (step === 0) return;
    playSfx('button'); setStep(s => s - 1);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      style={{
        position: 'fixed', inset: 0, zIndex: 1000,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'rgba(2,5,10,0.9)',
        backdropFilter: 'blur(10px)',
        padding: '16px',
      }}
    >
      <motion.div
        initial={{ scale: 0.88, y: 32, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 220, damping: 24, delay: 0.08 }}
        style={{
          width: '100%',
          maxWidth: 860,
          maxHeight: '96vh',
          background: 'linear-gradient(160deg, #06111F 0%, #03080E 100%)',
          border: '1.5px solid rgba(37,99,235,0.32)',
          borderRadius: 28,
          overflow: 'hidden',
          boxShadow: '0 0 80px rgba(37,99,235,0.15), 0 40px 100px rgba(0,0,0,0.75)',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* ── Progress header ──────────────────────────────────────────────── */}
        <div style={{
          display: 'flex', alignItems: 'center',
          justifyContent: 'space-between',
          padding: '14px 22px',
          borderBottom: '1px solid rgba(37,99,235,0.12)',
          flexShrink: 0,
        }}>
          {/* Logo */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8,
          }}>
            <span style={{ fontSize: 20 }}>👨‍🚀</span>
            <span style={{
              fontFamily: 'Nunito, sans-serif', fontWeight: 900,
              fontSize: '0.9rem', color: '#93C5FD',
            }}>How to Play</span>
          </div>

          {/* Step dots */}
          <div style={{ display: 'flex', gap: 5, alignItems: 'center' }}>
            {STEPS.map((_, i) => (
              <motion.div
                key={i}
                animate={{
                  width:      i === step ? 24 : 7,
                  background: i === step  ? '#2563EB'
                            : i < step   ? '#1D4ED8'
                            :              'rgba(37,99,235,0.18)',
                  opacity: i <= step ? 1 : 0.5,
                }}
                transition={{ type: 'spring', stiffness: 320, damping: 26 }}
                style={{ height: 7, borderRadius: 4 }}
              />
            ))}
            <span style={{
              fontFamily: 'Nunito, sans-serif', fontWeight: 700,
              fontSize: '0.7rem', color: '#60A5FA', marginLeft: 6, opacity: 0.7,
            }}>{step + 1}/{STEPS.length}</span>
          </div>

          {/* Skip */}
          <button
            id="tutorial-skip-btn"
            onClick={() => { playSfx('button'); onSkip(); }}
            style={{
              background: 'transparent',
              border: '1px solid rgba(71,85,105,0.35)',
              borderRadius: 8, padding: '6px 14px',
              fontFamily: 'Nunito, sans-serif', fontWeight: 700,
              fontSize: '0.75rem', color: '#475569',
              cursor: 'pointer', minHeight: 34, minWidth: 48,
            }}
          >Skip</button>
        </div>

        {/* ── Main two-column body ──────────────────────────────────────────── */}
        <div style={{
          display: 'flex',
          flexDirection: 'row',
          flexGrow: 1,
          overflow: 'hidden',
          minHeight: 0,
        }}>
          {/* LEFT — Live demo panel */}
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 16 }}
              transition={{ duration: 0.28 }}
              style={{
                width: '50%',
                flexShrink: 0,
                borderRight: '1px solid rgba(37,99,235,0.12)',
                display: 'flex',
                flexDirection: 'column',
                background: 'rgba(3,8,16,0.5)',
                overflow: 'hidden',
              }}
            >
              {/* Demo label banner */}
              <div style={{
                padding: '10px 18px',
                borderBottom: '1px solid rgba(37,99,235,0.1)',
                fontFamily: 'Nunito, sans-serif', fontWeight: 800,
                fontSize: '0.72rem', color: '#60A5FA',
                letterSpacing: '0.08em',
                background: 'rgba(37,99,235,0.06)',
                flexShrink: 0,
              }}>
                ▶ DEMO — {current.demoLabel.toUpperCase()}
              </div>

              {/* The actual animated demo */}
              <div style={{ flexGrow: 1, minHeight: 0, overflow: 'hidden' }}>
                <current.Demo />
              </div>
            </motion.div>
          </AnimatePresence>

          {/* RIGHT — Cosmo dialogue panel */}
          <div style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            padding: '20px 20px 16px',
            gap: 16,
            overflow: 'hidden',
          }}>
            {/* Cosmo + speech bubble */}
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', flexGrow: 1 }}>

              {/* Cosmo avatar */}
              <motion.div
                key={`cosmo-${step}`}
                initial={{ x: -16, opacity: 0, scale: 0.8 }}
                animate={{ x: 0, opacity: 1, scale: 1 }}
                transition={{ type: 'spring', stiffness: 280, damping: 22 }}
                style={{ flexShrink: 0 }}
              >
                <motion.div
                  animate={{
                    y: [0, -5, 0],
                    rotate: current.emotion === 'excited' ? [0, -5, 5, 0] : 0,
                  }}
                  transition={{
                    y: { repeat: Infinity, duration: 2, ease: 'easeInOut' },
                    rotate: { repeat: current.emotion === 'excited' ? Infinity : 0, duration: 0.6 },
                  }}
                  style={{
                    width: 68,
                    height: 68,
                    borderRadius: '50%',
                    background: 'radial-gradient(circle at 36% 34%, #1E4EA6 0%, #0B2545 65%, #061526 100%)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 38,
                    boxShadow: '0 0 22px rgba(37,99,235,0.45)',
                    border: '2px solid rgba(96,165,250,0.28)',
                    position: 'relative',
                  }}
                >
                  {COSMO[current.emotion] || '👨‍🚀'}
                  {(current.emotion === 'excited' || current.emotion === 'happy') && (
                    <motion.div
                      animate={{ scale: [1, 1.35, 1], opacity: [0.45, 0, 0.45] }}
                      transition={{ repeat: Infinity, duration: 1.6 }}
                      style={{
                        position: 'absolute', inset: -5, borderRadius: '50%',
                        border: '2px solid rgba(37,99,235,0.5)',
                        pointerEvents: 'none',
                      }}
                    />
                  )}
                </motion.div>
                <div style={{
                  textAlign: 'center', marginTop: 4,
                  fontFamily: 'Nunito, sans-serif', fontWeight: 800,
                  fontSize: '0.6rem', color: '#60A5FA',
                  letterSpacing: '0.1em', opacity: 0.75,
                }}>COSMO</div>
              </motion.div>

              {/* Speech bubble */}
              <div style={{ flexGrow: 1, position: 'relative', minWidth: 0 }}>
                {/* Bubble tail */}
                <div style={{
                  position: 'absolute', left: -8, top: 20,
                  width: 0, height: 0,
                  borderTop: '8px solid transparent',
                  borderBottom: '8px solid transparent',
                  borderRight: '8px solid rgba(37,99,235,0.28)',
                }} />
                <div style={{
                  position: 'absolute', left: -6, top: 20,
                  width: 0, height: 0,
                  borderTop: '8px solid transparent',
                  borderBottom: '8px solid transparent',
                  borderRight: '8px solid #06111F',
                }} />

                <AnimatePresence mode="wait">
                  <motion.div
                    key={step}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.22 }}
                    onClick={!done ? finish : undefined}
                    style={{
                      background: '#06111F',
                      border: '1.5px solid rgba(37,99,235,0.28)',
                      borderRadius: '4px 14px 14px 14px',
                      padding: '14px 16px',
                      minHeight: 90,
                      cursor: !done ? 'pointer' : 'default',
                    }}
                  >
                    <p style={{
                      fontFamily: 'Nunito, sans-serif', fontWeight: 600,
                      fontSize: '0.95rem', lineHeight: 1.58,
                      color: '#CBD5E1', margin: 0,
                    }}>
                      {out}
                      {!done && (
                        <motion.span
                          animate={{ opacity: [1, 0, 1] }}
                          transition={{ repeat: Infinity, duration: 0.65 }}
                          style={{ marginLeft: 2, color: '#60A5FA', fontWeight: 900 }}
                        >▍</motion.span>
                      )}
                    </p>
                  </motion.div>
                </AnimatePresence>

                {!done && (
                  <motion.div
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    transition={{ delay: 1.2 }}
                    onClick={finish}
                    style={{
                      textAlign: 'right', marginTop: 3,
                      fontFamily: 'Nunito, sans-serif', fontWeight: 600,
                      fontSize: '0.68rem', color: '#334155', cursor: 'pointer',
                    }}
                  >tap bubble to skip typing ›</motion.div>
                )}
              </div>
            </div>

            {/* ── Navigation ── */}
            <div style={{
              display: 'flex', gap: 8,
              justifyContent: 'flex-end', alignItems: 'center',
              flexShrink: 0,
            }}>
              {step > 0 && (
                <motion.button
                  id="tutorial-back-btn"
                  whileTap={{ scale: 0.95 }}
                  onClick={goBack}
                  style={{
                    background: 'rgba(37,99,235,0.1)',
                    border: '1.5px solid rgba(37,99,235,0.28)',
                    borderRadius: 10, padding: '9px 18px',
                    fontFamily: 'Nunito, sans-serif', fontWeight: 800,
                    fontSize: '0.85rem', color: '#93C5FD',
                    cursor: 'pointer', minHeight: 42,
                  }}
                >← Back</motion.button>
              )}

              <motion.button
                id="tutorial-next-btn"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.95 }}
                onClick={goNext}
                style={{
                  background: isLast
                    ? 'linear-gradient(135deg, #10B981, #059669)'
                    : 'linear-gradient(135deg, #2563EB, #1D4ED8)',
                  border: 'none',
                  borderRadius: 10, padding: '9px 26px',
                  fontFamily: 'Nunito, sans-serif', fontWeight: 900,
                  fontSize: '0.9rem', color: '#fff',
                  cursor: 'pointer',
                  boxShadow: isLast
                    ? '0 0 18px rgba(16,185,129,0.38)'
                    : '0 0 18px rgba(37,99,235,0.38)',
                  minHeight: 42, minWidth: 110,
                }}
              >
                {!done ? 'Show all ›' : isLast ? '🚀 Start Playing!' : 'Next →'}
              </motion.button>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
