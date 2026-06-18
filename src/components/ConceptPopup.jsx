import { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { COLORS } from '../constants/colors';
import { useAudioContext } from './AudioManager';

/**
 * ConceptPopup — Full-screen educational popups that introduce a computer science concept
 * at the end of a module.
 *
 * Props:
 * @param {boolean} isOpen - Control popup visibility
 * @param {Object} conceptData - { concept, title, description, badgeEmoji }
 * @param {Function} onDismiss - Called when dismiss button is clicked
 */
export default function ConceptPopup({ isOpen, conceptData, onDismiss }) {
  const audio = useAudioContext();

  // Duck music on mount, restore on unmount/dismiss
  useEffect(() => {
    if (isOpen && audio) {
      audio.duckMusic(true);
      audio.playSfx('concept_pop');
    }
    return () => {
      if (audio) {
        audio.duckMusic(false);
      }
    };
  }, [isOpen, audio]);

  if (!conceptData) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 200,
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'center',
            background: 'rgba(10, 5, 32, 0.75)',
            backdropFilter: 'blur(8px)',
          }}
        >
          {/* Main Slide-Up Panel */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 22, stiffness: 150 }}
            style={{
              width: '100%',
              maxWidth: 600,
              background: COLORS.surface,
              borderTopLeftRadius: 30,
              borderTopRightRadius: 30,
              border: `2px solid ${COLORS.border}`,
              borderBottom: 'none',
              padding: '32px 24px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              boxShadow: '0 -20px 40px rgba(0, 0, 0, 0.5)',
              maxHeight: '85vh',
              overflowY: 'auto',
            }}
          >
            {/* Cosmo Character Display */}
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2, type: 'spring' }}
              style={{
                width: 100,
                height: 100,
                borderRadius: '50%',
                background: 'radial-gradient(circle, #8B5CF6 0%, #4C1D95 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 56,
                boxShadow: '0 0 24px rgba(139, 92, 246, 0.5)',
                marginBottom: 16,
                position: 'relative',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  inset: -6,
                  borderRadius: '50%',
                  border: '3px solid rgba(165, 180, 252, 0.4)',
                  background: 'rgba(165, 180, 252, 0.05)',
                }}
              />
              🐶
            </motion.div>

            {/* Concept Pill */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              style={{
                padding: '4px 16px',
                borderRadius: 20,
                background: 'rgba(168, 85, 247, 0.2)',
                border: '1px solid rgba(168, 85, 247, 0.4)',
                color: '#D8B4FE',
                fontSize: '0.85rem',
                fontWeight: 800,
                letterSpacing: 1.5,
                textTransform: 'uppercase',
                marginBottom: 12,
              }}
            >
              Concept Connection 🌟
            </motion.div>

            {/* Title */}
            <motion.h2
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              style={{
                fontFamily: 'Nunito, sans-serif',
                fontWeight: 900,
                fontSize: '1.8rem',
                color: '#EEF2FF',
                textAlign: 'center',
                marginBottom: 16,
                textShadow: '0 0 10px rgba(139, 92, 246, 0.3)',
              }}
            >
              {conceptData.title}
            </motion.h2>

            {/* Description Text */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              style={{
                fontFamily: 'Nunito, sans-serif',
                color: '#C7D2FE',
                textAlign: 'center',
                fontSize: '1.05rem',
                lineHeight: '1.6',
                marginBottom: 28,
                maxWidth: '90%',
              }}
            >
              {conceptData.description.split('\n').map((p, i) => (
                <p key={i} style={{ marginBottom: i < conceptData.description.split('\n').length - 1 ? 12 : 0 }}>
                  {p}
                </p>
              ))}
            </motion.div>

            {/* Dismiss Button */}
            <motion.button
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.6, type: 'spring' }}
              onClick={() => {
                if (audio) {
                  audio.playSfx('button');
                }
                onDismiss();
              }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              style={{
                padding: '14px 48px',
                borderRadius: 16,
                background: `linear-gradient(135deg, ${COLORS.g3} 0%, ${COLORS.g3dark} 100%)`,
                color: '#fff',
                fontFamily: 'Nunito, sans-serif',
                fontWeight: 900,
                fontSize: '1.15rem',
                border: 'none',
                cursor: 'pointer',
                boxShadow: '0 8px 20px rgba(99, 102, 241, 0.4)',
                minWidth: 200,
              }}
            >
              Got it! ✨
            </motion.button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
