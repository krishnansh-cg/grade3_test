import { useMemo } from 'react';

// ─── Data generators (run once via useMemo) ───────────────────────────────────

function generateStars(count) {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    // Mix of tiny points (1px) and slightly larger (2px) — no 3px blobs
    size: Math.random() > 0.85 ? 2 : 1,
    // Low base opacity so stars feel distant
    opacity: 0.08 + Math.random() * 0.28,
    twinkle: Math.random() > 0.80, // ~24 stars twinkle
    delay: Math.random() * 5,
    duration: 2.5 + Math.random() * 3,
    // Slightly warm or cool white
    color: Math.random() > 0.7 ? '#C8DCFF' : '#FFFFFF',
  }));
}

function generateShootingStars(count) {
  // Each shooting star has a fixed starting position and a random delay/duration
  // so they fire at different times and never all appear at once.
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    // Spread across the top-left quadrant and upper portion
    startX: 5 + Math.random() * 55,   // % from left
    startY: 2 + Math.random() * 35,   // % from top
    // Angle variation ±15° around a diagonal SE direction
    angleDeg: 28 + (Math.random() - 0.5) * 30,
    // Trail length varies for depth perception
    length: 80 + Math.random() * 140,
    // Stagger heavily so they never all fire together
    delay: i * 1.8 + Math.random() * 6,
    // Duration of the streak across screen
    duration: 0.6 + Math.random() * 0.5,
    // Pause between repeats — long so they feel rare and special
    repeatDelay: 8 + Math.random() * 14,
    opacity: 0.55 + Math.random() * 0.3,
  }));
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function SpaceBackground() {
  const stars         = useMemo(() => generateStars(150), []);
  const shootingStars = useMemo(() => generateShootingStars(6), []);

  return (
    <>
      <style>{`
        @keyframes twinkle {
          0%, 100% { opacity: var(--star-base-opacity, 0.2); }
          50%       { opacity: 0.03; }
        }
        @keyframes shoot {
          0%   { transform: translateX(0) scaleX(1); opacity: 0; }
          8%   { opacity: var(--streak-opacity, 0.7); }
          85%  { opacity: var(--streak-opacity, 0.7); }
          100% { transform: translateX(var(--streak-dist, 300px)) scaleX(0.15); opacity: 0; }
        }
        @keyframes planet-bob {
          0%, 100% { transform: translateY(0px) scale(1); }
          50%       { transform: translateY(-10px) scale(1.01); }
        }
      `}</style>

      {/* Fixed full-viewport backdrop */}
      <div
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 0,
          pointerEvents: 'none',
          overflow: 'hidden',
          // Deep space: near-black at top → very dark blue at bottom
          background: 'linear-gradient(175deg, #020508 0%, #04080F 40%, #050D1A 75%, #060E1C 100%)',
        }}
        aria-hidden="true"
      >

        {/* ── Star field ───────────────────────────────────────────────────── */}
        {stars.map((star) => (
          <div
            key={star.id}
            style={{
              position: 'absolute',
              left: `${star.x}%`,
              top: `${star.y}%`,
              width: star.size,
              height: star.size,
              borderRadius: '50%',
              backgroundColor: star.color,
              opacity: star.opacity,
              ...(star.twinkle ? {
                '--star-base-opacity': star.opacity,
                animation: `twinkle ${star.duration}s ease-in-out ${star.delay}s infinite`,
              } : {}),
            }}
          />
        ))}

        {/* ── Shooting stars ───────────────────────────────────────────────── */}
        {shootingStars.map((s) => {
          // Total cycle = active streak + idle pause
          const totalCycle = s.duration + s.repeatDelay; // seconds
          // What % of the cycle is the active streak?
          const activePercent = (s.duration / totalCycle) * 100;
          // Build per-star keyframe name so cycles don't collide
          const kfName = `shoot_${s.id}`;

          return (
            <div key={s.id}>
              <style>{`
                @keyframes ${kfName} {
                  0%                        { transform: translateX(0); opacity: 0; }
                  2%                        { opacity: ${s.opacity}; }
                  ${activePercent * 0.85}%  { opacity: ${s.opacity}; }
                  ${activePercent}%         { transform: translateX(${s.length}px); opacity: 0; }
                  100%                      { transform: translateX(${s.length}px); opacity: 0; }
                }
              `}</style>
              <div
                style={{
                  position: 'absolute',
                  left: `${s.startX}%`,
                  top: `${s.startY}%`,
                  width: s.length,
                  height: 1.5,
                  borderRadius: 2,
                  background: 'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(180,210,255,0.85) 55%, rgba(255,255,255,1) 100%)',
                  transformOrigin: 'right center',
                  transform: `rotate(${s.angleDeg}deg)`,
                  opacity: 0,
                  animation: `${kfName} ${totalCycle}s linear ${s.delay}s infinite`,
                  willChange: 'transform, opacity',
                }}
              />
            </div>
          );
        })}

        {/* ── Planet A — large, upper-right ────────────────────────────────── */}
        {/* A gas-giant silhouette: very dark blue with faint atmospheric rim */}
        <div
          style={{
            position: 'absolute',
            top: -90,
            right: -100,
            width: 320,
            height: 320,
            borderRadius: '50%',
            // Deep blue-navy body, barely visible
            background: 'radial-gradient(circle at 38% 38%, #0B2545 0%, #071829 55%, transparent 75%)',
            opacity: 0.28,
            boxShadow: '0 0 60px 20px rgba(30, 80, 160, 0.06)',
            animation: 'planet-bob 18s ease-in-out infinite',
          }}
        />
        {/* Rim highlight on planet A */}
        <div
          style={{
            position: 'absolute',
            top: -90,
            right: -100,
            width: 320,
            height: 320,
            borderRadius: '50%',
            border: '1px solid rgba(56, 130, 246, 0.06)',
            opacity: 0.4,
            animation: 'planet-bob 18s ease-in-out infinite',
          }}
        />

        {/* ── Planet B — medium, lower-left ────────────────────────────────── */}
        <div
          style={{
            position: 'absolute',
            bottom: -50,
            left: -60,
            width: 180,
            height: 180,
            borderRadius: '50%',
            background: 'radial-gradient(circle at 45% 45%, #0A1F3A 0%, #061420 60%, transparent 80%)',
            opacity: 0.22,
            animation: 'planet-bob 24s ease-in-out 3s infinite',
          }}
        />

        {/* ── Planet C — small accent, mid-right ───────────────────────────── */}
        <div
          style={{
            position: 'absolute',
            top: '52%',
            right: 60,
            width: 52,
            height: 52,
            borderRadius: '50%',
            background: 'radial-gradient(circle at 40% 40%, #112240 0%, #0A1628 70%, transparent 90%)',
            opacity: 0.30,
            animation: 'planet-bob 14s ease-in-out 1.5s infinite',
          }}
        />

        {/* ── Distant nebula glow A — wide, centre-left ────────────────────── */}
        {/* Very faint blue-teal wash — no purple */}
        <div
          style={{
            position: 'absolute',
            top: '35%',
            left: '5%',
            width: 500,
            height: 150,
            borderRadius: '50%',
            background: 'radial-gradient(ellipse at center, rgba(30, 80, 180, 0.5) 0%, transparent 70%)',
            opacity: 0.035,
            filter: 'blur(40px)',
          }}
        />

        {/* ── Distant nebula glow B — upper-right accent ───────────────────── */}
        <div
          style={{
            position: 'absolute',
            top: '10%',
            right: '15%',
            width: 280,
            height: 100,
            borderRadius: '50%',
            background: 'radial-gradient(ellipse at center, rgba(14, 165, 233, 0.6) 0%, transparent 70%)',
            opacity: 0.025,
            filter: 'blur(35px)',
          }}
        />

        {/* ── Very subtle vignette to deepen corners ───────────────────────── */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(0,0,0,0.55) 100%)',
          }}
        />

      </div>
    </>
  );
}
