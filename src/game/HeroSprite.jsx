import { motion } from 'motion/react';

/**
 * HeroSprite — Renders the hero astronaut at the correct grid position.
 *
 * Uses Framer Motion for smooth position transitions.
 * Since actual sprite files are placeholders, renders an emoji-based
 * hero with state-dependent appearance.
 *
 * Props:
 * @param {number} row - Grid row (1-indexed)
 * @param {number} col - Grid column (1-indexed)
 * @param {number} cellSize - Size of each grid cell in pixels
 * @param {number} gap - Grid gap in pixels
 * @param {string} state - Hero state: idle|walk_up|walk_down|walk_left|walk_right|celebrate|fail|thinking
 */

const HERO_STATES = {
  idle:       { emoji: '👨‍🚀', scale: 1.0 },
  walk_up:    { emoji: '👨‍🚀', scale: 1.05 },
  walk_down:  { emoji: '👨‍🚀', scale: 1.05 },
  walk_left:  { emoji: '👨‍🚀', scale: 1.05 },
  walk_right: { emoji: '👨‍🚀', scale: 1.05 },
  celebrate:  { emoji: '🎉', scale: 1.2 },
  fail:       { emoji: '😞', scale: 0.9 },
  thinking:   { emoji: '🤔', scale: 1.0 },
};

export default function HeroSprite({ row, col, cellSize, gap = 2, state = 'idle', speechText = '' }) {
  const heroConfig = HERO_STATES[state] || HERO_STATES.idle;
  
  // Calculate pixel position on the grid
  // Grid has 12px padding; each cell is (cellSize + gap) wide/tall.
  // Since the hero is absolutely positioned inside the grid div, we add the padding offset.
  const GRID_PADDING = 12;
  const x = GRID_PADDING + (col - 1) * (cellSize + gap);
  const y = GRID_PADDING + (row - 1) * (cellSize + gap);

  return (
    <motion.div
      animate={{
        x,
        y,
        scale: heroConfig.scale,
      }}
      transition={{
        x: { type: 'spring', stiffness: 200, damping: 25, duration: 0.35 },
        y: { type: 'spring', stiffness: 200, damping: 25, duration: 0.35 },
        scale: { duration: 0.2 },
      }}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: cellSize,
        height: cellSize,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: cellSize * 0.55,
        zIndex: 10,
        pointerEvents: 'none',
        filter: 'drop-shadow(0 0 8px rgba(99, 102, 241, 0.5))',
      }}
    >
      {/* Speech bubble exclamation */}
      {speechText && (
        <div
          style={{
            position: 'absolute',
            bottom: '110%',
            left: '50%',
            transform: 'translateX(-50%)',
            background: '#FFFFFF',
            color: '#1E1B4B',
            padding: '4px 10px',
            borderRadius: '10px',
            fontSize: '0.75rem',
            fontWeight: 900,
            whiteSpace: 'nowrap',
            boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
            border: '2px solid #6366F1',
            zIndex: 100,
          }}
        >
          {speechText}
          {/* Small tail pointing down */}
          <div
            style={{
              position: 'absolute',
              bottom: -6,
              left: '50%',
              transform: 'translateX(-50%)',
              width: 0,
              height: 0,
              borderLeft: '5px solid transparent',
              borderRight: '5px solid transparent',
              borderTop: '6px solid #6366F1',
            }}
          />
        </div>
      )}
      <motion.span
        key={state}
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.2 }}
      >
        {heroConfig.emoji}
      </motion.span>

      {/* Subtle glow ring behind hero */}
      <div
        style={{
          position: 'absolute',
          width: cellSize * 0.8,
          height: cellSize * 0.8,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(99,102,241,0.25) 0%, transparent 70%)',
          zIndex: -1,
        }}
      />
    </motion.div>
  );
}
