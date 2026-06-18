/**
 * executionBridge.js
 *
 * Runs Blockly-generated JavaScript code step-by-step with animation delays.
 *
 * WHY NOT js-interpreter:
 *   js-interpreter imports Node.js's `vm` module which doesn't exist in
 *   browsers → Vite externalises it → runtime crash → nothing happens when
 *   the student clicks RUN PROGRAM.
 *
 * THIS APPROACH:
 *   1. Transform the code so every movement command becomes `await moveRight()`
 *      etc. (one regex pass — safe because all commands are known identifiers).
 *   2. Run the transformed code as an `AsyncFunction` whose scope contains only
 *      our whitelisted API.  Loops, if/else, and nested structures all work
 *      because the JS engine handles them natively.
 *   3. Each awaited command waits `stepDelay` ms so the hero animates smoothly.
 *   4. Conditions (heroHasKey, heroScore, heroInSafeZone) are evaluated
 *      synchronously against live engine state — correct for if/else blocks.
 */

/** Commands that should receive an `await` so the delay fires between moves. */
const ASYNC_COMMANDS = ['moveRight', 'moveLeft', 'moveUp', 'moveDown', 'reachStar'];

/**
 * Insert `await` before every movement function call in the code string.
 * The regex targets only bare `moveX();` patterns (no nested call chains).
 */
function injectAwaits(code) {
  const pattern = new RegExp(`\\b(${ASYNC_COMMANDS.join('|')})\\(\\);`, 'g');
  return code.replace(pattern, 'await $1();');
}

/**
 * Run Blockly-generated code with per-move delays for animation.
 *
 * @param {string}   code        - JS code from Blockly's javascriptGenerator
 * @param {Object}   gameEngine  - Live GameEngine instance
 * @param {Object}   options
 * @param {number}   options.stepDelay  - ms pause after each move (default 500)
 * @param {Function} options.onStep     - called after each move command executes
 * @param {Function} options.onComplete - called when all code has finished
 * @param {Function} options.onError    - called on syntax/runtime error
 *
 * @returns {{ cancel: Function }} controller – call cancel() to abort mid-run
 */
export function runCode(code, gameEngine, { stepDelay = 500, onStep, onComplete, onError } = {}) {
  let cancelled = false;

  const controller = { cancel() { cancelled = true; } };

  /** Wrap a direction into an async function that moves + waits */
  const makeMove = (direction) => async () => {
    if (cancelled || gameEngine.status === 'won' || gameEngine.status === 'lost') return;
    gameEngine.move(direction);
    onStep?.();
    if (gameEngine.justCollectedKey) {
      gameEngine.exclaim("Got the key! 🔑");
      onStep?.(); // notify UI to show speech bubble
      await new Promise(resolve => setTimeout(resolve, 1500));
      gameEngine.clearExclamation();
      onStep?.(); // notify UI to hide speech bubble
      await new Promise(resolve => setTimeout(resolve, 200));
    } else if (gameEngine.justCollectedCrystal) {
      gameEngine.exclaim("Got the crystal! 💎");
      onStep?.(); // notify UI to show speech bubble
      await new Promise(resolve => setTimeout(resolve, 1500));
      gameEngine.clearExclamation();
      onStep?.(); // notify UI to hide speech bubble
      await new Promise(resolve => setTimeout(resolve, 200));
    } else {
      await new Promise(resolve => setTimeout(resolve, stepDelay));
    }
  };

  /** Synchronous condition checks — read live engine state */
  const api = {
    moveRight:      makeMove('right'),
    moveLeft:       makeMove('left'),
    moveUp:         makeMove('up'),
    moveDown:       makeMove('down'),
    heroHasKey:     () => gameEngine.hasItem('key'),
    heroScore:      () => gameEngine.score,
    heroInSafeZone: () => gameEngine.isInSafeZone(),
    explorerChooses: (path) => {
      gameEngine.selectedPath = path;
      return true;
    },
    reachStar: async () => {
      if (cancelled) return;
      if (gameEngine.animatePath) {
        await gameEngine.animatePath();
        onStep?.();
      }
    },
    // highlightBlock is a no-op here; debug highlighting is handled by
    // the workspace's block-click events in the UI layer.
    highlightBlock: () => {},
  };

  let asyncCode;
  try {
    asyncCode = injectAwaits(code);
  } catch (err) {
    console.error('[ExecutionBridge] Code transform error:', err);
    onError?.(err);
    onComplete?.();
    return controller;
  }

  // Build and immediately invoke the async function
  // eslint-disable-next-line no-new-func
  const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;

  try {
    const fn = new AsyncFunction(...Object.keys(api), asyncCode);
    fn(...Object.values(api))
      .then(() => {
        if (!cancelled) onComplete?.();
      })
      .catch(err => {
        if (!cancelled) {
          console.error('[ExecutionBridge] Runtime error:', err);
          onError?.(err);
          onComplete?.(); // Always resolve so game doesn't get stuck
        }
      });
  } catch (err) {
    console.error('[ExecutionBridge] Compilation error:', err);
    onError?.(err);
    onComplete?.();
  }

  return controller;
}

// ── Legacy shims so existing imports don't break during transition ──
export function createInterpreter() {
  throw new Error('createInterpreter is removed — use runCode() instead');
}
export function createGameAPI() {}
export function runStepByStep() {
  throw new Error('runStepByStep is removed — use runCode() instead');
}
