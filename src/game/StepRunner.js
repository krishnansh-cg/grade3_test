import { runCode } from '../blockly/executionBridge';

/**
 * StepRunner — Thin wrapper around runCode() that provides
 * Promise-based lifecycle management for ActivityPlayer.
 */
export default class StepRunner {
  constructor(gameEngine, options = {}) {
    this.game = gameEngine;
    this.stepDelay = options.stepDelay || 500;
    this.onStep = options.onStep || null;
    this.onComplete = options.onComplete || null;
    this.onError = options.onError || null;
    this.controller = null;
    this.isRunning = false;
    this.stepCount = 0;
  }

  /**
   * Execute generated Blockly code against the game engine.
   * @param {string} code - JavaScript produced by javascriptGenerator
   * @returns {Promise<Object>} Resolves with final game state when done
   */
  run(code) {
    return new Promise((resolve, reject) => {
      if (this.isRunning) {
        reject(new Error('Already running'));
        return;
      }
      if (!code || !code.trim()) {
        reject(new Error('Empty program — nothing to run'));
        return;
      }

      this.isRunning = true;
      this.stepCount = 0;

      // Notify React that the engine is now running (enables UI lockout)
      this.game.startRun();

      this.controller = runCode(code, this.game, {
        stepDelay: this.stepDelay,

        onStep: () => {
          this.stepCount++;
          this.onStep?.(this.stepCount, this.game.getState());
        },

        onComplete: () => {
          this.isRunning = false;
          const state = this.game.getState();
          this.onComplete?.(state);
          resolve(state);
        },

        onError: (err) => {
          this.isRunning = false;
          this.onError?.(err);
          reject(err);
        },
      });
    });
  }

  cancel() {
    this.controller?.cancel();
    this.controller = null;
    this.isRunning = false;
  }

  reset() {
    this.cancel();
    this.game.reset();
    this.stepCount = 0;
  }
}
