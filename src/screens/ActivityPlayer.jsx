import { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'motion/react';
import { COLORS } from '../constants/colors';
import { useAudioContext } from '../components/AudioManager';
import useHints from '../hooks/useHints';
import BlocklyWorkspace from '../components/BlocklyWorkspace';
import GameGrid from '../game/GameGrid';
import GameEngine from '../game/GameEngine';
import StepRunner from '../game/StepRunner';
import PatternCards from '../game/PatternCards';
import ConditionalQuiz from '../components/ConditionalQuiz';
import ConditionalPathVisualizer from '../components/ConditionalPathVisualizer';
import CosmoGuide from '../components/CosmoGuide';
import CompletionModal from '../components/CompletionModal';
import ModuleCompleteModal from '../components/ModuleCompleteModal';
import ConceptPopup from '../components/ConceptPopup';
import HintOverlay from '../components/HintOverlay';
import { getWorkspaceConfig } from '../blockly/workspaceConfigs';
import { javascriptGenerator } from 'blockly/javascript';
import { ChevronLeft, Play, RotateCcw, Lightbulb } from 'lucide-react';

const DEFAULT_XML = '<xml xmlns="https://developers.google.com/blockly/xml"></xml>';

/**
 * ActivityPlayer — Main split-pane player where the student plays a single activity.
 *
 * Key design decisions:
 * - BlocklyWorkspace receives key={activity.id} so it fully remounts on activity change.
 *   This guarantees the correct toolbox / readOnly mode / initialXml is applied.
 * - The workspaceRef is populated via onWorkspaceReady callback.
 * - generatedCode is stored in a ref (not state) to avoid stale-closure issues
 *   inside handleRunCode, which reads it at call-time.
 * - observe / predict modes bypass the "blockCount > 0" gate for RUN PROGRAM.
 */
export default function ActivityPlayer({
  activity,
  onBackToMap,
  onActivityComplete,
  isLastInModule,
  conceptData,
}) {
  const audio = useAudioContext();

  // ── BLOCKLY STATE ──
  // workspaceRef holds the live Blockly.Workspace object (set via onWorkspaceReady)
  const workspaceRef = useRef(null);
  // generatedCode as a ref so handleRunCode always reads fresh value
  const generatedCodeRef = useRef('');
  const [blockCount, setBlockCount] = useState(0);

  const onWorkspaceReady = useCallback((ws) => {
    workspaceRef.current = ws;
    // Read initial code from the pre-loaded XML
    try {
      const code = javascriptGenerator.workspaceToCode(ws);
      generatedCodeRef.current = code;
      setBlockCount(ws.getAllBlocks(false).length);
    } catch (_) {}
  }, []);

  const onWorkspaceChange = useCallback((ws) => {
    workspaceRef.current = ws;
    setBlockCount(ws.getAllBlocks(false).length);
  }, []);

  const onCodeGenerate = useCallback((code) => {
    generatedCodeRef.current = code;
  }, []);

  // ── HINT HOOK ──
  const {
    wrongAttempts,
    activeHint,
    hintsUsed,
    maxStars,
    recordWrong,
    dismissHint,
    reset: resetHints,
    triggerHint,
  } = useHints(activity.hints || []);

  // ── GAME STATE ──
  const [gameState, setGameState] = useState(() => ({
    hero: activity.config?.startPos || { row: 1, col: 1 },
    inventory: new Set(),
    score: 0,
    status: 'idle',
    moveHistory: [],
    selectedPath: null,
    animatingPath: null,
    speechText: null,
    cells: activity.config?.cells || [],
  }));
  const [heroState, setHeroState] = useState('idle');

  // Prediction (L2 mode)
  const [predictionSelected, setPredictionSelected] = useState(null);
  const [predictionFeedback, setPredictionFeedback] = useState(null);

  // Modals
  const [showCompletion, setShowCompletion] = useState(false);
  const [showConcept, setShowConcept] = useState(false);
  const [showModuleComplete, setShowModuleComplete] = useState(false);

  // Engine & runner refs
  const gameEngineRef = useRef(null);
  const runnerRef = useRef(null);
  // Track running state separately to avoid stale closures
  const isRunningRef = useRef(false);

  // ── SUCCESS HANDLER ──
  // Uses a ref so the game engine subscribe callback always sees fresh version
  const handleSuccessRef = useRef(null);
  const completionShownRef = useRef(false); // prevents double-trigger
  useEffect(() => {
    handleSuccessRef.current = () => {
      if (completionShownRef.current) return;
      completionShownRef.current = true;
      isRunningRef.current = true;
      setTimeout(() => {
        if (activity.conceptConnection) {
          setShowConcept(true);
        } else {
          setShowCompletion(true);
        }
      }, 900);
    };
  });

  // ── INIT GAME ENGINE ──
  const initEngine = useCallback(() => {
    if (activity.type === 'Pattern') return;

    // Dispose old engine
    if (gameEngineRef.current) {
      gameEngineRef.current.listeners = [];
    }

    const engine = new GameEngine(activity.config || {});
    gameEngineRef.current = engine;
    isRunningRef.current = false;

    engine.highlightBlock = (blockId) => {
      const ws = workspaceRef.current;
      if (ws && blockId) {
        try { ws.highlightBlock(blockId); } catch (_) {}
      }
    };

    const unsub = engine.subscribe((event, state) => {
      setGameState({
        hero: { ...state.hero },
        inventory: new Set(state.inventory),
        score: state.score,
        status: state.status,
        moveHistory: [...state.moveHistory],
        selectedPath: state.selectedPath,
        animatingPath: state.animatingPath,
        speechText: state.speechText,
        cells: state.cells,
      });

      if (event.type === 'moved') {
        setHeroState(`walk_${event.direction}`);
        audio?.playSfx('hero_step');   // per-move tick sound
        setTimeout(() => setHeroState('idle'), 350);
      } else if (event.type === 'itemCollected') {
        audio?.playSfx('correct');
      } else if (event.type === 'doorOpened') {
        audio?.playSfx('correct');
      } else if (event.type === 'blocked' || event.type === 'outOfBounds' || event.type === 'doorLocked') {
        setHeroState('fail');
        audio?.playSfx('wrong');
        setTimeout(() => setHeroState('idle'), 600);
      } else if (event.type === 'won') {
        setHeroState('celebrate');
        audio?.playSfx('hero_celebrate');
        handleSuccessRef.current?.();
      } else if (event.type === 'reset') {
        setHeroState('idle');
        try { workspaceRef.current?.highlightBlock(null); } catch (_) {}
      }
    });

    return unsub;
  }, [activity, audio]);

  // ── RESET ACTIVITY ──
  const resetActivity = useCallback(() => {
    runnerRef.current?.cancel();
    runnerRef.current = null;
    isRunningRef.current = false;
    completionShownRef.current = false; // reset completion guard
    initEngine();
    resetHints();
    setGameState({
      hero: activity.config?.startPos || { row: 1, col: 1 },
      inventory: new Set(),
      score: 0,
      status: 'idle',
      moveHistory: [],
    });
    setPredictionSelected(null);
    setPredictionFeedback(null);
    setShowCompletion(false);
    setShowConcept(false);
    setShowModuleComplete(false);
    setHeroState('idle');
    setBlockCount(0);
  }, [activity, initEngine, resetHints]);

  // Initialize on mount (remounts automatically when activity.id changes via key)
  useEffect(() => {
    const unsub = initEngine();
    return () => {
      unsub?.();
      runnerRef.current?.cancel();
    };
  }, [initEngine]);

  // ── RUN CODE ──
  const handleRunCode = useCallback(async () => {
    const currentStatus = gameEngineRef.current?.status;
    if (currentStatus === 'running') return;
    if (!gameEngineRef.current) return;

    const mode = activity.blockly?.mode;

    // Always generate code synchronously from the live workspace if available
    // to guarantee we have the absolute latest state (e.g. after programmatically snapping blocks).
    let code = '';
    if (workspaceRef.current) {
      try {
        code = javascriptGenerator.workspaceToCode(workspaceRef.current);
        generatedCodeRef.current = code;
      } catch (genErr) {
        console.warn('[ActivityPlayer] code generation failed:', genErr);
      }
    }

    // Fall back to ref if workspace wasn't available
    if (!code.trim()) {
      code = generatedCodeRef.current || '';
    }

    if (!code.trim()) {
      console.warn('[ActivityPlayer] No code to run — workspace may be empty');
      return;
    }

    audio?.playSfx('activity_start');

    const runner = new StepRunner(gameEngineRef.current, {
      stepDelay: mode === 'observe' ? 600 : 450,
      onComplete: (finalState) => {
        if (finalState.status !== 'won') {
          audio?.playSfx('hero_fail');
          recordWrong();
          // Reset to idle so RUN is available again
          if (gameEngineRef.current) {
            gameEngineRef.current.status = 'idle';
            gameEngineRef.current._notify({ type: 'statusReset' });
          }
        }
        runnerRef.current = null;
      },
    });
    runnerRef.current = runner;

    try {
      await runner.run(code);
    } catch (err) {
      console.error('[ActivityPlayer] runner error:', err);
      if (gameEngineRef.current) gameEngineRef.current.status = 'idle';
    }
  }, [activity, audio, recordWrong]);

  // ── RESET CODE ──
  const handleResetCode = useCallback(() => {
    runnerRef.current?.cancel();
    runnerRef.current = null;
    if (gameEngineRef.current) {
      gameEngineRef.current.reset();
    }
    isRunningRef.current = false;
    setHeroState('idle');
  }, []);

  // ── PREDICTION (L2) ──
  const handleSelectPrediction = (index) => {
    if (predictionFeedback) return;
    setPredictionSelected(index);
  };

  const handleVerifyPrediction = () => {
    if (predictionSelected === null) return;
    const isCorrect = predictionSelected === activity.predictionQuestion?.correctIndex;
    if (isCorrect) {
      setPredictionFeedback('correct');
      audio?.playSfx('correct');

      // Dynamically snap the correct number block into the empty loop TIMES input if it exists
      if (workspaceRef.current) {
        const ws = workspaceRef.current;
        try {
          const repeatBlocks = ws.getBlocksByType('controls_repeat_ext');
          if (repeatBlocks.length > 0) {
            const repeatBlock = repeatBlocks[0];
            const timesInput = repeatBlock.getInput('TIMES');
            if (timesInput && !timesInput.connection.targetBlock()) {
              const chosenOptionText = activity.predictionQuestion?.options[predictionSelected] || '';
              const match = chosenOptionText.match(/\d+/);
              const correctNum = match ? parseInt(match[0], 10) : 4;

              const numBlock = ws.newBlock('math_number');
              numBlock.setFieldValue(String(correctNum), 'NUM');
              numBlock.initSvg();
              timesInput.connection.connect(numBlock.outputConnection);
              repeatBlock.render();
            }
          }
        } catch (blockErr) {
          console.warn('[ActivityPlayer] Failed to plug correct number block:', blockErr);
        }
      }

      handleRunCode();
    } else {
      setPredictionFeedback('wrong');
      audio?.playSfx('wrong');
      recordWrong();
      setTimeout(() => {
        setPredictionFeedback(null);
        setPredictionSelected(null);
      }, 1500);
    }
  };

  // ── COMPLETION FLOW ──
  const handleConceptDismiss = () => {
    setShowConcept(false);
    audio?.duckMusic(false);
    if (isLastInModule) {
      setShowModuleComplete(true);
    } else {
      setShowCompletion(true);
    }
  };

  const handleNextActivity = () => {
    onActivityComplete(activity.id, maxStars, hintsUsed);
    setShowCompletion(false);
  };

  const handleModuleMapReturn = () => {
    onActivityComplete(activity.id, maxStars, hintsUsed);
    setShowModuleComplete(false);
    onBackToMap();
  };

  // ── MANUAL HINT ──
  const handleManualHint = () => {
    audio?.playSfx('hint');
    triggerHint();
  };

  // ── WORKSPACE CONFIG (memoized per activity) ──
  const workspaceConfig = getWorkspaceConfig(
    activity.blockly?.mode || 'build',
    activity.blockly?.availableBlocks || [],
    { maxBlocks: activity.blockly?.maxBlocks }
  );

  const mode = activity.blockly?.mode;
  const isObserve = mode === 'observe';
  const isPredict = mode === 'predict';

  // Determine if RUN button should be enabled
  // observe: always enabled (pre-loaded program)
  // predict: gated by prediction verification, not run button
  // build/debug/create: need at least 1 block
  const canRun = isObserve
    ? (gameState.status !== 'running')
    : (gameState.status !== 'running' && blockCount > 0);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        width: '100%',
        height: '100%',
        position: 'relative',
        zIndex: 10,
      }}
    >
      {/* ── TOP CONTROL BAR ── */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'rgba(26, 16, 64, 0.85)',
          borderBottom: `2px solid ${COLORS.border}`,
          padding: '10px 16px',
          flexShrink: 0,
        }}
      >
        <button
          onClick={onBackToMap}
          style={{
            padding: '6px 14px',
            borderRadius: 10,
            background: COLORS.surface2,
            border: `1px solid ${COLORS.border}`,
            color: '#A5B4FC',
            cursor: 'pointer',
            fontWeight: 700,
            fontSize: '0.85rem',
            display: 'flex',
            alignItems: 'center',
            gap: 4,
            minWidth: 48,
            minHeight: 36,
          }}
        >
          <ChevronLeft size={16} /> Map
        </button>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <h2
            style={{
              fontFamily: 'Nunito, sans-serif',
              fontWeight: 900,
              fontSize: '1.1rem',
              color: '#EEF2FF',
            }}
          >
            A{activity.num < 10 ? `0${activity.num}` : activity.num}: {activity.name}
          </h2>
          <span
            style={{
              fontSize: '0.7rem',
              color: '#A5B4FC',
              fontWeight: 800,
              textTransform: 'uppercase',
              letterSpacing: 1,
            }}
          >
            {activity.bloom} · {mode?.toUpperCase()} MODE
          </span>
        </div>

        <span
          style={{
            fontSize: '0.85rem',
            color: '#FBBF24',
            fontWeight: 800,
            background: 'rgba(251,191,36,0.12)',
            border: '1px solid rgba(251,191,36,0.3)',
            padding: '4px 12px',
            borderRadius: 12,
          }}
        >
          Max: {maxStars} ⭐
        </span>
      </div>

      {/* ── COSMO GUIDE BAR ── */}
      <div style={{ padding: '6px 12px', flexShrink: 0 }}>
        <CosmoGuide
          state={gameState.status === 'won' ? 'happy' : wrongAttempts >= 2 ? 'sad' : 'idle'}
          text={activity.instruction || 'Program the astronaut to reach the star!'}
          avatarSize={38}
        />
      </div>

      {/* Floating auto-hint overlay */}
      <HintOverlay hintText={activeHint} onDismiss={dismissHint} />

      {/* ── SPLIT INTERACTIVE PANEL ── */}
      {activity.type === 'ConditionalCoding' ? (
        <div
          style={{
            display: 'flex',
            flexGrow: 1,
            flexDirection: 'row',
            overflow: 'hidden',
            width: '100%',
            padding: '0 12px 12px',
            gap: 12,
            minHeight: 0,
          }}
        >
          {/* LEFT pane: Blockly workspace */}
          <div
            style={{
              flex: 1.2,
              background: COLORS.surface,
              borderRadius: 20,
              border: `2px solid ${COLORS.border}`,
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              position: 'relative',
              minHeight: 0,
            }}
          >
            <BlocklyWorkspace
              config={workspaceConfig}
              initialXml={activity.blockly?.initialXml || DEFAULT_XML}
              onWorkspaceReady={onWorkspaceReady}
              onWorkspaceChange={onWorkspaceChange}
              onCodeGenerate={onCodeGenerate}
              key={activity.id}
            />
          </div>

          {/* RIGHT pane: Path Visualizer */}
          <div
            style={{
              flex: 0.9,
              background: COLORS.surface,
              borderRadius: 20,
              border: `2px solid ${COLORS.border}`,
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              position: 'relative',
              minHeight: 0,
            }}
          >
            <ConditionalPathVisualizer
              animatingPath={gameState.animatingPath}
            />
          </div>
        </div>
      ) : activity.type === 'ConditionalQuiz' ? (
        <div
          style={{
            display: 'flex',
            flexGrow: 1,
            flexDirection: 'row',
            overflow: 'hidden',
            width: '100%',
            padding: '0 12px 12px',
            gap: 12,
            minHeight: 0,
          }}
        >
          <ConditionalQuiz
            onAllCorrect={() => handleSuccessRef.current?.()}
            onWrong={recordWrong}
          />
        </div>
      ) : (
        <div
          style={{
            display: 'flex',
            flexGrow: 1,
            flexDirection: 'row',
            overflow: 'hidden',
            width: '100%',
            padding: '0 12px 12px',
            gap: 12,
            minHeight: 0,
          }}
        >
          {/* LEFT pane: Blockly or PatternCards */}
          <div
            style={{
              flex: activity.type === 'Pattern' ? 1 : 1.2,
              background: COLORS.surface,
              borderRadius: 20,
              border: `2px solid ${COLORS.border}`,
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              position: 'relative',
              minHeight: 0,
            }}
          >
            {activity.type === 'Pattern' ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                <PatternCards
                  cards={activity.patternCards || []}
                  onAllCorrect={() => handleSuccessRef.current?.()}
                  onWrong={recordWrong}
                />
              </div>
            ) : (
              /* KEY= forces full remount when activity changes → fresh workspace with correct config */
              <BlocklyWorkspace
                key={activity.id}
                config={workspaceConfig}
                initialXml={activity.blockly?.initialXml || DEFAULT_XML}
                onWorkspaceReady={onWorkspaceReady}
                onWorkspaceChange={onWorkspaceChange}
                onCodeGenerate={onCodeGenerate}
              />
            )}
          </div>

          {/* RIGHT pane: Game Grid */}
          {activity.type !== 'Pattern' && (
            <div
              style={{
                flex: 0.9,
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
                overflow: 'hidden',
                minHeight: 0,
              }}
            >
              {/* Grid container */}
              <div
                style={{
                  flexGrow: 1,
                  background: 'rgba(26, 16, 64, 0.45)',
                  borderRadius: 20,
                  border: `2px solid ${COLORS.border}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: 16,
                  overflow: 'visible',
                  minHeight: 0,
                }}
              >
                <GameGrid
                  rows={activity.config?.rows}
                  cols={activity.config?.cols}
                  heroPos={gameState.hero}
                  heroState={heroState}
                  goalPos={activity.config?.goalPos}
                  cells={gameState.cells || []}
                  path={gameState.moveHistory.map((h) => h.to)}
                  speechText={gameState.speechText}
                />
              </div>

              {/* L2 Prediction panel */}
              {isPredict && activity.predictionQuestion && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  style={{
                    background: COLORS.surface,
                    border: `2px solid ${
                      predictionFeedback === 'correct'
                        ? COLORS.m2
                        : predictionFeedback === 'wrong'
                          ? COLORS.m4
                          : COLORS.border
                    }`,
                    borderRadius: 18,
                    padding: 14,
                    flexShrink: 0,
                  }}
                >
                  <p
                    style={{
                      fontFamily: 'Nunito, sans-serif',
                      fontWeight: 800,
                      color: '#EEF2FF',
                      fontSize: '0.88rem',
                      marginBottom: 10,
                    }}
                  >
                    🔮 {activity.predictionQuestion.text}
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                    {activity.predictionQuestion.options.map((opt, idx) => {
                      const isSelected = predictionSelected === idx;
                      const isCorrectAnswer = idx === activity.predictionQuestion.correctIndex;
                      let bg = isSelected ? 'rgba(99,102,241,0.25)' : COLORS.surface2;
                      let border = isSelected ? COLORS.g3 : 'rgba(99, 102, 241, 0.15)';
                      if (predictionFeedback === 'correct' && isCorrectAnswer) {
                        bg = 'rgba(34,197,94,0.2)'; border = COLORS.m2;
                      } else if (predictionFeedback === 'wrong' && isSelected) {
                        bg = 'rgba(239,68,68,0.2)'; border = COLORS.m4;
                      }
                      return (
                        <button
                          key={idx}
                          id={`prediction-option-${idx}`}
                          onClick={() => handleSelectPrediction(idx)}
                          disabled={!!predictionFeedback}
                          style={{
                            width: '100%',
                            padding: '9px 12px',
                            borderRadius: 10,
                            textAlign: 'left',
                            background: bg,
                            border: `1px solid ${border}`,
                            color: '#EEF2FF',
                            fontFamily: 'Nunito, sans-serif',
                            fontWeight: 700,
                            fontSize: '0.83rem',
                            cursor: predictionFeedback ? 'not-allowed' : 'pointer',
                            minHeight: 40,
                          }}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  <button
                    id="verify-prediction-btn"
                    onClick={handleVerifyPrediction}
                    disabled={predictionSelected === null || !!predictionFeedback}
                    style={{
                      marginTop: 10,
                      width: '100%',
                      padding: '10px',
                      borderRadius: 10,
                      background: predictionSelected !== null ? COLORS.g3 : COLORS.surface2,
                      border: 'none',
                      color: '#fff',
                      fontFamily: 'Nunito, sans-serif',
                      fontWeight: 900,
                      fontSize: '0.9rem',
                      cursor: predictionSelected !== null && !predictionFeedback ? 'pointer' : 'not-allowed',
                      opacity: predictionSelected !== null ? 1 : 0.5,
                    }}
                  >
                    Verify ✔️
                  </button>
                </motion.div>
              )}
            </div>
          )}
        </div>
      )}


      {/* ── BOTTOM CONTROL BAR ── */}
      {activity.type !== 'Pattern' && activity.type !== 'ConditionalQuiz' && !isPredict && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'rgba(26, 16, 64, 0.85)',
            borderTop: `2px solid ${COLORS.border}`,
            padding: '10px 20px',
            flexShrink: 0,
          }}
        >
          {/* Reset */}
          <button
            id="reset-btn"
            onClick={handleResetCode}
            disabled={gameState.status === 'running'}
            style={{
              padding: '10px 18px',
              borderRadius: 12,
              background: COLORS.surface2,
              border: `1px solid ${COLORS.border}`,
              color: '#A5B4FC',
              fontWeight: 700,
              fontSize: '0.9rem',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              cursor: gameState.status === 'running' ? 'not-allowed' : 'pointer',
              opacity: gameState.status === 'running' ? 0.5 : 1,
              minWidth: 48,
              minHeight: 44,
            }}
          >
            <RotateCcw size={16} /> Reset
          </button>

          {/* Run */}
          <motion.button
            id="run-program-btn"
            whileHover={{ scale: canRun ? 1.05 : 1 }}
            whileTap={{ scale: canRun ? 0.95 : 1 }}
            onClick={canRun ? handleRunCode : undefined}
            disabled={!canRun}
            style={{
              padding: '12px 36px',
              borderRadius: 14,
              background: canRun
                ? `linear-gradient(135deg, ${COLORS.g3} 0%, ${COLORS.g3dark} 100%)`
                : COLORS.surface2,
              color: '#fff',
              fontWeight: 900,
              fontSize: '1.1rem',
              border: 'none',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              cursor: canRun ? 'pointer' : 'not-allowed',
              opacity: canRun ? 1 : 0.55,
              boxShadow: canRun ? '0 6px 18px rgba(99, 102, 241, 0.4)' : 'none',
              fontFamily: 'Nunito, sans-serif',
            }}
          >
            <Play size={18} fill="#fff" /> RUN PROGRAM
          </motion.button>

          {/* Hint */}
          <button
            id="hint-btn"
            onClick={handleManualHint}
            style={{
              padding: '10px 16px',
              borderRadius: 12,
              background: 'rgba(245, 158, 11, 0.15)',
              border: '1px solid rgba(245, 158, 11, 0.3)',
              color: '#FBBF24',
              fontWeight: 800,
              fontSize: '0.85rem',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              cursor: 'pointer',
              minWidth: 48,
              minHeight: 44,
            }}
          >
            <Lightbulb size={16} /> Hint
          </button>
        </div>
      )}

      {/* ── MODALS ── */}
      <ConceptPopup
        isOpen={showConcept}
        conceptData={conceptData}
        onDismiss={handleConceptDismiss}
      />

      <CompletionModal
        isOpen={showCompletion}
        stars={maxStars}
        xpEarned={maxStars * 10}
        onNext={handleNextActivity}
        onReplay={resetActivity}
        isLastInModule={isLastInModule}
      />

      <ModuleCompleteModal
        isOpen={showModuleComplete}
        moduleId={activity.id.split('-')[1]}
        onClose={handleModuleMapReturn}
      />
    </div>
  );
}
