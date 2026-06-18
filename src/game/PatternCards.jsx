import { useState, useCallback } from 'react';
import { motion } from 'motion/react';
import { COLORS } from '../constants/colors';

/**
 * PatternCards — Visual pattern sequence component for L1 Observe activities.
 *
 * Displays a sequence of direction arrows/symbols and lets the student
 * select (circle) the repeating unit by tapping consecutive symbols.
 *
 * Props:
 * @param {Array} cards - Array of { sequence: string[], unit: string[], repeatCount: number }
 * @param {Function} onAllCorrect - Called when all cards are correctly solved
 * @param {Function} onWrong - Called when a wrong selection is made
 */

// Arrow emoji mapping
const ARROW_MAP = {
  '→': { emoji: '➡️', label: 'right', bg: 'rgba(99,102,241,0.2)' },
  '←': { emoji: '⬅️', label: 'left', bg: 'rgba(99,102,241,0.2)' },
  '↑': { emoji: '⬆️', label: 'up', bg: 'rgba(34,197,94,0.2)' },
  '↓': { emoji: '⬇️', label: 'down', bg: 'rgba(245,158,11,0.2)' },
  '⬆': { emoji: '⬆️', label: 'up', bg: 'rgba(34,197,94,0.2)' },
  '➡': { emoji: '➡️', label: 'right', bg: 'rgba(99,102,241,0.2)' },
  '⬅': { emoji: '⬅️', label: 'left', bg: 'rgba(168,85,247,0.2)' },
  '⬇': { emoji: '⬇️', label: 'down', bg: 'rgba(245,158,11,0.2)' },
};

function getArrowDisplay(symbol) {
  return ARROW_MAP[symbol] || { emoji: symbol, label: symbol, bg: 'rgba(99,102,241,0.15)' };
}

export default function PatternCards({ cards = [], onAllCorrect, onWrong }) {
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [selectedIndices, setSelectedIndices] = useState([]);
  const [solvedCards, setSolvedCards] = useState(new Set());
  const [feedback, setFeedback] = useState(null); // 'correct' | 'wrong' | null

  const currentCard = cards[currentCardIndex];

  const handleSymbolTap = useCallback((index) => {
    if (solvedCards.has(currentCardIndex)) return;
    if (feedback) return; // Don't allow taps during feedback

    setSelectedIndices(prev => {
      // Toggle selection
      if (prev.includes(index)) {
        return prev.filter(i => i !== index);
      }
      return [...prev, index].sort((a, b) => a - b);
    });
  }, [currentCardIndex, solvedCards, feedback]);

  const checkAnswer = useCallback(() => {
    if (!currentCard) return;

    const unitLength = currentCard.unit.length;
    const selected = selectedIndices.map(i => currentCard.sequence[i]);

    // Check if selected symbols match the repeating unit
    // The selection should be consecutive and match the unit exactly
    const isConsecutive = selectedIndices.every((idx, i) =>
      i === 0 || idx === selectedIndices[i - 1] + 1
    );
    const matchesUnit = selected.length === unitLength &&
      selected.every((s, i) => s === currentCard.unit[i]);

    if (isConsecutive && matchesUnit) {
      setFeedback('correct');
      const newSolved = new Set(solvedCards);
      newSolved.add(currentCardIndex);
      setSolvedCards(newSolved);

      setTimeout(() => {
        setFeedback(null);
        setSelectedIndices([]);
        if (newSolved.size === cards.length) {
          onAllCorrect?.();
        } else if (currentCardIndex < cards.length - 1) {
          setCurrentCardIndex(currentCardIndex + 1);
        }
      }, 1200);
    } else {
      setFeedback('wrong');
      onWrong?.();
      setTimeout(() => {
        setFeedback(null);
        setSelectedIndices([]);
      }, 800);
    }
  }, [currentCard, selectedIndices, currentCardIndex, cards.length, solvedCards, onAllCorrect, onWrong]);

  if (!currentCard) return null;

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: 16,
      padding: 16,
      width: '100%',
    }}>
      {/* Card progress indicators */}
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
        {cards.map((_, i) => (
          <div
            key={i}
            style={{
              width: 12,
              height: 12,
              borderRadius: '50%',
              background: solvedCards.has(i)
                ? COLORS.m2
                : i === currentCardIndex
                  ? COLORS.g3
                  : COLORS.surface2,
              transition: 'background 0.3s',
            }}
          />
        ))}
      </div>

      {/* Card label */}
      <p style={{
        fontFamily: 'Nunito, sans-serif',
        fontWeight: 700,
        fontSize: '1rem',
        color: '#A5B4FC',
        textAlign: 'center',
      }}>
        Card {currentCardIndex + 1} of {cards.length}: Tap the repeating pattern, then check!
      </p>

      {/* Pattern sequence */}
      <motion.div
        key={currentCardIndex}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        style={{
          display: 'flex',
          gap: 8,
          justifyContent: 'center',
          flexWrap: 'wrap',
          padding: '20px 12px',
          background: COLORS.surface,
          borderRadius: 14,
          border: `2px solid ${
            feedback === 'correct' ? COLORS.m2 :
            feedback === 'wrong' ? COLORS.m4 :
            COLORS.border
          }`,
          transition: 'border-color 0.3s',
        }}
      >
        {currentCard.sequence.map((symbol, i) => {
          const display = getArrowDisplay(symbol);
          const isSelected = selectedIndices.includes(i);

          return (
            <motion.button
              key={i}
              onClick={() => handleSymbolTap(i)}
              whileTap={{ scale: 0.9 }}
              animate={{
                scale: isSelected ? 1.1 : 1,
                ...(feedback === 'wrong' && isSelected
                  ? { x: [0, -4, 4, -4, 4, 0] }
                  : {}),
              }}
              transition={{ duration: 0.2 }}
              style={{
                width: 56,
                height: 56,
                borderRadius: 12,
                border: `2px solid ${
                  isSelected
                    ? feedback === 'correct' ? COLORS.m2 : COLORS.g3
                    : 'rgba(59, 32, 144, 0.3)'
                }`,
                background: isSelected
                  ? feedback === 'correct'
                    ? 'rgba(34,197,94,0.2)'
                    : 'rgba(99,102,241,0.25)'
                  : display.bg,
                fontSize: 24,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                transition: 'all 0.2s',
                boxShadow: isSelected ? '0 0 12px rgba(99,102,241,0.3)' : 'none',
              }}
            >
              {display.emoji}
            </motion.button>
          );
        })}
      </motion.div>

      {/* Check button */}
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <motion.button
          onClick={checkAnswer}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          disabled={selectedIndices.length === 0 || feedback !== null}
          style={{
            padding: '12px 32px',
            borderRadius: 14,
            background: selectedIndices.length > 0 ? COLORS.g3 : COLORS.surface2,
            color: '#fff',
            fontFamily: 'Nunito, sans-serif',
            fontWeight: 700,
            fontSize: '1rem',
            border: 'none',
            cursor: selectedIndices.length > 0 ? 'pointer' : 'not-allowed',
            opacity: selectedIndices.length > 0 ? 1 : 0.5,
            transition: 'all 0.2s',
          }}
        >
          ✔️ Check Pattern
        </motion.button>
      </div>

      {/* Info: repeat count hint */}
      {solvedCards.has(currentCardIndex) && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          style={{
            fontFamily: 'Nunito, sans-serif',
            fontWeight: 600,
            fontSize: '0.875rem',
            color: COLORS.m2,
            textAlign: 'center',
          }}
        >
          ✅ Pattern repeats {currentCard.repeatCount} times!
        </motion.p>
      )}
    </div>
  );
}
