import { motion } from 'motion/react';
import { COLORS } from '../constants/colors';

const COSMO_EMOJIS = {
  idle: '🐶',
  happy: '🚀',
  thinking: '🧠',
  sad: '😢',
};

/**
 * CosmoGuide — Renders Cosmo the Space Dog avatar and a speech bubble.
 *
 * Props:
 * @param {string} state - Cosmo's state: idle | happy | thinking | sad
 * @param {string} text - Message/instructions in the speech bubble
 * @param {boolean} bubbleOnRight - If true, speech bubble renders on the right of Cosmo
 * @param {number} avatarSize - Size of Cosmo's avatar image
 */
export default function CosmoGuide({
  state = 'idle',
  text = '',
  bubbleOnRight = true,
  avatarSize = 56,
}) {
  const emoji = COSMO_EMOJIS[state] || COSMO_EMOJIS.idle;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: bubbleOnRight ? 'row' : 'row-reverse',
        alignItems: 'center',
        gap: 12,
        width: '100%',
        padding: '8px 16px',
        background: 'rgba(26, 16, 64, 0.4)',
        border: `1px solid ${COLORS.border}`,
        borderRadius: 16,
      }}
    >
      {/* Cosmo Avatar Group */}
      <motion.div
        animate={{
          y: state === 'happy' ? [0, -6, 0] : 0,
          rotate: state === 'thinking' ? [0, -5, 5, 0] : 0,
        }}
        transition={{
          repeat: state === 'happy' ? Infinity : 0,
          duration: 0.8,
          ease: 'easeInOut',
        }}
        style={{
          width: avatarSize,
          height: avatarSize,
          borderRadius: '50%',
          background: 'radial-gradient(circle, #8B5CF6 0%, #4C1D95 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: avatarSize * 0.6,
          boxShadow: '0 0 16px rgba(139, 92, 246, 0.4)',
          position: 'relative',
          flexShrink: 0,
        }}
      >
        {/* Animated astronaut helmet bubble */}
        <div
          style={{
            position: 'absolute',
            inset: -4,
            borderRadius: '50%',
            border: '2px solid rgba(165, 180, 252, 0.4)',
            background: 'rgba(165, 180, 252, 0.05)',
            pointerEvents: 'none',
          }}
        />
        {emoji}
      </motion.div>

      {/* Speech Bubble */}
      <motion.div
        key={text}
        initial={{ opacity: 0, scale: 0.95, x: bubbleOnRight ? 10 : -10 }}
        animate={{ opacity: 1, scale: 1, x: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 20 }}
        style={{
          flexGrow: 1,
          padding: '10px 14px',
          background: COLORS.surface,
          border: '1px solid rgba(99, 102, 241, 0.3)',
          borderRadius: 12,
          position: 'relative',
          color: '#EEF2FF',
          fontFamily: 'Nunito, sans-serif',
          fontSize: '0.925rem',
          lineHeight: '1.4',
        }}
      >
        {/* Tail pointing to Cosmo */}
        <div
          style={{
            position: 'absolute',
            top: '50%',
            transform: 'translateY(-50%) rotate(45deg)',
            [bubbleOnRight ? 'left' : 'right']: -6,
            width: 12,
            height: 12,
            background: COLORS.surface,
            borderLeft: bubbleOnRight ? '1px solid rgba(99, 102, 241, 0.3)' : 'none',
            borderBottom: bubbleOnRight ? '1px solid rgba(99, 102, 241, 0.3)' : 'none',
            borderRight: bubbleOnRight ? 'none' : '1px solid rgba(99, 102, 241, 0.3)',
            borderTop: bubbleOnRight ? 'none' : '1px solid rgba(99, 102, 241, 0.3)',
          }}
        />
        {text}
      </motion.div>
    </div>
  );
}
