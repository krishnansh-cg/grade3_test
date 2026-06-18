/**
 * TutorialDemos.jsx
 *
 * Each exported component is a self-contained animated demo panel
 * that visually illustrates one tutorial step in real-time.
 * All animations loop automatically and are driven purely by React state
 * + CSS / Framer Motion — no external assets required.
 */

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';

// ─── Shared colours ───────────────────────────────────────────────────────────
const C = {
  panel:    '#030810',
  surface:  '#071120',
  border:   '#1A3A5C',
  blue:     '#2563EB',
  blueGlow: 'rgba(37,99,235,0.35)',
  teal:     '#10B981',
  amber:    '#F59E0B',
  red:      '#EF4444',
  slate:    '#94A3B8',
  text:     '#CBD5E1',
  dim:      '#334155',
};

// ─── Helper: cell in a mini-grid ─────────────────────────────────────────────
function Cell({ type, hasHero, isGoal, size = 52 }) {
  return (
    <div style={{
      width: size, height: size,
      borderRadius: 8,
      border: `1.5px solid ${isGoal ? '#FBBF24' : type === 'obstacle' ? '#7F1D1D' : C.border}`,
      background: isGoal
        ? 'rgba(251,191,36,0.1)'
        : type === 'obstacle'
          ? 'rgba(127,29,29,0.4)'
          : 'rgba(7,17,31,0.8)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      position: 'relative',
      transition: 'background 0.3s, border-color 0.3s',
    }}>
      {type === 'obstacle' && (
        <span style={{ fontSize: size * 0.42, opacity: 0.85 }}>🪨</span>
      )}
      {isGoal && !hasHero && (
        <motion.span
          animate={{ scale: [1, 1.15, 1] }}
          transition={{ repeat: Infinity, duration: 1.4 }}
          style={{ fontSize: size * 0.44 }}
        >⭐</motion.span>
      )}
      <AnimatePresence>
        {hasHero && (
          <motion.span
            key="hero"
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.5, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 22 }}
            style={{
              position: 'absolute',
              fontSize: size * 0.5,
              lineHeight: 1,
            }}
          >🧑‍🚀</motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── 1. WelcomeDemo — Orbiting planets & rocket fly-by ───────────────────────
export function WelcomeDemo() {
  return (
    <div style={{
      width: '100%', height: '100%', position: 'relative',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      overflow: 'hidden',
    }}>
      {/* Starfield */}
      {[...Array(18)].map((_, i) => (
        <motion.div
          key={i}
          animate={{ opacity: [0.1, 0.5, 0.1] }}
          transition={{ repeat: Infinity, duration: 2 + (i % 3), delay: i * 0.18 }}
          style={{
            position: 'absolute',
            left: `${(i * 37 + 11) % 100}%`,
            top: `${(i * 53 + 7) % 100}%`,
            width: i % 4 === 0 ? 2.5 : 1.5,
            height: i % 4 === 0 ? 2.5 : 1.5,
            borderRadius: '50%',
            background: '#fff',
          }}
        />
      ))}
      {/* Central planet */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 22, ease: 'linear' }}
        style={{ position: 'absolute', width: 90, height: 90 }}
      >
        <div style={{
          position: 'absolute', top: -30, left: '50%', marginLeft: -12,
          fontSize: 26,
        }}>🌍</div>
      </motion.div>
      <div style={{
        width: 70, height: 70, borderRadius: '50%',
        background: 'radial-gradient(circle at 38% 36%, #1E4EA6 0%, #071829 80%)',
        boxShadow: '0 0 30px rgba(37,99,235,0.35)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 34, zIndex: 2,
      }}>🌏</div>

      {/* Rocket fly-by */}
      <motion.div
        animate={{ x: ['-120%', '140%'], y: [-20, 20] }}
        transition={{ repeat: Infinity, duration: 3.5, ease: 'easeInOut', delay: 0.5 }}
        style={{ position: 'absolute', top: '28%', fontSize: 28, zIndex: 3 }}
      >🚀</motion.div>

      {/* Title */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        style={{
          position: 'absolute', bottom: 14,
          fontFamily: 'Nunito, sans-serif', fontWeight: 900,
          fontSize: '0.95rem', color: '#93C5FD', letterSpacing: '0.08em',
        }}
      >
        SwiftAI Academy 🚀
      </motion.div>
    </div>
  );
}

// ─── 2. GridDemo — Hero navigating to the star portal ────────────────────────
const GRID_PATH = [
  { row: 0, col: 0 },
  { row: 0, col: 1 },
  { row: 0, col: 2 },
  { row: 1, col: 2 },
  { row: 2, col: 2 }, // goal
];
const OBSTACLES = [{ row: 1, col: 0 }, { row: 2, col: 0 }];

export function GridDemo() {
  const [heroIdx, setHeroIdx] = useState(0);
  const [won, setWon]         = useState(false);

  useEffect(() => {
    let i = 0;
    const id = setInterval(() => {
      i++;
      if (i >= GRID_PATH.length) {
        setWon(true);
        setTimeout(() => { setHeroIdx(0); setWon(false); i = 0; }, 1600);
      } else {
        setHeroIdx(i);
      }
    }, 680);
    return () => clearInterval(id);
  }, []);

  const hero = GRID_PATH[heroIdx];

  return (
    <div style={{
      width: '100%', height: '100%',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', gap: 10,
    }}>
      {/* Grid */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
        {[0, 1, 2].map(row => (
          <div key={row} style={{ display: 'flex', gap: 5 }}>
            {[0, 1, 2].map(col => {
              const isObs  = OBSTACLES.some(o => o.row === row && o.col === col);
              const isGoal = row === 2 && col === 2;
              const isHero = hero.row === row && hero.col === col;
              return (
                <Cell
                  key={col} type={isObs ? 'obstacle' : 'empty'}
                  hasHero={isHero} isGoal={isGoal} size={54}
                />
              );
            })}
          </div>
        ))}
      </div>

      {/* Win flash */}
      <AnimatePresence>
        {won && (
          <motion.div
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            style={{
              fontFamily: 'Nunito, sans-serif', fontWeight: 900,
              fontSize: '1rem', color: '#FBBF24',
            }}
          >🎉 Goal reached!</motion.div>
        )}
      </AnimatePresence>

      {!won && (
        <div style={{
          fontFamily: 'Nunito, sans-serif', fontWeight: 700,
          fontSize: '0.75rem', color: '#60A5FA',
        }}>
          Navigate to the ⭐ without hitting 🪨
        </div>
      )}
    </div>
  );
}

// ─── 3. BlocksDemo — Toolbox block dragged into workspace ────────────────────
const DEMO_BLOCKS = [
  { label: '→ Move RIGHT', color: '#2563EB' },
  { label: '→ Move RIGHT', color: '#2563EB' },
  { label: '↓ Move DOWN',  color: '#7C3AED' },
  { label: '↓ Move DOWN',  color: '#7C3AED' },
];

export function BlocksDemo() {
  const [placed, setPlaced] = useState(0);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    if (placed >= DEMO_BLOCKS.length) {
      const id = setTimeout(() => setPlaced(0), 1800);
      return () => clearTimeout(id);
    }
    // Simulate drag-drop cycle
    const t1 = setTimeout(() => setDragging(true),  500);
    const t2 = setTimeout(() => { setDragging(false); setPlaced(p => p + 1); }, 1200);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [placed]);

  return (
    <div style={{
      width: '100%', height: '100%',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      gap: 18, padding: '0 12px',
    }}>
      {/* Toolbox */}
      <div style={{
        background: '#071120', border: `1px solid ${C.border}`,
        borderRadius: 12, padding: '10px 8px', display: 'flex',
        flexDirection: 'column', gap: 6, minWidth: 116,
      }}>
        <div style={{
          fontFamily: 'Nunito, sans-serif', fontWeight: 800,
          fontSize: '0.62rem', color: '#60A5FA', letterSpacing: '0.08em',
          marginBottom: 2, textAlign: 'center',
        }}>BLOCKS</div>
        {DEMO_BLOCKS.slice(0, 2).map((b, i) => (
          <motion.div
            key={i}
            animate={dragging && i === 0 && placed < DEMO_BLOCKS.length
              ? { x: [0, 30, 60], opacity: [1, 0.6, 0], scale: [1, 1.1, 0.9] }
              : { x: 0, opacity: 1, scale: 1 }}
            transition={{ duration: 0.7 }}
            style={{
              background: b.color,
              borderRadius: 7, padding: '5px 10px',
              fontFamily: 'Nunito, sans-serif', fontWeight: 800,
              fontSize: '0.72rem', color: '#fff',
              boxShadow: `0 2px 8px ${b.color}55`,
              cursor: 'grab',
            }}
          >{b.label}</motion.div>
        ))}
      </div>

      {/* Arrow */}
      <motion.div
        animate={{ x: dragging ? [0, 8, 0] : 0, opacity: dragging ? [1, 0.4, 1] : 0.5 }}
        transition={{ duration: 0.7 }}
        style={{ fontSize: 20, color: '#60A5FA' }}
      >→</motion.div>

      {/* Workspace */}
      <div style={{
        background: '#04080F', border: `1px solid ${C.border}`,
        borderRadius: 12, padding: '10px 10px', minWidth: 130, minHeight: 100,
        display: 'flex', flexDirection: 'column', gap: 5,
      }}>
        <div style={{
          fontFamily: 'Nunito, sans-serif', fontWeight: 800,
          fontSize: '0.62rem', color: '#60A5FA', letterSpacing: '0.08em',
          marginBottom: 2, textAlign: 'center',
        }}>WORKSPACE</div>
        {DEMO_BLOCKS.slice(0, placed).map((b, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: -8, scale: 0.85 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 280, damping: 20 }}
            style={{
              background: b.color, borderRadius: 7,
              padding: '5px 10px',
              fontFamily: 'Nunito, sans-serif', fontWeight: 800,
              fontSize: '0.72rem', color: '#fff',
              borderLeft: '3px solid rgba(255,255,255,0.3)',
            }}
          >{b.label}</motion.div>
        ))}
        {placed === 0 && (
          <div style={{
            border: '1.5px dashed rgba(37,99,235,0.3)',
            borderRadius: 7, height: 32,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <span style={{ fontSize: '0.65rem', color: '#334155' }}>drop here</span>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── 4. RunDemo — Blocks connected → press RUN → hero moves ──────────────────
const RUN_PATH = [
  { row: 0, col: 0 }, { row: 0, col: 1 },
  { row: 0, col: 2 }, { row: 1, col: 2 }, { row: 2, col: 2 },
];

export function RunDemo() {
  const [phase, setPhase]   = useState('idle'); // idle | running | done
  const [heroIdx, setHeroIdx] = useState(0);

  useEffect(() => {
    // idle → pulse button 1s → running → step → done → reset
    let timers = [];
    const reset = () => {
      setPhase('idle'); setHeroIdx(0);
      timers.push(setTimeout(() => setPhase('run_cue'), 1400));
    };
    timers.push(setTimeout(() => setPhase('run_cue'), 1000));

    const onRunCue = () => {
      timers.push(setTimeout(() => {
        setPhase('running');
        let i = 0;
        const step = () => {
          i++;
          if (i >= RUN_PATH.length) { setPhase('done'); setTimeout(reset, 1800); return; }
          setHeroIdx(i);
          timers.push(setTimeout(step, 600));
        };
        timers.push(setTimeout(step, 500));
      }, 800));
    };

    // We do the run_cue logic inside an interval-like chain
    // Simple: just schedule everything upfront
    timers.push(setTimeout(() => { setPhase('running'); }, 1900));
    let idx = 0;
    for (let t = 2400; t < 2400 + RUN_PATH.length * 620; t += 620) {
      ((capturedIdx) => {
        timers.push(setTimeout(() => setHeroIdx(capturedIdx), t));
      })(idx++);
    }
    timers.push(setTimeout(() => setPhase('done'), 2400 + RUN_PATH.length * 620));
    timers.push(setTimeout(reset, 2400 + RUN_PATH.length * 620 + 1800));

    return () => timers.forEach(clearTimeout);
  }, []);

  const hero = RUN_PATH[heroIdx];

  return (
    <div style={{
      width: '100%', height: '100%',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', gap: 12,
    }}>
      {/* Mini grid */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        {[0, 1, 2].map(row => (
          <div key={row} style={{ display: 'flex', gap: 4 }}>
            {[0, 1, 2].map(col => (
              <Cell key={col} type="empty"
                hasHero={hero.row === row && hero.col === col}
                isGoal={row === 2 && col === 2} size={44}
              />
            ))}
          </div>
        ))}
      </div>

      {/* RUN button */}
      <motion.div
        animate={phase === 'run_cue'
          ? { scale: [1, 1.08, 1], boxShadow: ['0 0 0px #2563EB', '0 0 22px #2563EB', '0 0 0px #2563EB'] }
          : phase === 'running' || phase === 'done'
            ? { scale: 0.95, opacity: 0.6 }
            : { scale: 1 }}
        transition={{ repeat: phase === 'run_cue' ? Infinity : 0, duration: 0.8 }}
        style={{
          background: phase === 'done'
            ? 'linear-gradient(135deg, #10B981, #059669)'
            : 'linear-gradient(135deg, #2563EB, #1D4ED8)',
          borderRadius: 10, padding: '8px 20px',
          fontFamily: 'Nunito, sans-serif', fontWeight: 900,
          fontSize: '0.82rem', color: '#fff',
          cursor: 'pointer',
          boxShadow: '0 0 14px rgba(37,99,235,0.4)',
        }}
      >
        {phase === 'done' ? '✅ Goal Reached!' : '▶ RUN PROGRAM'}
      </motion.div>
    </div>
  );
}

// ─── 5. StarsDemo — Stars filling in one by one ───────────────────────────────
export function StarsDemo() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    setCount(0);
    const t1 = setTimeout(() => setCount(1), 600);
    const t2 = setTimeout(() => setCount(2), 1100);
    const t3 = setTimeout(() => setCount(3), 1600);
    const tr = setTimeout(() => setCount(0), 3200);
    return () => [t1, t2, t3, tr].forEach(clearTimeout);
  }, [count === 0 ? 0 : undefined]); // restart when reset to 0

  // Simpler approach — loop via interval
  useEffect(() => {
    let c = 0;
    const id = setInterval(() => {
      c++;
      if (c <= 3) { setCount(c); }
      else { setCount(0); c = 0; }
    }, c === 0 ? 1800 : 600);
    return () => clearInterval(id);
  }, []);

  return (
    <div style={{
      width: '100%', height: '100%',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', gap: 14,
    }}>
      {/* Stars row */}
      <div style={{ display: 'flex', gap: 10 }}>
        {[1, 2, 3].map(i => (
          <motion.div
            key={i}
            animate={count >= i
              ? { scale: [0, 1.4, 1], opacity: 1, rotate: [0, 15, -10, 0] }
              : { scale: 0.6, opacity: 0.18 }}
            transition={{ type: 'spring', stiffness: 280, damping: 14 }}
            style={{ fontSize: 42 }}
          >⭐</motion.div>
        ))}
      </div>

      {/* Label */}
      <AnimatePresence mode="wait">
        <motion.div
          key={count}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          style={{
            fontFamily: 'Nunito, sans-serif', fontWeight: 800,
            fontSize: '0.85rem',
            color: count === 3 ? '#FBBF24' : count === 2 ? '#A78BFA' : count === 1 ? '#60A5FA' : '#334155',
          }}
        >
          {count === 0 && 'Complete the mission to earn stars…'}
          {count === 1 && '1 star — Good try! 👍'}
          {count === 2 && '2 stars — Great work! 🌟'}
          {count === 3 && '3 stars — PERFECT! 🏆'}
        </motion.div>
      </AnimatePresence>

      {/* Hint cost indicator */}
      <div style={{
        display: 'flex', gap: 14, marginTop: 4,
      }}>
        {[
          { label: '0 hints', stars: 3, color: '#FBBF24' },
          { label: '1–2 hints', stars: 2, color: '#A78BFA' },
          { label: '3+ hints', stars: 1, color: '#60A5FA' },
        ].map(r => (
          <div key={r.label} style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2,
          }}>
            <div style={{ fontSize: 13 }}>{'⭐'.repeat(r.stars)}{'☆'.repeat(3 - r.stars)}</div>
            <div style={{
              fontFamily: 'Nunito, sans-serif', fontWeight: 600,
              fontSize: '0.6rem', color: '#475569',
            }}>{r.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── 6. HintDemo — Hint button tapped, Cosmo bubble appears ──────────────────
export function HintDemo() {
  const [phase, setPhase] = useState('idle'); // idle → tap → bubble → fade

  useEffect(() => {
    const seq = [
      [900,  'tap'],
      [1300, 'bubble'],
      [3800, 'idle'],
    ];
    const timers = seq.map(([t, p]) => setTimeout(() => setPhase(p), t));
    const loop = setInterval(() => {
      setPhase('idle');
      const inner = seq.map(([t, p]) => setTimeout(() => setPhase(p), t));
      inner.forEach(id => timers.push(id));
    }, 5000);
    return () => { timers.forEach(clearTimeout); clearInterval(loop); };
  }, []);

  return (
    <div style={{
      width: '100%', height: '100%',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', gap: 16,
    }}>
      {/* Hint button */}
      <motion.div
        animate={phase === 'tap'
          ? { scale: [1, 0.88, 1.08, 1], background: ['rgba(245,158,11,0.15)', 'rgba(245,158,11,0.4)', 'rgba(245,158,11,0.15)'] }
          : { scale: 1 }}
        transition={{ duration: 0.5 }}
        style={{
          display: 'flex', alignItems: 'center', gap: 7,
          background: 'rgba(245,158,11,0.12)',
          border: `1.5px solid ${phase !== 'idle' ? '#F59E0B' : 'rgba(245,158,11,0.3)'}`,
          borderRadius: 12, padding: '9px 18px',
          fontFamily: 'Nunito, sans-serif', fontWeight: 800,
          fontSize: '0.88rem', color: '#FCD34D',
          cursor: 'pointer',
          transition: 'border-color 0.3s',
        }}
      >
        💡 Hint
        <span style={{
          fontSize: '0.62rem', fontWeight: 700, color: '#92400E',
          background: 'rgba(245,158,11,0.15)', borderRadius: 6, padding: '1px 5px',
        }}>costs ½ ⭐</span>
      </motion.div>

      {/* Cosmo hint bubble */}
      <AnimatePresence>
        {phase === 'bubble' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 8 }}
            transition={{ type: 'spring', stiffness: 280, damping: 20 }}
            style={{
              display: 'flex', gap: 10, alignItems: 'flex-start',
              background: '#06111F',
              border: '1.5px solid rgba(245,158,11,0.35)',
              borderRadius: '8px 16px 16px 16px',
              padding: '12px 14px', maxWidth: 260,
            }}
          >
            <span style={{ fontSize: 26, flexShrink: 0 }}>😉</span>
            <div>
              <div style={{
                fontFamily: 'Nunito, sans-serif', fontWeight: 800,
                fontSize: '0.65rem', color: '#FCD34D', marginBottom: 3,
                letterSpacing: '0.06em',
              }}>COSMO'S HINT</div>
              <div style={{
                fontFamily: 'Nunito, sans-serif', fontWeight: 600,
                fontSize: '0.8rem', color: '#CBD5E1', lineHeight: 1.45,
              }}>
                Try moving RIGHT first, then DOWN to avoid the asteroid!
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {phase === 'idle' && (
        <div style={{
          fontFamily: 'Nunito, sans-serif', fontWeight: 600,
          fontSize: '0.72rem', color: '#475569',
        }}>
          Stuck? Cosmo is always here to help…
        </div>
      )}
    </div>
  );
}

// ─── 7. ModulesDemo — Module cards stacking in ────────────────────────────────
const MODULES = [
  { id: 'M1', name: 'Sequences',    bloom: 'L1–L2', color: '#2563EB', done: 5, total: 5 },
  { id: 'M2', name: 'Loops',        bloom: 'L1–L6', color: '#10B981', done: 3, total: 5 },
  { id: 'M3', name: 'Conditions',   bloom: 'L1–L6', color: '#F59E0B', done: 1, total: 5 },
  { id: 'M4', name: 'Integration',  bloom: 'L1–L6', color: '#EF4444', done: 0, total: 5 },
  { id: 'MF', name: 'Planet HQ',    bloom: 'L5–L6', color: '#8B5CF6', done: 0, total: 4 },
];

export function ModulesDemo() {
  const [visible, setVisible] = useState(0);

  useEffect(() => {
    setVisible(0);
    let i = 0;
    const id = setInterval(() => {
      i++;
      setVisible(i);
      if (i >= MODULES.length) {
        clearInterval(id);
        setTimeout(() => setVisible(0), 2000);
      }
    }, 360);
    return () => clearInterval(id);
  }, [visible === 0 ? 0 : -1]);

  useEffect(() => {
    const id = setInterval(() => setVisible(0), (MODULES.length * 360 + 2500));
    return () => clearInterval(id);
  }, []);

  return (
    <div style={{
      width: '100%', height: '100%',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      gap: 6, padding: '0 12px',
    }}>
      {MODULES.map((m, i) => (
        <AnimatePresence key={m.id}>
          {visible > i && (
            <motion.div
              initial={{ opacity: 0, x: -20, scale: 0.92 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ type: 'spring', stiffness: 260, damping: 22 }}
              style={{
                width: '100%', maxWidth: 280,
                background: '#071120',
                border: `1px solid ${m.color}44`,
                borderRadius: 10, padding: '7px 12px',
                display: 'flex', alignItems: 'center', gap: 10,
              }}
            >
              <div style={{
                width: 8, height: 8, borderRadius: '50%',
                background: m.color, flexShrink: 0,
                boxShadow: `0 0 6px ${m.color}`,
              }} />
              <div style={{ flexGrow: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 3 }}>
                  <span style={{
                    fontFamily: 'Nunito, sans-serif', fontWeight: 800,
                    fontSize: '0.75rem', color: '#CBD5E1',
                  }}>{m.name}</span>
                  <span style={{
                    fontFamily: 'Nunito, sans-serif', fontWeight: 700,
                    fontSize: '0.62rem', color: m.color,
                    background: `${m.color}18`, borderRadius: 5, padding: '1px 5px',
                  }}>{m.bloom}</span>
                </div>
                {/* Progress bar */}
                <div style={{
                  height: 4, borderRadius: 2, background: 'rgba(26,58,92,0.5)', overflow: 'hidden',
                }}>
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${(m.done / m.total) * 100}%` }}
                    transition={{ delay: 0.2, duration: 0.5 }}
                    style={{ height: '100%', background: m.color, borderRadius: 2 }}
                  />
                </div>
              </div>
              <span style={{
                fontFamily: 'Nunito, sans-serif', fontWeight: 800,
                fontSize: '0.68rem', color: m.done === m.total ? '#FBBF24' : '#475569',
                flexShrink: 0,
              }}>
                {m.done === m.total ? '⭐' : `${m.done}/${m.total}`}
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      ))}
    </div>
  );
}

// ─── 8. ReadyDemo — Grade 3 card glowing, "Let's GO!" ────────────────────────
export function ReadyDemo() {
  return (
    <div style={{
      width: '100%', height: '100%',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', gap: 16,
    }}>
      <motion.div
        animate={{
          boxShadow: [
            '0 0 20px rgba(37,99,235,0.3)',
            '0 0 50px rgba(37,99,235,0.65)',
            '0 0 20px rgba(37,99,235,0.3)',
          ],
          scale: [1, 1.03, 1],
        }}
        transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
        style={{
          background: 'linear-gradient(140deg, rgba(37,99,235,0.25) 0%, #04080F 100%)',
          border: '2px solid #2563EB',
          borderRadius: 20, padding: '18px 28px',
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
          maxWidth: 230,
        }}
      >
        <span style={{ fontSize: 38 }}>🚀</span>
        <div style={{
          fontFamily: 'Nunito, sans-serif', fontWeight: 900,
          fontSize: '1.1rem', color: '#E2E8F0',
        }}>Grade 3</div>
        <div style={{
          fontFamily: 'Nunito, sans-serif', fontWeight: 700,
          fontSize: '0.78rem', color: '#93C5FD',
        }}>Planet Rescue</div>
        <motion.div
          animate={{ scale: [1, 1.07, 1] }}
          transition={{ repeat: Infinity, duration: 1.2 }}
          style={{
            background: '#2563EB', borderRadius: 10, padding: '5px 18px',
            fontFamily: 'Nunito, sans-serif', fontWeight: 900,
            fontSize: '0.8rem', color: '#fff',
            marginTop: 2,
          }}
        >
          PLAY NOW ✨
        </motion.div>
      </motion.div>

      <motion.div
        animate={{ y: [0, -4, 0], opacity: [0.7, 1, 0.7] }}
        transition={{ repeat: Infinity, duration: 1.8 }}
        style={{
          fontFamily: 'Nunito, sans-serif', fontWeight: 800,
          fontSize: '0.82rem', color: '#60A5FA',
        }}
      >
        Your adventure starts now! 🌌
      </motion.div>
    </div>
  );
}
