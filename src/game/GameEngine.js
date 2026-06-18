/**
 * GameEngine — Core game state for Planet Rescue grid activities.
 *
 * Manages:
 * - Hero position on grid (row, col) — 1-indexed
 * - Inventory (keys, crystals)
 * - Score tracking
 * - Safe zone detection
 * - Grid cell types (empty, goal, obstacle, item, safe_zone, door)
 * - Win condition evaluation
 * - Movement history for path visualization
 */
export default class GameEngine {
  constructor(config) {
    this.rows = config.rows || 3;
    this.cols = config.cols || 3;
    this.startPos = { ...config.startPos } || { row: 1, col: 1 };
    this.goalPos = config.goalPos ? { ...config.goalPos } : null;
    this.hero = { ...this.startPos };
    this.inventory = new Set();
    this.score = 0;
    this.moveHistory = [];
    this.status = 'idle'; // 'idle' | 'running' | 'won' | 'lost'
    
    // Additional properties for ConditionalCoding activities
    this.selectedPath = null;
    this.animatingPath = null;
    this.speechText = null;
    this.justCollectedKey = false;
    this.justCollectedCrystal = false;
    
    // Grid cell data: Map of "row,col" -> { type, item, etc }
    this.cells = new Map();
    this._initGrid(config.cells || []);
    
    // Listeners for state changes
    this.listeners = [];
  }

  _initGrid(cellConfigs) {
    // Initialize all cells as empty
    for (let r = 1; r <= this.rows; r++) {
      for (let c = 1; c <= this.cols; c++) {
        this.cells.set(`${r},${c}`, { type: 'empty' });
      }
    }
    // Set goal cell
    if (this.goalPos) {
      this.cells.set(`${this.goalPos.row},${this.goalPos.col}`, { type: 'goal' });
    }
    // Apply custom cell configs
    cellConfigs.forEach(({ row, col, type, item }) => {
      this.cells.set(`${row},${col}`, { type: type || 'empty', item });
    });
  }

  subscribe(listener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  /** Call this before executing a program — notifies React to update UI */
  startRun() {
    this.status = 'running';
    this._notify({ type: 'started' });
  }

  _notify(event) {
    this.listeners.forEach(l => l(event, this.getState()));
  }

  getState() {
    return {
      hero: { ...this.hero },
      inventory: new Set(this.inventory),
      score: this.score,
      status: this.status,
      moveHistory: [...this.moveHistory],
      rows: this.rows,
      cols: this.cols,
      goalPos: this.goalPos ? { ...this.goalPos } : null,
      selectedPath: this.selectedPath,
      animatingPath: this.animatingPath,
      speechText: this.speechText,
      cells: Array.from(this.cells.entries()).map(([key, value]) => {
        const [row, col] = key.split(',').map(Number);
        return { row, col, ...value };
      }),
    };
  }

  exclaim(text) {
    this.speechText = text;
    this._notify({ type: 'exclaimed', text });
  }

  clearExclamation() {
    this.speechText = null;
    this._notify({ type: 'clearExclamation' });
  }

  async animatePath() {
    this.status = 'running';
    this.animatingPath = this.selectedPath;
    this._notify({ type: 'animatingPath', path: this.selectedPath });
    
    // Pause for the path-sliding animation (1.8 seconds)
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Path D is the correct path leading to the Star Portal
    if (this.selectedPath === 'D') {
      this.status = 'won';
      this._notify({ type: 'won' });
    } else {
      this.status = 'lost';
      this._notify({ type: 'lost' });
    }
  }

  move(direction) {
    this.justCollectedKey = false;
    const delta = {
      up:    { row: -1, col: 0 },
      down:  { row: 1,  col: 0 },
      left:  { row: 0,  col: -1 },
      right: { row: 0,  col: 1 },
    };
    const d = delta[direction];
    if (!d) return false;

    const newRow = this.hero.row + d.row;
    const newCol = this.hero.col + d.col;

    // Bounds check
    if (newRow < 1 || newRow > this.rows || newCol < 1 || newCol > this.cols) {
      this._notify({ type: 'outOfBounds', direction });
      return false;
    }

    // Check for obstacles
    const cell = this.cells.get(`${newRow},${newCol}`);
    if (cell?.type === 'obstacle') {
      this._notify({ type: 'blocked', direction });
      return false;
    }

    // Check for locked doors
    if (cell?.type === 'door' && !this.inventory.has('key')) {
      this._notify({ type: 'doorLocked', direction });
      return false;
    }
 
    // Move hero
    this.hero.row = newRow;
    this.hero.col = newCol;
    this.moveHistory.push({ direction, to: { row: newRow, col: newCol } });
 
    // Collect items (record item name before clearing)
    if (cell?.item) {
      const collectedItem = cell.item;
      this.inventory.add(collectedItem);
      this.score += 1;
      cell.item = null; // Remove item from cell after recording
      if (collectedItem === 'key') {
        this.justCollectedKey = true;
      } else if (collectedItem === 'crystal') {
        this.justCollectedCrystal = true;
      }
      this._notify({ type: 'itemCollected', item: collectedItem });
    }
 
    // Open door (only if hero just entered a door cell while carrying key)
    if (cell?.type === 'door' && this.inventory.has('key')) {
      cell.type = 'empty'; // door swings open
      this._notify({ type: 'doorOpened' });
    }
 
    this._notify({ type: 'moved', direction, position: { ...this.hero } });
 
    // Check win condition
    if (this.goalPos && this.hero.row === this.goalPos.row && this.hero.col === this.goalPos.col) {
      this.status = 'won';
      this._notify({ type: 'won' });
    }
 
    return true;
  }
 
  hasItem(itemName) {
    return this.inventory.has(itemName);
  }

  isInSafeZone() {
    const cell = this.cells.get(`${this.hero.row},${this.hero.col}`);
    return cell?.type === 'safe_zone';
  }

  highlightBlock(blockId) {
    this._notify({ type: 'highlightBlock', blockId });
  }

  reset() {
    this.hero = { ...this.startPos };
    this.inventory.clear();
    this.score = 0;
    this.moveHistory = [];
    this.selectedPath = null;
    this.animatingPath = null;
    this.speechText = null;
    this.justCollectedKey = false;
    this.justCollectedCrystal = false;
    this.status = 'idle';
    this._notify({ type: 'reset' });
  }

  checkWinCondition() {
    return this.status === 'won';
  }
}
