import { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { COLORS } from '../constants/colors';
import { useAudioContext } from './AudioManager';

const BADGES = {
  M1: { name: 'Command Cadet 🚀', desc: 'Mastered basic movement sequences!', color: COLORS.m1, icon: '🛰️' },
  M2: { name: 'Loop Voyager 🔁', desc: 'Mastered repetition and loops!', color: COLORS.m2, icon: '🌀' },
  M3: { name: 'Logic Explorer 🧠', desc: 'Mastered branching and conditions!', color: COLORS.m3, icon: '🚦' },
  M4: { name: 'Rescue Hero 🏆', desc: 'Integrated all coding skills to rescue planets!', color: COLORS.m4, icon: '🌌' },
};

/**
 * ModuleCompleteModal — Big full-screen celebration dialog for module completion.
 * Displays badge awards and plays module unlock sound.
 *
 * Props:
 * @param {boolean} isOpen - Visibility trigger
 * @param {string} moduleId - Completed module key: M1 | M2 | M3 | M4
 * @param {Function} onClose - Called when returning to module map
 */
export default function ModuleCompleteModal({ isOpen, moduleId = 'M1', onClose }) {
  const audio = useAudioContext();
  const badge = BADGES[moduleId] || BADGES.M1;

  useEffect(() => {
    if (isOpen && audio) {
      audio.playSfx('module_unlock');
    }
  }, [isOpen, audio]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 160,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'rgba(10, 5, 32, 0.85)',
            backdropFilter: 'blur(8px)',
          }}
        >
          <motion.div
            initial={{ scale: 0.8, opacity: 0, rotate: -5 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ type: 'spring', damping: 15, stiffness: 120 }}
            style={{
              width: '90%',
              maxWidth: 460,
              background: 'radial-gradient(circle, #1E1154 0%, #100835 100%)',
              borderRadius: 30,
              border: `3px solid ${badge.color}`,
              padding: '40px 24px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              boxShadow: `0 0 40px rgba(${moduleId === 'M1' ? '99,102,241' : moduleId === 'M2' ? '34,197,94' : moduleId === 'M3' ? '245,158,11' : '239,68,68'}, 0.45)`,
              textAlign: 'center',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            {/* Ambient Background Glow */}
            <div
              style={{
                position: 'absolute',
                top: '-20%',
                width: '60%',
                height: '40%',
                background: badge.color,
                opacity: 0.15,
                filter: 'blur(40px)',
                borderRadius: '50%',
                pointerEvents: 'none',
              }}
            />

            {/* Cosmo Celebration Avatar */}
            <motion.div
              animate={{ y: [0, -12, 0] }}
              transition={{ repeat: Infinity, duration: 1.2, ease: 'easeInOut' }}
              style={{
                width: 90,
                height: 90,
                borderRadius: '50%',
                background: 'radial-gradient(circle, #8B5CF6 0%, #4C1D95 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 52,
                boxShadow: '0 0 20px rgba(139, 92, 246, 0.4)',
                marginBottom: 20,
                position: 'relative',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  inset: -5,
                  borderRadius: '50%',
                  border: '2px dashed rgba(165, 180, 252, 0.5)',
                  animation: 'spin 20s linear infinite',
                }}
              />
              🐶
            </motion.div>

            <h3
              style={{
                fontFamily: 'Nunito, sans-serif',
                fontWeight: 600,
                fontSize: '0.9rem',
                color: badge.color,
                textTransform: 'uppercase',
                letterSpacing: 2,
                marginBottom: 6,
              }}
            >
              Module Completed!
            </h3>

            <h2
              style={{
                fontFamily: 'Nunito, sans-serif',
                fontWeight: 900,
                fontSize: '1.9rem',
                color: '#EEF2FF',
                marginBottom: 24,
              }}
            >
              Sector Cleared!
            </h2>

            {/* Badge Award Visual */}
            <motion.div
              initial={{ scale: 0.4, rotate: -45 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.3, type: 'spring', damping: 10 }}
              style={{
                width: 140,
                height: 140,
                borderRadius: 24,
                background: 'rgba(26, 16, 64, 0.6)',
                border: `3px solid ${badge.color}`,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: 'inset 0 0 20px rgba(255,255,255,0.05)',
                marginBottom: 24,
              }}
            >
              <span style={{ fontSize: 56, marginBottom: 4 }}>{badge.icon}</span>
              <span
                style={{
                  fontFamily: 'Nunito, sans-serif',
                  fontWeight: 900,
                  fontSize: '0.8rem',
                  color: '#fff',
                  textAlign: 'center',
                  padding: '0 8px',
                  lineHeight: '1.2',
                }}
              >
                {badge.name}
              </span>
            </motion.div>

            <p
              style={{
                fontFamily: 'Nunito, sans-serif',
                color: '#C7D2FE',
                fontSize: '1.05rem',
                lineHeight: '1.4',
                marginBottom: 32,
                maxWidth: '90%',
              }}
            >
              {badge.desc}
            </p>

            {/* Return to Map Button */}
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => {
                if (audio) audio.playSfx('button');
                onClose();
              }}
              style={{
                width: '100%',
                padding: '14px',
                borderRadius: 16,
                background: badge.color,
                color: '#fff',
                fontFamily: 'Nunito, sans-serif',
                fontWeight: 900,
                fontSize: '1.1rem',
                border: 'none',
                cursor: 'pointer',
                boxShadow: `0 8px 20px rgba(${moduleId === 'M1' ? '99,102,241' : moduleId === 'M2' ? '34,197,94' : moduleId === 'M3' ? '245,158,11' : '239,68,68'}, 0.4)`,
              }}
            >
              Go to Module Map 🗺️
            </motion.button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
