import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { COLORS, MODULE_COLORS } from '../constants/colors';
import { useAudioContext } from '../components/AudioManager';
import { MuteToggle } from '../components/AudioManager';
import StarRating from '../components/StarRating';
import { ChevronDown, ChevronUp, Lock, Play, CheckCircle } from 'lucide-react';

/**
 * ModuleMap — List of modules and expandable activity tracks.
 * Handles lock state validation and triggers play modes.
 *
 * Props:
 * @param {Object} progress - Progress state object (from useProgress)
 * @param {Array} modules - All module definitions containing activities
 * @param {Function} onSelectActivity - Callback to launch an activity
 * @param {Function} onBack - Go back to Grade Select
 * @param {Function} isActivityUnlocked - Unlocking function (from useProgress)
 * @param {Function} isModuleUnlocked - Unlocking function (from useProgress)
 */
export default function ModuleMap({
  progress,
  modules = [],
  onSelectActivity,
  onBack,
  isActivityUnlocked,
  isModuleUnlocked,
}) {
  const audio = useAudioContext();
  const [expandedModule, setExpandedModule] = useState(0); // Index of expanded module

  const handleModuleClick = (idx) => {
    const isUnlocked = isModuleUnlocked(idx);
    if (!isUnlocked) {
      if (audio) audio.playSfx('wrong');
      return;
    }
    if (audio) audio.playSfx('button');
    setExpandedModule(prev => (prev === idx ? null : idx));
  };

  const handleActivityClick = (act, moduleIdx) => {
    const allActivities = modules.flatMap(m => m.activities);
    if (!isActivityUnlocked(act.id, allActivities)) {
      if (audio) audio.playSfx('wrong');
      return;
    }
    if (audio) {
      audio.playSfx('button');
      // Set background music context for module
      const musicKey = modules[moduleIdx].musicKey;
      audio.playMusic(musicKey);
    }
    onSelectActivity(act.id);
  };

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        padding: '16px 20px',
        overflowY: 'auto',
        position: 'relative',
        zIndex: 10,
      }}
    >
      {/* ── HEADER STRIP ── */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'rgba(26, 16, 64, 0.6)',
          border: `1px solid ${COLORS.border}`,
          borderRadius: 20,
          padding: '12px 20px',
          marginBottom: 24,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button
            onClick={onBack}
            style={{
              padding: '6px 14px',
              borderRadius: 10,
              background: COLORS.surface2,
              border: `1px solid ${COLORS.border}`,
              color: '#A5B4FC',
              cursor: 'pointer',
              fontWeight: 700,
              fontSize: '0.9rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              minWidth: 48,
              minHeight: 36,
            }}
          >
            ↩ Grades
          </button>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <h2
              style={{
                fontFamily: 'Nunito, sans-serif',
                fontWeight: 900,
                fontSize: '1.25rem',
                color: '#EEF2FF',
                lineHeight: '1.2',
              }}
            >
              Grade 3: Planet Rescue
            </h2>
            <span style={{ fontSize: '0.8rem', color: '#A5B4FC', fontWeight: 600 }}>
              Space Adventure Coding Map
            </span>
          </div>
        </div>

        {/* Cosmo & XP bar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 2 }}>
            <span
              style={{
                fontFamily: 'Nunito, sans-serif',
                fontWeight: 800,
                fontSize: '0.95rem',
                color: '#FBBF24',
              }}
            >
              ✨ {progress?.xp ?? 0} XP
            </span>
            {/* Cosmo head visual */}
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                background: COLORS.g3,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 16,
              }}
            >
              🐶
            </div>
          </div>
          <MuteToggle />
        </div>
      </div>

      {/* ── MODULE CARDS LIST ── */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
          width: '100%',
          maxWidth: 720,
          margin: '0 auto 40px',
        }}
      >
        {modules.map((module, mIdx) => {
          const isModuleOpen = expandedModule === mIdx;
          const isUnlocked = isModuleUnlocked(mIdx);
          const color = MODULE_COLORS[module.id] || COLORS.g3;

          // Calculate module stats
          const activeProgress = progress.activities;
          const completedCount = module.activities.filter(a => activeProgress[a.id]?.completed).length;
          const totalCount = module.activities.length;
          const percent = Math.round((completedCount / totalCount) * 100);

          return (
            <div
              key={module.id}
              style={{
                background: isUnlocked ? COLORS.surface : 'rgba(26, 16, 64, 0.35)',
                border: `2px solid ${
                  isUnlocked ? (isModuleOpen ? color : COLORS.border) : 'rgba(99,102,241,0.05)'
                }`,
                borderRadius: 20,
                overflow: 'hidden',
                transition: 'all 0.3s',
                opacity: isUnlocked ? 1 : 0.5,
              }}
            >
              {/* Module Header Card */}
              <div
                onClick={() => handleModuleClick(mIdx)}
                style={{
                  padding: '16px 20px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  cursor: isUnlocked ? 'pointer' : 'not-allowed',
                  userSelect: 'none',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexGrow: 1 }}>
                  {/* Module ID accent circle */}
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 12,
                      background: isUnlocked ? color : COLORS.surface2,
                      color: '#fff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '1rem',
                      fontWeight: 900,
                      flexShrink: 0,
                    }}
                  >
                    {isUnlocked ? (mIdx + 1) : <Lock size={16} color="#94A3B8" />}
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <h3
                      style={{
                        fontFamily: 'Nunito, sans-serif',
                        fontWeight: 900,
                        fontSize: '1.15rem',
                        color: isUnlocked ? '#EEF2FF' : '#94A3B8',
                        lineHeight: '1.2',
                      }}
                    >
                      {module.name}
                    </h3>
                    <span
                      style={{
                        fontSize: '0.8rem',
                        color: isUnlocked ? '#A5B4FC' : '#64748B',
                        fontWeight: 600,
                      }}
                    >
                      {module.subtitle}
                    </span>
                  </div>
                </div>

                {/* Progress Mini Meter & Collapse Icon */}
                {isUnlocked && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 2 }}>
                      <span style={{ fontSize: '0.75rem', color: '#A5B4FC', fontWeight: 700 }}>
                        {completedCount}/{totalCount} Completed
                      </span>
                      <div
                        style={{
                          width: 80,
                          height: 6,
                          background: COLORS.surface2,
                          borderRadius: 3,
                          overflow: 'hidden',
                        }}
                      >
                        <div
                          style={{
                            width: `${percent}%`,
                            height: '100%',
                            background: color,
                            borderRadius: 3,
                            transition: 'width 0.4s',
                          }}
                        />
                      </div>
                    </div>
                    {isModuleOpen ? (
                      <ChevronUp size={20} color="#A5B4FC" />
                    ) : (
                      <ChevronDown size={20} color="#A5B4FC" />
                    )}
                  </div>
                )}
              </div>

              {/* Collapsible Activities Panel */}
              <AnimatePresence>
                {isModuleOpen && isUnlocked && (
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: 'auto' }}
                    exit={{ height: 0 }}
                    style={{ overflow: 'hidden' }}
                  >
                    <div
                      style={{
                        background: 'rgba(10, 5, 32, 0.4)',
                        padding: '8px 12px 16px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 8,
                        borderTop: `1px solid ${COLORS.border}`,
                      }}
                    >
                      {module.activities.map((act) => {
                        const allActivities = modules.flatMap(m => m.activities);
                        const isUnlockedAct = isActivityUnlocked(act.id, allActivities);
                        const actProg = progress.activities[act.id] || {};
                        const starsEarned = actProg.bestStars || 0;

                        return (
                          <motion.button
                            key={act.id}
                            onClick={() => handleActivityClick(act, mIdx)}
                            whileHover={isUnlockedAct ? { x: 4, background: 'rgba(99,102,241,0.1)' } : {}}
                            style={{
                              width: '100%',
                              padding: '12px 16px',
                              borderRadius: 14,
                              background: actProg.completed
                                ? 'rgba(34, 197, 94, 0.05)'
                                : 'transparent',
                              border: `1px solid ${
                                isUnlockedAct
                                  ? actProg.completed
                                    ? 'rgba(34, 197, 94, 0.2)'
                                    : 'rgba(99, 102, 241, 0.15)'
                                  : 'rgba(99, 102, 241, 0.02)'
                              }`,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              cursor: isUnlockedAct ? 'pointer' : 'not-allowed',
                              opacity: isUnlockedAct ? 1 : 0.4,
                              minHeight: 52,
                            }}
                          >
                            {/* Left: Play Icon / Lock Icon & Title */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                              <div
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  width: 28,
                                  height: 28,
                                  borderRadius: '50%',
                                  background: actProg.completed
                                    ? 'rgba(34, 197, 94, 0.15)'
                                    : isUnlockedAct
                                      ? 'rgba(99, 102, 241, 0.15)'
                                      : 'rgba(99, 102, 241, 0.05)',
                                  color: actProg.completed
                                    ? '#4ADE80'
                                    : isUnlockedAct
                                      ? COLORS.g3
                                      : '#64748B',
                                }}
                              >
                                {actProg.completed ? (
                                  <CheckCircle size={16} />
                                ) : isUnlockedAct ? (
                                  <Play size={14} fill={COLORS.g3} />
                                ) : (
                                  <Lock size={12} />
                                )}
                              </div>
                              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                                <span
                                  style={{
                                    fontFamily: 'Nunito, sans-serif',
                                    fontWeight: 700,
                                    fontSize: '0.925rem',
                                    color: isUnlockedAct ? '#EEF2FF' : '#64748B',
                                  }}
                                >
                                  A{act.num < 10 ? `0${act.num}` : act.num}: {act.name}
                                </span>
                                <span style={{ fontSize: '0.725rem', color: '#64748B', fontWeight: 600 }}>
                                  Bloom Level: {act.bloom}
                                </span>
                              </div>
                            </div>

                            {/* Right: Star Ratings */}
                            {isUnlockedAct && (
                              <div>
                                <StarRating rating={starsEarned} size={20} />
                              </div>
                            )}
                          </motion.button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
}
