import { useState, useEffect } from 'react';
import { motion, animate } from 'motion/react';
import { COLORS } from '../constants/colors';

const PATHS_DATA = [
  {
    id: 'A',
    name: 'Path A',
    emoji: '🐉',
    label: 'Space Dragon',
    color: '#EF4444',
    desc: 'Dragon',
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
    d: 'M 90,0 C 90,50 70,50 70,100',
    endIndex: 3 // Monster
  }
];

const DESTINATIONS = [
  { id: 'dragon', emoji: '🐉', desc: 'Dragon', color: '#EF4444', label: 'Space Dragon' },
  { id: 'rock', emoji: '🪨', desc: 'Rock', color: '#94A3B8', label: 'Space Rock' },
  { id: 'star', emoji: '⭐', desc: 'Star', color: '#FBBF24', label: 'Star Portal' },
  { id: 'monster', emoji: '👾', desc: 'Monster', color: '#A855F7', label: 'Space Monster' },
  { id: 'asteroid', emoji: '☄️', desc: 'Asteroid', color: '#EC4899', label: 'Asteroid' }
];

function getBezierPoint(pathId, t) {
  const curves = {
    A: { x0: 10, y0: 0, cx1: 10, cy1: 50, cx2: 30, cy2: 50, x3: 30, y3: 100 },
    B: { x0: 30, y0: 0, cx1: 30, cy1: 50, cx2: 10, cy2: 50, x3: 10, y3: 100 },
    C: { x0: 50, y0: 0, cx1: 50, cy1: 50, cx2: 90, cy2: 50, x3: 90, y3: 100 },
    D: { x0: 70, y0: 0, cx1: 70, cy1: 50, cx2: 50, cy2: 50, x3: 50, y3: 100 },
    E: { x0: 90, y0: 0, cx1: 90, cy1: 50, cx2: 70, cy2: 50, x3: 70, y3: 100 },
  };
  const curve = curves[pathId];
  if (!curve) return { x: 50, y: 0 };
  const { x0, y0, cx1, cy1, cx2, cy2, x3, y3 } = curve;

  const mt = 1 - t;
  const x = mt * mt * mt * x0 + 3 * mt * mt * t * cx1 + 3 * mt * t * t * cx2 + t * t * t * x3;
  const y = mt * mt * mt * y0 + 3 * mt * mt * t * cy1 + 3 * mt * t * t * cy2 + t * t * t * y3;
  return { x, y };
}

export default function ConditionalPathVisualizer({ animatingPath }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (animatingPath) {
      setProgress(0);
      const controls = animate(0, 1, {
        duration: 1.8,
        ease: 'easeInOut',
        onUpdate: (val) => setProgress(val),
      });
      return () => controls.stop();
    } else {
      setProgress(0);
    }
  }, [animatingPath]);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        position: 'relative',
        overflow: 'hidden',
        height: '100%',
        width: '100%',
        padding: '20px 16px',
        boxSizing: 'border-box',
      }}
    >
      <style>{`
        @keyframes strokePulse {
          to {
            stroke-dashoffset: -20;
          }
        }
      `}</style>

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
        {!animatingPath ? (
          <span style={{ fontSize: '2.3rem', filter: 'drop-shadow(0 0 10px rgba(99,102,241,0.6))' }}>🧑‍🚀</span>
        ) : (
          <div style={{ height: '2.3rem' }} />
        )}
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
          const isHighlighted = animatingPath === path.id;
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
            padding: '0 40px',
            boxSizing: 'border-box',
            overflow: 'visible',
          }}
        >
          {PATHS_DATA.map((path) => {
            const isHighlighted = animatingPath === path.id;
            return (
              <g key={path.id}>
                <path
                  d={path.d}
                  fill="none"
                  stroke={isHighlighted ? 'rgba(59, 32, 144, 0.4)' : 'rgba(59, 32, 144, 0.18)'}
                  strokeWidth={isHighlighted ? 6 : 3}
                  strokeLinecap="round"
                  style={{ transition: 'stroke-width 0.3s, stroke 0.3s' }}
                />
                <path
                  d={path.d}
                  fill="none"
                  stroke={isHighlighted ? path.color : 'rgba(99, 102, 241, 0.25)'}
                  strokeWidth={isHighlighted ? 3.5 : 1.5}
                  strokeLinecap="round"
                  style={{ transition: 'stroke-width 0.3s, stroke 0.3s' }}
                />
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

        {/* Animating Astronaut */}
        {animatingPath && (() => {
          const pt = getBezierPoint(animatingPath, progress);
          return (
            <div
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                width: '100%',
                height: '100%',
                padding: '0 40px',
                boxSizing: 'border-box',
                zIndex: 5,
                pointerEvents: 'none',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  left: `${pt.x}%`,
                  top: `${pt.y}%`,
                  transform: 'translate(-50%, -50%)',
                  fontSize: '2.3rem',
                  filter: 'drop-shadow(0 0 8px rgba(99, 102, 241, 0.6))',
                }}
              >
                🧑‍🚀
              </div>
            </div>
          );
        })()}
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
          const matchingPath = PATHS_DATA.find(p => p.endIndex === idx);
          const isHighlighted = matchingPath && animatingPath === matchingPath.id;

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
  );
}
