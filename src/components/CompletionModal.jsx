import { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { COLORS } from '../constants/colors';
import StarRating from './StarRating';
import { useAudioContext } from './AudioManager';

/**
 * CompletionModal — Celebration dialog displayed upon successfully completing an activity.
 * Plays sequential star reward sound effects.
 *
 * Props:
 * @param {boolean} isOpen - Visibility trigger
 * @param {number} stars - Stars earned (0-3)
 * @param {number} xpEarned - XP awarded
 * @param {Function} onNext - Triggered when "Next Activity" is clicked
 * @param {Function} onReplay - Triggered when "Try Again" is clicked
 * @param {boolean} isLastInModule - True if this is the final activity of a module
 */
export default function CompletionModal({
  isOpen,
  stars = 0,
  xpEarned = 0,
  onNext,
  onReplay,
  isLastInModule = false,
}) {
  const audio = useAudioContext();

  // Play celebratory sounds when modal opens
  useEffect(() => {
    if (isOpen && audio) {
      audio.playMusic('celebration');

      // Sequentially play star SFX based on star count
      if (stars >= 1) {
        setTimeout(() => audio.playSfx('star_1'), 400);
      }
      if (stars >= 2) {
        setTimeout(() => audio.playSfx('star_2'), 850);
      }
      if (stars >= 3) {
        setTimeout(() => audio.playSfx('star_3'), 1300);
      }
    }
  }, [isOpen, stars, audio]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 150,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'rgba(10, 5, 32, 0.8)',
            backdropFilter: 'blur(6px)',
          }}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 30 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            transition={{ type: 'spring', damping: 20, stiffness: 200 }}
            style={{
              width: '90%',
              maxWidth: 440,
              background: COLORS.surface,
              borderRadius: 24,
              border: `2px solid ${COLORS.border}`,
              padding: '36px 24px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              boxShadow: '0 20px 50px rgba(0, 0, 0, 0.6)',
              textAlign: 'center',
            }}
          >
            {/* Celebration Emojis */}
            <motion.div
              animate={{
                y: [0, -10, 0],
                rotate: [0, 10, -10, 0],
              }}
              transition={{
                repeat: Infinity,
                duration: 1.5,
                ease: 'easeInOut',
              }}
              style={{ fontSize: 48, marginBottom: 12 }}
            >
              🎉🚀⭐
            </motion.div>

            {/* Title */}
            <h2
              style={{
                fontFamily: 'Nunito, sans-serif',
                fontWeight: 900,
                fontSize: '1.8rem',
                color: '#EEF2FF',
                marginBottom: 8,
              }}
            >
              Mission Accomplished!
            </h2>

            <p
              style={{
                fontFamily: 'Nunito, sans-serif',
                color: '#A5B4FC',
                fontWeight: 600,
                fontSize: '1rem',
                marginBottom: 20,
              }}
            >
              You helped the Space Hero rescue the planet!
            </p>

            {/* Stars Award */}
            <div style={{ marginBottom: 24 }}>
              <StarRating rating={stars} size={48} />
            </div>

            {/* XP Award Display */}
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.5, type: 'spring' }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                background: 'rgba(251, 191, 36, 0.12)',
                border: '1px solid rgba(251, 191, 36, 0.3)',
                padding: '6px 20px',
                borderRadius: 20,
                color: '#FBBF24',
                fontFamily: 'Nunito, sans-serif',
                fontWeight: 800,
                fontSize: '1.1rem',
                marginBottom: 32,
              }}
            >
              <span>✨</span>
              <span>+{xpEarned} XP Earned</span>
            </motion.div>

            {/* Action Buttons */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
                width: '100%',
              }}
            >
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => {
                  if (audio) audio.playSfx('button');
                  onNext();
                }}
                style={{
                  width: '100%',
                  padding: '14px',
                  borderRadius: 14,
                  background: `linear-gradient(135deg, ${COLORS.g3} 0%, ${COLORS.g3dark} 100%)`,
                  color: '#fff',
                  fontFamily: 'Nunito, sans-serif',
                  fontWeight: 900,
                  fontSize: '1.1rem',
                  border: 'none',
                  cursor: 'pointer',
                  boxShadow: '0 4px 15px rgba(99, 102, 241, 0.3)',
                }}
              >
                {isLastInModule ? 'Finish Module 🌟' : 'Next Activity ➡️'}
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  if (audio) audio.playSfx('button');
                  onReplay();
                }}
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: 14,
                  background: 'transparent',
                  border: '1px solid rgba(99, 102, 241, 0.4)',
                  color: '#A5B4FC',
                  fontFamily: 'Nunito, sans-serif',
                  fontWeight: 700,
                  fontSize: '0.95rem',
                  cursor: 'pointer',
                }}
              >
                🔄 Play Again
              </motion.button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
