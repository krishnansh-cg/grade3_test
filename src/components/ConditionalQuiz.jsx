import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { COLORS } from '../constants/colors';
import { playSfx } from '../audio/audioEngine';

// Start X coordinate centers: 10%, 30%, 50%, 70%, 90%
// End X coordinate centers: 10% (Dragon), 30% (Rock), 50% (Star), 70% (Monster), 90% (Asteroid)
//
// Maze mapping:
// Path A (Start 10) -> Rock (End 30)
// Path B (Start 30) -> Dragon (End 10)
// Path C (Start 50) -> Asteroid (End 90)
// Path D (Start 70) -> Star (End 50)
// Path E (Start 90) -> Monster (End 70)
const PATHS_DATA = [
  {
    id: 'A',
    name: 'Path A',
    emoji: '🐉',
    label: 'Space Dragon',
    color: '#EF4444',
    desc: 'Dragon',
    // Curve from 10% to 30%
    d: 'M 10,0 C 10,50 30,50 30,100',
    endIndex: 1 // Rock
  },
  {
    id: 'B',
    name: 'Path B',
    emoji: '🪨',
    label: 'Space Rock',
    color: '#94A3B8',
    desc: 'Rock',
    // Curve from 30% to 10%
    d: 'M 30,0 C 30,50 10,50 10,100',
    endIndex: 0 // Dragon
  },
  {
    id: 'C',
    name: 'Path C',
    emoji: '⭐',
    label: 'Star Portal',
    color: '#FBBF24',
    desc: 'Star',
    // Curve from 50% to 90%
    d: 'M 50,0 C 50,50 90,50 90,100',
    endIndex: 4 // Asteroid
  },
  {
    id: 'D',
    name: 'Path D',
    emoji: '👾',
    label: 'Space Monster',
    color: '#A855F7',
    desc: 'Monster',
    // Curve from 70% to 50%
    d: 'M 70,0 C 70,50 50,50 50,100',
    endIndex: 2 // Star
  },
  {
    id: 'E',
    name: 'Path E',
    emoji: '☄️',
    label: 'Asteroid',
    color: '#EC4899',
    desc: 'Asteroid',
    // Curve from 90% to 70%
    d: 'M 90,0 C 90,50 70,50 70,100',
    endIndex: 3 // Monster
  }
];

// Reordered bottom landing pads based on visual X coordinates (10%, 30%, 50%, 70%, 90%)
const DESTINATIONS = [
  { id: 'dragon', emoji: '🐉', desc: 'Dragon', color: '#EF4444', label: 'Space Dragon' },
  { id: 'rock', emoji: '🪨', desc: 'Rock', color: '#94A3B8', label: 'Space Rock' },
  { id: 'star', emoji: '⭐', desc: 'Star', color: '#FBBF24', label: 'Star Portal' },
  { id: 'monster', emoji: '👾', desc: 'Monster', color: '#A855F7', label: 'Space Monster' },
  { id: 'asteroid', emoji: '☄️', desc: 'Asteroid', color: '#EC4899', label: 'Asteroid' }
];

const QUIZ_STEPS = [
  {
    type: 'destination',
    targetPath: 'A',
    question: 'If our explorer chooses Path A, where will they reach?',
    correctId: 'rock', // Path A -> Rock
    options: [
      { id: 'dragon', label: '🐉 Space Dragon' },
      { id: 'rock', label: '🪨 Space Rock' },
      { id: 'star', label: '⭐ Star Portal' },
      { id: 'monster', label: '👾 Space Monster' },
      { id: 'asteroid', label: '☄️ Asteroid' }
    ]
  },
  {
    type: 'destination',
    targetPath: 'B',
    question: 'If our explorer chooses Path B, where will they reach?',
    correctId: 'dragon', // Path B -> Dragon
    options: [
      { id: 'dragon', label: '🐉 Space Dragon' },
      { id: 'rock', label: '🪨 Space Rock' },
      { id: 'star', label: '⭐ Star Portal' },
      { id: 'monster', label: '👾 Space Monster' },
      { id: 'asteroid', label: '☄️ Asteroid' }
    ]
  },
  {
    type: 'destination',
    targetPath: 'E',
    question: 'If our explorer chooses Path E, where will they reach?',
    correctId: 'monster', // Path E -> Monster
    options: [
      { id: 'dragon', label: '🐉 Space Dragon' },
      { id: 'rock', label: '🪨 Space Rock' },
      { id: 'star', label: '⭐ Star Portal' },
      { id: 'monster', label: '👾 Space Monster' },
      { id: 'asteroid', label: '☄️ Asteroid' }
    ]
  },
  {
    type: 'path',
    question: 'Which path does the explorer need to choose to rescue the Star?',
    correctId: 'D', // Path D -> Star
    options: [
      { id: 'A', label: 'Path A' },
      { id: 'B', label: 'Path B' },
      { id: 'C', label: 'Path C' },
      { id: 'D', label: 'Path D' },
      { id: 'E', label: 'Path E' }
    ]
  }
];

export default function ConditionalQuiz({ onAllCorrect, onWrong }) {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [feedback, setFeedback] = useState(null); // 'correct' | 'wrong' | null
  const [solvedSteps, setSolvedSteps] = useState(new Set());

  const currentStep = QUIZ_STEPS[currentStepIndex];

  const handleOptionSelect = useCallback((optionId) => {
    if (feedback) return;
    setSelectedOption(optionId);
  }, [feedback]);

  const handleVerify = useCallback(() => {
    if (!currentStep || selectedOption === null) return;

    const isCorrect = selectedOption === currentStep.correctId;

    if (isCorrect) {
      setFeedback('correct');
      playSfx('correct');
      const newSolved = new Set(solvedSteps);
      newSolved.add(currentStepIndex);
      setSolvedSteps(newSolved);

      setTimeout(() => {
        setFeedback(null);
        setSelectedOption(null);
        if (newSolved.size === QUIZ_STEPS.length) {
          onAllCorrect?.();
        } else {
          setCurrentStepIndex(prev => prev + 1);
        }
      }, 1500);
    } else {
      setFeedback('wrong');
      playSfx('wrong');
      onWrong?.();
      setTimeout(() => {
        setFeedback(null);
        setSelectedOption(null);
      }, 1200);
    }
  }, [currentStep, selectedOption, currentStepIndex, solvedSteps, onAllCorrect, onWrong]);

  if (!currentStep) return null;

  return (
    <>
      <style>{`
        @keyframes strokePulse {
          to {
            stroke-dashoffset: -20;
          }
        }
      `}</style>

      {/* LEFT PANEL: Glowing neon pathways */}
      <div
        style={{
          flex: 1.2,
          background: 'rgba(26, 16, 64, 0.45)',
          borderRadius: 20,
          border: `2px solid ${COLORS.border}`,
          padding: '20px 16px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Top Header - Hero Launchpad */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            zIndex: 2,
            marginBottom: 8,
          }}
        >
          <span style={{ fontSize: '2.3rem', filter: 'drop-shadow(0 0 10px rgba(99,102,241,0.6))' }}>🧑‍🚀</span>
          <div
            style={{
              background: COLORS.surface2,
              border: `1px solid ${COLORS.border}`,
              borderRadius: 10,
              padding: '2px 8px',
              fontSize: '0.7rem',
              fontWeight: 800,
              color: '#A5B4FC',
              marginTop: 4,
              textTransform: 'uppercase',
            }}
          >
            Explorer Start
          </div>
        </div>

        {/* Start Badges Row */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            width: '100%',
            padding: '0 24px',
            zIndex: 2,
          }}
        >
          {PATHS_DATA.map((path) => {
            const isHighlighted =
              (currentStep.type === 'destination' && currentStep.targetPath === path.id) ||
              (currentStep.type === 'path' && selectedOption === path.id);

            return (
              <motion.div
                key={path.id}
                animate={{
                  scale: isHighlighted ? 1.15 : 1,
                  borderColor: isHighlighted ? path.color : COLORS.border,
                  boxShadow: isHighlighted ? `0 0 15px ${path.color}` : 'none',
                }}
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: '50%',
                  background: COLORS.surface2,
                  border: `2px solid ${COLORS.border}`,
                  color: isHighlighted ? path.color : '#EEF2FF',
                  fontWeight: 900,
                  fontSize: '0.9rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 32,
                  height: 32,
                }}
              >
                {path.id}
              </motion.div>
            );
          })}
        </div>

        {/* Middle Area: SVG Maze Container */}
        <div
          style={{
            position: 'relative',
            flexGrow: 1,
            height: 0,
            width: '100%',
            margin: '8px 0',
            zIndex: 1,
          }}
        >
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            style={{
              width: '100%',
              height: '100%',
              padding: '0 40px', // Matches start/end horizontal pad spacing
              boxSizing: 'border-box',
              overflow: 'visible',
            }}
          >
            {PATHS_DATA.map((path) => {
              const isHighlighted =
                (currentStep.type === 'destination' && currentStep.targetPath === path.id) ||
                (currentStep.type === 'path' && selectedOption === path.id);

              return (
                <g key={path.id}>
                  {/* Thick background trace */}
                  <path
                    d={path.d}
                    fill="none"
                    stroke={isHighlighted ? 'rgba(59, 32, 144, 0.4)' : 'rgba(59, 32, 144, 0.18)'}
                    strokeWidth={isHighlighted ? 6 : 3}
                    strokeLinecap="round"
                    style={{ transition: 'stroke-width 0.3s, stroke 0.3s' }}
                  />
                  {/* Outer glow line */}
                  <path
                    d={path.d}
                    fill="none"
                    stroke={isHighlighted ? path.color : 'rgba(99, 102, 241, 0.25)'}
                    strokeWidth={isHighlighted ? 3.5 : 1.5}
                    strokeLinecap="round"
                    style={{ transition: 'stroke-width 0.3s, stroke 0.3s' }}
                  />
                  {/* Animated dash line for pulse */}
                  {isHighlighted && (
                    <path
                      d={path.d}
                      fill="none"
                      stroke="#FFF"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeDasharray="6 14"
                      style={{
                        animation: 'strokePulse 1.2s linear infinite',
                        filter: `drop-shadow(0 0 5px ${path.color})`,
                      }}
                    />
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {/* End Landing Pads Row */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            width: '100%',
            padding: '0 24px',
            zIndex: 2,
          }}
        >
          {DESTINATIONS.map((dest, idx) => {
            // Find which path connects to this landing pad
            const matchingPath = PATHS_DATA.find(p => p.endIndex === idx);
            const isHighlighted = matchingPath && (
              (currentStep.type === 'destination' && currentStep.targetPath === matchingPath.id) ||
              (currentStep.type === 'path' && selectedOption === matchingPath.id)
            );

            return (
              <motion.div
                key={dest.id}
                animate={{
                  scale: isHighlighted ? 1.15 : 1,
                  borderColor: isHighlighted ? dest.color : COLORS.border,
                  backgroundColor: isHighlighted ? 'rgba(26, 16, 64, 0.8)' : 'rgba(26, 16, 64, 0.45)',
                  boxShadow: isHighlighted ? `0 4px 15px rgba(0, 0, 0, 0.4), 0 0 10px ${dest.color}` : 'none',
                }}
                style={{
                  width: 46,
                  height: 46,
                  borderRadius: 12,
                  border: `2px solid ${COLORS.border}`,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative',
                }}
              >
                <span style={{ fontSize: '1.25rem' }}>{dest.emoji}</span>
                <span
                  style={{
                    fontSize: '0.45rem',
                    fontWeight: 900,
                    color: isHighlighted ? dest.color : '#94A3B8',
                    textTransform: 'uppercase',
                    textAlign: 'center',
                    lineHeight: 1,
                    marginTop: 1,
                  }}
                >
                  {dest.desc}
                </span>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* RIGHT PANEL: Quiz console */}
      <div
        style={{
          flex: 0.9,
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
          minHeight: 0,
        }}
      >
        {/* Question Panel */}
        <div
          style={{
            flexGrow: 1,
            background: COLORS.surface,
            border: `2px solid ${
              feedback === 'correct'
                ? COLORS.m2
                : feedback === 'wrong'
                  ? COLORS.m4
                  : COLORS.border
            }`,
            borderRadius: 20,
            padding: 16,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          {/* Progress Indicators */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#A5B4FC', textTransform: 'uppercase' }}>
              Conditionals Quiz
            </span>
            <div style={{ display: 'flex', gap: 6 }}>
              {QUIZ_STEPS.map((_, idx) => (
                <div
                  key={idx}
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: '50%',
                    background: solvedSteps.has(idx)
                      ? COLORS.m2
                      : idx === currentStepIndex
                        ? COLORS.g3
                        : COLORS.surface2,
                    transition: 'background 0.3s ease',
                  }}
                />
              ))}
            </div>
          </div>

          {/* Question Prompt */}
          <div style={{ margin: '16px 0' }}>
            <h3
              style={{
                fontFamily: 'Nunito, sans-serif',
                fontWeight: 900,
                fontSize: '1.1rem',
                color: '#EEF2FF',
                lineHeight: 1.3,
              }}
            >
              {currentStep.question}
            </h3>
            <p style={{ fontSize: '0.75rem', color: '#A5B4FC', marginTop: 4, fontWeight: 700 }}>
              {currentStep.type === 'destination'
                ? 'Trace the highlighted path downward through the maze and identify the correct destination.'
                : 'Trace upward from the Star Portal through the maze to find which path leads to it.'}
            </p>
          </div>

          {/* Option list */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, margin: '8px 0' }}>
            <AnimatePresence mode="popLayout">
              {currentStep.options.map((opt) => {
                const isSelected = selectedOption === opt.id;
                let bg = isSelected ? 'rgba(99,102,241,0.25)' : COLORS.surface2;
                let border = isSelected ? COLORS.g3 : 'rgba(99, 102, 241, 0.15)';

                if (feedback === 'correct' && isSelected) {
                  bg = 'rgba(34,197,94,0.2)';
                  border = COLORS.m2;
                } else if (feedback === 'wrong' && isSelected) {
                  bg = 'rgba(239,68,68,0.2)';
                  border = COLORS.m4;
                }

                return (
                  <motion.button
                    key={opt.id}
                    onClick={() => handleOptionSelect(opt.id)}
                    disabled={feedback !== null}
                    whileHover={{ scale: feedback === null ? 1.01 : 1 }}
                    whileTap={{ scale: feedback === null ? 0.99 : 1 }}
                    animate={
                      feedback === 'wrong' && isSelected
                        ? { x: [0, -6, 6, -6, 6, 0] }
                        : {}
                    }
                    transition={{ duration: 0.3 }}
                    style={{
                      width: '100%',
                      padding: '12px 14px',
                      borderRadius: 12,
                      textAlign: 'left',
                      background: bg,
                      border: `1px solid ${border}`,
                      color: '#EEF2FF',
                      fontFamily: 'Nunito, sans-serif',
                      fontWeight: 800,
                      fontSize: '0.9rem',
                      cursor: feedback !== null ? 'not-allowed' : 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      transition: 'border-color 0.2s ease, background 0.2s ease',
                      minHeight: 46,
                    }}
                  >
                    <span>{opt.label}</span>
                    {isSelected && (
                      <span style={{ fontSize: '0.9rem' }}>
                        {feedback === 'correct' ? '✅' : feedback === 'wrong' ? '❌' : '⚡'}
                      </span>
                    )}
                  </motion.button>
                );
              })}
            </AnimatePresence>
          </div>

          {/* Action button */}
          <button
            onClick={handleVerify}
            disabled={selectedOption === null || feedback !== null}
            style={{
              width: '100%',
              padding: '12px',
              borderRadius: 12,
              background: selectedOption !== null ? COLORS.g3 : COLORS.surface2,
              border: 'none',
              color: '#fff',
              fontFamily: 'Nunito, sans-serif',
              fontWeight: 900,
              fontSize: '1rem',
              cursor: selectedOption !== null && feedback === null ? 'pointer' : 'not-allowed',
              opacity: selectedOption !== null && feedback === null ? 1 : 0.6,
              transition: 'opacity 0.2s, background 0.2s',
              boxShadow: selectedOption !== null && feedback === null ? '0 4px 12px rgba(99, 102, 241, 0.3)' : 'none',
              minHeight: 46,
            }}
          >
            {feedback === 'correct' ? 'Correct! 🎉' : feedback === 'wrong' ? 'Incorrect ❌' : 'Check Answer ✔️'}
          </button>
        </div>
      </div>
    </>
  );
}
