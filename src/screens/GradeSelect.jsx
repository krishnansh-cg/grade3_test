import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { COLORS } from '../constants/colors';
import { useAudioContext } from '../components/AudioManager';
import { MuteToggle } from '../components/AudioManager';
import TutorialOverlay from '../components/TutorialOverlay';

/** localStorage key to remember if tutorial was already seen */
const TUTORIAL_SEEN_KEY = 'swiftai_tutorial_seen';

/**
 * Grades shown on the home screen. Grades 1 & 2 removed per product requirement.
 * Only Grade 3 is currently playable; others show "Coming Soon".
 */
const GRADES = [
  {
    num: 3,
    emoji: '🚀',
    name: 'Grade 3',
    tagline: 'Planet Rescue',
    desc: 'Drag blocks to program your space hero through asteroid grids!',
    unlocked: true,
    active: true,
    accent: '#2563EB',
    glow: 'rgba(37,99,235,0.28)',
  },
  {
    num: 4,
    emoji: '🧬',
    name: 'Grade 4',
    tagline: 'Variable Voyager',
    desc: 'Store and use data variables to solve deeper challenges.',
    unlocked: false,
    accent: '#10B981',
    glow: 'rgba(16,185,129,0.18)',
  },
  {
    num: 5,
    emoji: '📊',
    name: 'Grade 5',
    tagline: 'Flowchart Builder',
    desc: 'Design flowcharts and follow decision trees.',
    unlocked: false,
    accent: '#F59E0B',
    glow: 'rgba(245,158,11,0.18)',
  },
  {
    num: 6,
    emoji: '🤖',
    name: 'Grade 6',
    tagline: 'MakeCode Cadet',
    desc: 'Code hardware and micro-controllers with MakeCode.',
    unlocked: false,
    accent: '#6366F1',
    glow: 'rgba(99,102,241,0.18)',
  },
  {
    num: 7,
    emoji: '🐍',
    name: 'Grade 7',
    tagline: 'Python Foundations',
    desc: 'Write real Python programs and learn text-based coding.',
    unlocked: false,
    accent: '#EF4444',
    glow: 'rgba(239,68,68,0.18)',
  },
  {
    num: 8,
    emoji: '🏗️',
    name: 'Grade 8',
    tagline: 'OOP Blueprint',
    desc: 'Classes, objects, and object-oriented design patterns.',
    unlocked: false,
    accent: '#8B5CF6',
    glow: 'rgba(139,92,246,0.18)',
  },
  {
    num: 9,
    emoji: '⚡',
    name: 'Grade 9',
    tagline: 'DSA Explorer',
    desc: 'Stacks, queues, trees — master data structures & algorithms.',
    unlocked: false,
    accent: '#F97316',
    glow: 'rgba(249,115,22,0.18)',
  },
  {
    num: 10,
    emoji: '🌐',
    name: 'Grade 10',
    tagline: 'Web Architect',
    desc: 'Build full-stack web apps from the ground up.',
    unlocked: false,
    accent: '#06B6D4',
    glow: 'rgba(6,182,212,0.18)',
  },
];

// ─── Grade card ────────────────────────────────────────────────────────────────
function GradeCard({ grade, onClick }) {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.button
      id={`grade-card-${grade.num}`}
      onClick={() => onClick(grade)}
      whileHover={grade.unlocked ? { scale: 1.04, y: -5 } : { scale: 0.99 }}
      whileTap={grade.unlocked ? { scale: 0.97 } : {}}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      style={{
        background: grade.active
          ? `linear-gradient(140deg, rgba(37,99,235,0.22) 0%, #04080F 100%)`
          : 'rgba(7,17,31,0.7)',
        border: `1.5px solid ${
          grade.active
            ? grade.accent
            : hovered && grade.unlocked
              ? `${grade.accent}55`
              : 'rgba(26,58,92,0.5)'
        }`,
        borderRadius: 20,
        padding: '20px 18px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        gap: 8,
        cursor: grade.unlocked ? 'pointer' : 'not-allowed',
        opacity: grade.unlocked ? 1 : 0.48,
        boxShadow: grade.active
          ? `0 0 28px ${grade.glow}, 0 8px 24px rgba(0,0,0,0.3)`
          : `0 4px 16px rgba(0,0,0,0.2)`,
        transition: 'border-color 0.2s, box-shadow 0.2s',
        textAlign: 'left',
        position: 'relative',
        overflow: 'hidden',
        minHeight: 168,
        width: '100%',
      }}
    >
      {/* Glow sweep on hover */}
      {grade.active && (
        <motion.div
          animate={{ opacity: hovered ? 1 : 0 }}
          transition={{ duration: 0.3 }}
          style={{
            position: 'absolute',
            inset: 0,
            background: `radial-gradient(circle at 30% 30%, ${grade.glow} 0%, transparent 70%)`,
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Emoji badge */}
      <div style={{
        width: 48,
        height: 48,
        borderRadius: 14,
        background: grade.unlocked
          ? `linear-gradient(135deg, ${grade.accent}33, ${grade.accent}11)`
          : 'rgba(26,58,92,0.3)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: 26,
        border: `1px solid ${grade.active ? grade.accent + '55' : 'rgba(26,58,92,0.4)'}`,
        flexShrink: 0,
      }}>
        {grade.unlocked ? grade.emoji : '🔒'}
      </div>

      {/* Text block */}
      <div style={{ flexGrow: 1 }}>
        <div style={{
          fontFamily: 'Nunito, sans-serif',
          fontWeight: 900,
          fontSize: '1rem',
          color: grade.unlocked ? '#E2E8F0' : '#4A6080',
          marginBottom: 2,
        }}>
          {grade.name} — {grade.tagline}
        </div>
        <div style={{
          fontFamily: 'Nunito, sans-serif',
          fontWeight: 600,
          fontSize: '0.78rem',
          color: grade.active ? '#93C5FD' : '#3A5570',
          lineHeight: 1.45,
        }}>
          {grade.desc}
        </div>
      </div>

      {/* Status pill */}
      <div style={{
        fontSize: '0.68rem',
        fontWeight: 800,
        padding: '3px 10px',
        borderRadius: 20,
        background: grade.active
          ? grade.accent
          : grade.unlocked
            ? 'rgba(16,185,129,0.15)'
            : 'rgba(26,58,92,0.25)',
        color: grade.active
          ? '#fff'
          : grade.unlocked
            ? '#34D399'
            : '#2A4A6A',
        letterSpacing: '0.05em',
        border: grade.active ? 'none' : `1px solid ${grade.active ? 'none' : 'rgba(26,58,92,0.4)'}`,
      }}>
        {grade.active ? 'PLAY NOW ✨' : grade.unlocked ? 'UNLOCKED' : 'COMING SOON'}
      </div>
    </motion.button>
  );
}

// ─── Main screen ───────────────────────────────────────────────────────────────
export default function GradeSelect({ onSelectGrade }) {
  const audio = useAudioContext();

  // Show tutorial automatically on first-ever visit
  const [showTutorial, setShowTutorial] = useState(() => {
    try { return localStorage.getItem(TUTORIAL_SEEN_KEY) !== 'true'; }
    catch { return false; }
  });

  // Play menu music when this screen is shown (after audio initialized)
  useEffect(() => {
    if (audio?.audioInitialized) audio.playMusic('menu');
  }, [audio?.audioInitialized]); // eslint-disable-line react-hooks/exhaustive-deps

  const markTutorialSeen = () => {
    try { localStorage.setItem(TUTORIAL_SEEN_KEY, 'true'); } catch (_) {}
  };

  const handleDoneTutorial = () => {
    markTutorialSeen();
    setShowTutorial(false);
    audio?.playSfx('hero_celebrate');
  };

  const handleSkipTutorial = () => {
    markTutorialSeen();
    setShowTutorial(false);
    audio?.playSfx('button');
  };

  const handleCardClick = (grade) => {
    if (!grade.unlocked) {
      audio?.playSfx('wrong');
      return;
    }
    audio?.playSfx('button');
    if (grade.num === 3) {
      onSelectGrade(grade.num);
    } else {
      alert(`${grade.name}: ${grade.tagline} is coming soon! Play Grade 3: Planet Rescue for now 🚀`);
    }
  };

  return (
    <>
      {/* Tutorial overlay (shown on first visit) */}
      <AnimatePresence>
        {showTutorial && (
          <TutorialOverlay
            onDone={handleDoneTutorial}
            onSkip={handleSkipTutorial}
          />
        )}
      </AnimatePresence>

      {/* Main screen */}
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
          zIndex: 10,
          overflowY: 'auto',
        }}
      >
        {/* ── Top bar ── */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '18px 28px 0',
          flexShrink: 0,
        }}>
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <motion.div
              animate={{ rotate: [0, 8, -8, 0] }}
              transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
              style={{ fontSize: 28 }}
            >
              🚀
            </motion.div>
            <div>
              <div style={{
                fontFamily: 'Nunito, sans-serif',
                fontWeight: 900,
                fontSize: '1.2rem',
                color: '#E2E8F0',
                letterSpacing: '-0.01em',
              }}>
                SwiftAI Academy
              </div>
              <div style={{
                fontFamily: 'Nunito, sans-serif',
                fontWeight: 600,
                fontSize: '0.72rem',
                color: '#60A5FA',
                letterSpacing: '0.06em',
              }}>
                CHOOSE YOUR GRADE
              </div>
            </div>
          </div>

          {/* Right controls */}
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            {/* How to Play button */}
            <motion.button
              id="how-to-play-btn"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => { audio?.playSfx('hint'); setShowTutorial(true); }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                background: 'rgba(37,99,235,0.15)',
                border: '1.5px solid rgba(37,99,235,0.35)',
                borderRadius: 12,
                padding: '8px 14px',
                fontFamily: 'Nunito, sans-serif',
                fontWeight: 800,
                fontSize: '0.82rem',
                color: '#93C5FD',
                cursor: 'pointer',
                minHeight: 40,
              }}
            >
              <span style={{ fontSize: 16 }}>👨‍🚀</span>
              How to Play
            </motion.button>

            <MuteToggle />
          </div>
        </div>

        {/* ── Hero headline ── */}
        <div style={{
          textAlign: 'center',
          padding: '28px 20px 20px',
          flexShrink: 0,
        }}>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            style={{
              fontFamily: 'Nunito, sans-serif',
              fontWeight: 900,
              fontSize: 'clamp(1.6rem, 4vw, 2.4rem)',
              color: '#E2E8F0',
              margin: 0,
              letterSpacing: '-0.02em',
            }}
          >
            Where will your{' '}
            <span style={{
              background: 'linear-gradient(90deg, #60A5FA, #2563EB)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}>
              coding journey
            </span>{' '}
            take you?
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.25 }}
            style={{
              fontFamily: 'Nunito, sans-serif',
              fontWeight: 600,
              fontSize: '1rem',
              color: '#4A6A8A',
              margin: '8px 0 0',
            }}
          >
            Pick a grade to start your mission
          </motion.p>
        </div>

        {/* ── Grade grid ── */}
        <div style={{
          flex: 1,
          padding: '0 24px 32px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
          gap: 14,
          alignContent: 'start',
          maxWidth: 1060,
          margin: '0 auto',
          width: '100%',
        }}>
          {GRADES.map((grade, i) => (
            <motion.div
              key={grade.num}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.055, type: 'spring', stiffness: 200, damping: 22 }}
            >
              <GradeCard grade={grade} onClick={handleCardClick} />
            </motion.div>
          ))}
        </div>
      </div>
    </>
  );
}
